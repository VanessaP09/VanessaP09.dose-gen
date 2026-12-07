import { checkMedicationInteractions } from '@/engines/interactionEngine';
import {
  buildDoseInputFromPatient,
  calculateAgeFromDob,
  computeCockcroftGaultCrCl,
  computeMostellerBsa,
  runDoseCalculation,
} from '@/engines/doseCalculator';
import { interpretPatientPGxPanel } from '@/engines/pharmacogenomics';
import {
  ClinicalAlert,
  Medication,
  Patient,
  ScientificReference,
  UnifiedCDSResult,
} from '@/types/clinical';

/**
 * Module C: Unified Clinical Decision Support (CDS) Integration Engine.
 * Combines Patient Summary, Module A Dose Assessment, Module B PGx Findings,
 * and DDI checks while keeping mathematical calculations, genomic interpretations,
 * and clinical considerations strictly separated.
 */
export function runUnifiedCDSAnalysis(patient: Patient, medication: Medication): UnifiedCDSResult {
  const now = new Date().toISOString();
  const ageYears = calculateAgeFromDob(patient.dateOfBirth) ?? 0;
  const bsaM2 = computeMostellerBsa(
    patient.clinicalProfile.weightKg,
    patient.clinicalProfile.heightCm
  );
  const crclMlMin = computeCockcroftGaultCrCl(
    ageYears,
    patient.clinicalProfile.weightKg,
    patient.clinicalProfile.serumCreatinineMgDl,
    patient.sex
  );

  // 1. Module A Dose Assessment
  const doseAssessment = runDoseCalculation(buildDoseInputFromPatient(patient, medication));

  // 2. Module B PGx Interpretation (relevant genes first, plus full panel visibility)
  const allPgxFindings = interpretPatientPGxPanel(patient.pgxTests, medication.id);
  const relevantPgxFindings = allPgxFindings.filter((f) =>
    medication.pgxGenes.includes(f.gene)
  );

  // 3. Drug-Drug Interaction check against patient's active/planned regimen
  const activeMedIds = patient.medications
    .filter((m) => m.status !== 'discontinued')
    .map((m) => m.medicationId);
  const interactionFindings = checkMedicationInteractions([...activeMedIds, medication.id]);

  // 4. Synthesize Safety Alerts
  const safetyAlerts: ClinicalAlert[] = [];

  if (doseAssessment.status === 'INSUFFICIENT DATA') {
    safetyAlerts.push({
      id: `alert-data-${patient.id}`,
      patientId: patient.id,
      severity: 'warning',
      category: 'DATA_GAP',
      title: 'INSUFFICIENT DATA for Dose Simulation',
      message: doseAssessment.missingDataWarnings.join(' '),
      sourceLabel: 'Module A Guardrail',
      acknowledged: false,
      createdAt: now,
    });
  }

  if (medication.renalAdjustmentFlag && crclMlMin != null && crclMlMin < 45) {
    safetyAlerts.push({
      id: `alert-renal-${patient.id}`,
      patientId: patient.id,
      severity: crclMlMin < 30 ? 'critical' : 'warning',
      category: 'RENAL',
      title: `Renal Function Caution (CrCl ${crclMlMin} mL/min)`,
      message: `${medication.genericName} carries a renal adjustment flag and estimated CrCl is ${crclMlMin} mL/min.`,
      sourceLabel: 'Cockcroft-Gault Screen',
      acknowledged: false,
      createdAt: now,
    });
  }

  if (
    medication.hepaticAdjustmentFlag &&
    (patient.clinicalProfile.childPughClass === 'B' || patient.clinicalProfile.childPughClass === 'C')
  ) {
    safetyAlerts.push({
      id: `alert-hep-${patient.id}`,
      patientId: patient.id,
      severity: 'warning',
      category: 'HEPATIC',
      title: `Hepatic Impairment Flag (Child-Pugh ${patient.clinicalProfile.childPughClass})`,
      message: `${medication.genericName} involves hepatic clearance/sensitivity considerations in Child-Pugh Class ${patient.clinicalProfile.childPughClass}.`,
      sourceLabel: 'Child-Pugh Assessment',
      acknowledged: false,
      createdAt: now,
    });
  }

  for (const pgx of relevantPgxFindings) {
    if (pgx.interpretationStatus === 'INSUFFICIENT DATA') {
      safetyAlerts.push({
        id: `alert-pgx-gap-${pgx.gene}`,
        patientId: patient.id,
        severity: 'warning',
        category: 'DATA_GAP',
        title: `INSUFFICIENT DATA: ${pgx.gene} Genotype`,
        message: pgx.warnings.join(' ') || `Incomplete ${pgx.gene} diplotype cannot be interpreted.`,
        sourceLabel: 'Module B Guardrail',
        acknowledged: false,
        createdAt: now,
      });
    } else if (pgx.severity === 'critical' || pgx.severity === 'warning') {
      safetyAlerts.push({
        id: `alert-pgx-${pgx.gene}`,
        patientId: patient.id,
        severity: pgx.severity,
        category: 'PGX',
        title: `${pgx.gene} ${pgx.predictedPhenotype} (${pgx.diplotype})`,
        message: pgx.nonPrescribingConsideration,
        sourceLabel: pgx.guidelineOrg ?? 'CPIC/PharmGKB Reference',
        acknowledged: false,
        createdAt: now,
      });
    }
  }

  // Flag missing PGx assay when medication has known actionable PGx biomarkers
  for (const requiredGene of medication.pgxGenes) {
    const hasAssay = patient.pgxTests.some((t) => t.gene === requiredGene);
    if (!hasAssay) {
      safetyAlerts.push({
        id: `alert-missing-pgx-${requiredGene}`,
        patientId: patient.id,
        severity: 'info',
        category: 'DATA_GAP',
        title: `Missing ${requiredGene} Assay for ${medication.genericName}`,
        message: `${medication.genericName} has pharmacogenomic guidance for ${requiredGene}, but no ${requiredGene} test is recorded in this patient's synthetic profile.`,
        sourceLabel: 'Module C Coverage Check',
        acknowledged: false,
        createdAt: now,
      });
    }
  }

  for (const ddi of interactionFindings) {
    safetyAlerts.push({
      id: `alert-ddi-${ddi.ruleId}`,
      patientId: patient.id,
      severity:
        ddi.severity === 'Contraindicated' || ddi.severity === 'Major' ? 'critical' : 'warning',
      category: 'INTERACTION',
      title: `${ddi.severity} Interaction: ${ddi.drugAName} + ${ddi.drugBName}`,
      message: `${ddi.clinicalEffect} ${ddi.managementConsideration}`,
      sourceLabel: ddi.reference?.code ?? 'DDI Reference',
      acknowledged: false,
      createdAt: now,
    });
  }

  // 5. Distinct Clinical Considerations (separating Math, PGx, Organ, Limitations)
  const clinicalConsiderations: UnifiedCDSResult['clinicalConsiderations'] = [
    {
      category: 'MATHEMATICAL',
      title: 'Mathematical Dose Simulation (Module A)',
      detail:
        doseAssessment.status === 'COMPLETE'
          ? `${doseAssessment.formulaUsed} -> ${
              doseAssessment.resultValue !== null
                ? `${doseAssessment.resultValue} ${doseAssessment.resultUnit}`
                : doseAssessment.resultUnit
            }.`
          : `INSUFFICIENT DATA: ${doseAssessment.missingDataWarnings.join(' ')}`,
      statusBadge: doseAssessment.status === 'COMPLETE' ? doseAssessment.simulationLabel : 'INSUFFICIENT DATA',
    },
    {
      category: 'PHARMACOGENOMIC',
      title: 'Pharmacogenomic Interpretation (Module B)',
      detail:
        relevantPgxFindings.length > 0
          ? relevantPgxFindings
              .map(
                (f) =>
                  `${f.gene} ${f.diplotype} (${f.predictedPhenotype}): ${f.nonPrescribingConsideration}`
              )
              .join(' | ')
          : medication.pgxGenes.length > 0
          ? `INSUFFICIENT DATA: ${medication.genericName} references ${medication.pgxGenes.join(', ')}, which are absent from the patient's panel.`
          : `No primary PGx biomarker required for ${medication.genericName} in DOSEGEN's curated ruleset.`,
      statusBadge:
        relevantPgxFindings.some((f) => f.interpretationStatus === 'INSUFFICIENT DATA') ||
        (medication.pgxGenes.length > 0 && relevantPgxFindings.length === 0)
          ? 'INSUFFICIENT DATA'
          : 'GUIDELINE REFERENCE',
    },
    {
      category: 'ORGAN_FUNCTION',
      title: 'Renal & Hepatic Organ Considerations',
      detail:
        doseAssessment.organConsiderations.length > 0
          ? doseAssessment.organConsiderations.join(' ')
          : 'No specific renal or hepatic adjustments flagged for this medication profile.',
      statusBadge: 'ORGAN SCREEN',
    },
    {
      category: 'LIMITATION',
      title: 'Academic Prototype Boundary & Non-Prescribing Guardrail',
      detail:
        'DOSEGEN separates mathematical outputs from pharmacogenomic interpretations and does NOT automatically convert PGx phenotypes into numeric prescribing orders. All outputs are for academic demonstration only.',
      statusBadge: 'ACADEMIC DEMO ONLY',
    },
  ];

  // 6. Deduplicated Traceable Scientific References
  const refMap = new Map<string, ScientificReference>();
  for (const r of doseAssessment.referenceSources) refMap.set(r.id, r);
  for (const f of allPgxFindings) {
    if (f.guidelineReference) refMap.set(f.guidelineReference.id, f.guidelineReference);
  }
  for (const d of interactionFindings) {
    if (d.reference) refMap.set(d.reference.id, d.reference);
  }

  return {
    id: `cds-${Date.now()}`,
    generatedAt: now,
    isDemo: true,
    patientSummary: {
      patientId: patient.id,
      mrn: patient.mrn,
      fullName: patient.fullName,
      ageYears,
      sex: patient.sex,
      weightKg: patient.clinicalProfile.weightKg,
      heightCm: patient.clinicalProfile.heightCm,
      bsaM2,
      crclMlMin,
      childPughClass: patient.clinicalProfile.childPughClass,
      allergies: patient.clinicalProfile.allergies,
      comorbidities: patient.clinicalProfile.comorbidities,
    },
    medication,
    doseAssessment,
    pharmacogenomicFindings: allPgxFindings,
    interactionFindings,
    clinicalConsiderations,
    safetyAlerts,
    scientificReferences: Array.from(refMap.values()),
  };
}

import { MEDICATION_MAP, MEDICATIONS_CATALOG } from '@/data/medications';
import { GENE_DRUG_GUIDELINES, GENE_METADATA, GENE_PHENOTYPE_RULES } from '@/data/pgxRules';
import { REFERENCE_MAP } from '@/data/references';
import {
  PatientPGxRecord,
  PGxInterpretationResult,
  SupportedGene,
} from '@/types/clinical';

function isIncompleteDiplotype(diplotype: string): boolean {
  const trimmed = diplotype.trim();
  if (!trimmed) return true;
  const lowered = trimmed.toLowerCase();
  return (
    trimmed.includes('?') ||
    lowered.includes('unknown') ||
    lowered.includes('indeterminate') ||
    lowered.includes('pending') ||
    lowered === 'n/a'
  );
}

/**
 * Module B: Pharmacogenomic Analysis Engine.
 * - Supports 8 distinct genes with gene-specific phenotype categories.
 * - Never infers phenotypes from incomplete or unmapped genetic calls.
 * - Attaches traceable CPIC / DPWG / PharmGKB / FDA guideline citations.
 */
export function interpretPGxTest(
  record: Pick<PatientPGxRecord, 'gene' | 'genotype' | 'diplotype'>,
  focusMedicationId?: string
): PGxInterpretationResult {
  const { gene, genotype, diplotype } = record;
  const relatedMeds = MEDICATIONS_CATALOG.filter((m) => m.pgxGenes.includes(gene)).map(
    (m) => m.genericName
  );

  if (isIncompleteDiplotype(diplotype)) {
    return {
      gene,
      genotype: genotype || 'Not Provided',
      diplotype: diplotype || 'Missing',
      predictedPhenotype: 'Indeterminate — Cannot Infer Phenotype',
      relatedMedications: relatedMeds,
      clinicalSignificance:
        'Genetic call is incomplete or ambiguous. DOSEGEN will not infer a metabolizer/transporter/sensitivity phenotype from partial data.',
      guidelineReference: null,
      nonPrescribingConsideration:
        'INSUFFICIENT DATA: Obtain complete validated diplotype/genotype assay before applying pharmacogenomic guidelines.',
      interpretationStatus: 'INSUFFICIENT DATA',
      severity: 'warning',
      warnings: [`Incomplete ${gene} genetic call ("${diplotype || 'empty'}") — phenotype inference blocked.`],
    };
  }

  const normalized = diplotype.trim().toLowerCase();
  const rule = GENE_PHENOTYPE_RULES.find(
    (r) => r.gene === gene && r.diplotype.toLowerCase() === normalized
  );

  if (!rule) {
    return {
      gene,
      genotype: genotype || diplotype,
      diplotype,
      predictedPhenotype: 'Unmapped / Insufficient Rule Coverage',
      relatedMedications: relatedMeds,
      clinicalSignificance: `Diplotype "${diplotype}" for ${gene} is not defined in DOSEGEN's curated synthetic mapping table.`,
      guidelineReference: null,
      nonPrescribingConsideration:
        'INSUFFICIENT DATA: Consult full CPIC/PharmGKB allele functionality tables rather than extrapolating.',
      interpretationStatus: 'INSUFFICIENT DATA',
      severity: 'warning',
      warnings: [`Unmapped diplotype "${diplotype}" for ${gene}. Supported examples: ${GENE_METADATA[gene].exampleDiplotypes.join(', ')}.`],
    };
  }

  const matchingGuidelines = GENE_DRUG_GUIDELINES.filter(
    (g) =>
      g.gene === gene &&
      g.phenotype === rule.predictedPhenotype &&
      (!focusMedicationId || g.medicationId === focusMedicationId)
  );

  const primaryGuideline = matchingGuidelines[0] ??
    GENE_DRUG_GUIDELINES.find((g) => g.gene === gene && g.phenotype === rule.predictedPhenotype) ??
    null;

  const refId = primaryGuideline?.referenceId ?? rule.referenceId;
  const guidelineReference = REFERENCE_MAP[refId] ?? null;

  const targetMedNames = matchingGuidelines.length > 0
    ? matchingGuidelines
        .map((g) => MEDICATION_MAP[g.medicationId]?.genericName)
        .filter((n): n is string => Boolean(n))
    : relatedMeds;

  return {
    gene,
    genotype: genotype || rule.genotypeDisplay,
    diplotype: rule.diplotype,
    predictedPhenotype: rule.predictedPhenotype,
    activityScore: rule.activityScore,
    relatedMedications: targetMedNames,
    clinicalSignificance: primaryGuideline?.clinicalImplication ?? rule.clinicalSignificance,
    guidelineReference,
    guidelineOrg: primaryGuideline?.guidelineOrg ?? guidelineReference?.sourceOrg,
    nonPrescribingConsideration:
      primaryGuideline?.nonPrescribingConsideration ??
      'Baseline/Standard Reference Phenotype: No variant-triggered guideline modification identified for this diplotype.',
    interpretationStatus: 'MAPPED',
    severity: primaryGuideline?.severity ?? 'info',
    warnings: [],
  };
}

export function interpretPatientPGxPanel(
  pgxTests: PatientPGxRecord[],
  focusMedicationId?: string
): PGxInterpretationResult[] {
  return pgxTests.map((t) => interpretPGxTest(t, focusMedicationId));
}

export function getSupportedDiplotypesForGene(gene: SupportedGene): string[] {
  return GENE_PHENOTYPE_RULES.filter((r) => r.gene === gene).map((r) => r.diplotype);
}

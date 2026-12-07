import { REFERENCE_MAP } from '@/data/references';
import {
  AssessmentCategory,
  ChildPughClass,
  DoseCalculationResult,
  Medication,
  Patient,
  ScientificReference,
  Sex,
} from '@/types/clinical';

export interface DoseCalculatorInput {
  medication: Medication;
  ageYears: number | null;
  sex: Sex;
  weightKg: number | null;
  heightCm: number | null;
  serumCreatinineMgDl: number | null;
  childPughClass: ChildPughClass;
  overrideCategory?: AssessmentCategory;
}

export function calculateAgeFromDob(dob: string, referenceDate = new Date('2026-12-07T00:00:00Z')): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  let age = referenceDate.getUTCFullYear() - birth.getUTCFullYear();
  const monthDiff = referenceDate.getUTCMonth() - birth.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getUTCDate() < birth.getUTCDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function computeMostellerBsa(weightKg: number | null, heightCm: number | null): number | null {
  if (weightKg == null || heightCm == null || weightKg <= 0 || heightCm <= 0) {
    return null;
  }
  return Number(Math.sqrt((heightCm * weightKg) / 3600).toFixed(2));
}

export function computeCockcroftGaultCrCl(
  ageYears: number | null,
  weightKg: number | null,
  serumCreatinineMgDl: number | null,
  sex: Sex
): number | null {
  if (
    ageYears == null ||
    weightKg == null ||
    serumCreatinineMgDl == null ||
    ageYears <= 0 ||
    weightKg <= 0 ||
    serumCreatinineMgDl <= 0
  ) {
    return null;
  }
  const sexFactor = sex === 'female' ? 0.85 : 1.0;
  const raw = (((140 - ageYears) * weightKg) / (72 * serumCreatinineMgDl)) * sexFactor;
  return Number(raw.toFixed(1));
}

export function buildDoseInputFromPatient(patient: Patient, medication: Medication): DoseCalculatorInput {
  return {
    medication,
    ageYears: calculateAgeFromDob(patient.dateOfBirth),
    sex: patient.sex,
    weightKg: patient.clinicalProfile.weightKg,
    heightCm: patient.clinicalProfile.heightCm,
    serumCreatinineMgDl: patient.clinicalProfile.serumCreatinineMgDl,
    childPughClass: patient.clinicalProfile.childPughClass,
  };
}

function getReferencesForMedication(medication: Medication): ScientificReference[] {
  return medication.referenceIds
    .map((id) => REFERENCE_MAP[id])
    .filter((ref): ref is ScientificReference => Boolean(ref));
}

/**
 * Module A: Personalized Dose Calculator Simulation Engine.
 * Enforces medication-specific formulas, explicit missing-data guards (INSUFFICIENT DATA),
 * and SIMULATION ONLY vs REFERENCE FORMULA labeling.
 */
export function runDoseCalculation(input: DoseCalculatorInput): DoseCalculationResult {
  const { medication, ageYears, sex, weightKg, heightCm, serumCreatinineMgDl, childPughClass } = input;
  const category = input.overrideCategory ?? medication.dosingCategory;
  const bsaM2 = computeMostellerBsa(weightKg, heightCm);
  const crclMlMin = computeCockcroftGaultCrCl(ageYears, weightKg, serumCreatinineMgDl, sex);
  const referenceSources = getReferencesForMedication(medication);

  const missingDataWarnings: string[] = [];
  const organConsiderations: string[] = [];
  const calculationProcess: string[] = [];
  const limitations: string[] = [
    medication.limitationNote,
    'Academic demonstration output only — NOT a validated patient-specific clinical prescribing order.',
  ];

  // Organ context checks across all categories when relevant flags apply
  if (medication.renalAdjustmentFlag) {
    if (crclMlMin == null) {
      missingDataWarnings.push(
        'Missing age, weight, or serum creatinine (SCr) — cannot compute Cockcroft-Gault CrCl for renal safety screen.'
      );
    } else if (crclMlMin < 30) {
      organConsiderations.push(
        `Severe Renal Impairment Band (Estimated CrCl ${crclMlMin} mL/min < 30 mL/min): High risk of drug/metabolite accumulation for ${medication.genericName}.`
      );
    } else if (crclMlMin < 60) {
      organConsiderations.push(
        `Reduced Renal Function Band (Estimated CrCl ${crclMlMin} mL/min, 30–59 mL/min): Renal clearance consideration applies for ${medication.genericName}.`
      );
    } else {
      organConsiderations.push(
        `Preserved Estimated Renal Function (Cockcroft-Gault CrCl ${crclMlMin} mL/min >= 60 mL/min).`
      );
    }
  }

  if (medication.hepaticAdjustmentFlag) {
    if (childPughClass === 'Unknown') {
      missingDataWarnings.push(
        `Hepatic Child-Pugh staging is Unknown for ${medication.genericName}, which carries a hepatic adjustment flag.`
      );
    } else if (childPughClass === 'B' || childPughClass === 'C') {
      organConsiderations.push(
        `Hepatic Impairment Flag (Child-Pugh Class ${childPughClass}): Reduced hepatic clearance/metabolism expected for ${medication.genericName}.`
      );
    } else if (childPughClass === 'A') {
      organConsiderations.push(
        `Mild Hepatic Impairment (Child-Pugh Class A): Monitor hepatic sensitivity and drug exposure for ${medication.genericName}.`
      );
    } else {
      organConsiderations.push('No hepatic impairment documented (Child-Pugh: None).');
    }
  }

  let resultValue: number | null = null;
  let resultUnit = medication.referenceDoseUnit;
  let formulaUsed = medication.formulaLabel;
  let simulationLabel: 'SIMULATION ONLY' | 'REFERENCE FORMULA' =
    medication.simulationStatus === 'REFERENCE FORMULA' ? 'REFERENCE FORMULA' : 'SIMULATION ONLY';

  if (category === 'weight_based') {
    const rate = medication.referenceDoseValue;
    formulaUsed = `Weight-Based Simulation: Dose = Weight (kg) × ${rate ?? 'N/A'} ${medication.referenceDoseUnit}`;
    if (weightKg == null || weightKg <= 0 || rate == null) {
      if (weightKg == null || weightKg <= 0) {
        missingDataWarnings.push('Missing or invalid patient weight (kg) required for weight-based calculation.');
      }
      if (rate == null) {
        missingDataWarnings.push('No explicit weight-based reference multiplier defined for this medication.');
      }
      calculationProcess.push('INSUFFICIENT DATA: Required weight parameter is unavailable; calculation halted.');
    } else {
      const raw = weightKg * rate;
      resultValue = Number(raw.toFixed(1));
      resultUnit = medication.referenceDoseUnit.replace('/kg/day', ' mg/day').replace('/kg', ' mg').trim();
      if (medication.id === 'med-vancomycin') resultUnit = 'mg (single simulated loading dose)';
      if (medication.id === 'med-enoxaparin') resultUnit = 'mg (q12h simulated reference)';
      if (medication.id === 'med-azathioprine') resultUnit = 'mg/day (baseline simulation prior to TPMT)';
      if (medication.id === 'med-tacrolimus') resultUnit = 'mg/day (divided q12h baseline simulation)';
      calculationProcess.push(`1. Input patient weight = ${weightKg} kg.`);
      calculationProcess.push(`2. Apply medication-specific synthetic factor = ${rate} ${medication.referenceDoseUnit}.`);
      calculationProcess.push(`3. ${weightKg} kg × ${rate} = ${resultValue} ${resultUnit}.`);
    }
  } else if (category === 'bsa_based') {
    const rate = medication.referenceDoseValue;
    formulaUsed = `Mosteller BSA Simulation: BSA = sqrt((Height_cm × Weight_kg) / 3600); Dose = BSA × ${rate ?? 'N/A'} ${medication.referenceDoseUnit}`;
    if (weightKg == null || weightKg <= 0 || heightCm == null || heightCm <= 0 || rate == null || bsaM2 == null) {
      if (weightKg == null || weightKg <= 0) missingDataWarnings.push('Missing patient weight (kg) for Mosteller BSA.');
      if (heightCm == null || heightCm <= 0) missingDataWarnings.push('Missing patient height (cm) for Mosteller BSA.');
      if (rate == null) missingDataWarnings.push('No BSA multiplier defined for this medication.');
      calculationProcess.push('INSUFFICIENT DATA: Both height (cm) and weight (kg) are required to compute Mosteller BSA.');
    } else {
      resultValue = Number((bsaM2 * rate).toFixed(0));
      resultUnit = 'mg (single simulated BSA-scaled dose)';
      calculationProcess.push(`1. Compute Mosteller BSA = sqrt((${heightCm} cm × ${weightKg} kg) / 3600) = ${bsaM2} m².`);
      calculationProcess.push(`2. Multiply BSA by synthetic reference factor (${rate} ${medication.referenceDoseUnit}).`);
      calculationProcess.push(`3. ${bsaM2} m² × ${rate} = ${resultValue} mg (prior to DPYD/organ review).`);
    }
  } else if (category === 'fixed_dose') {
    simulationLabel = 'REFERENCE FORMULA';
    formulaUsed = `Fixed Adult Reference Assessment: ${medication.referenceDoseRange ?? `${medication.referenceDoseValue} ${medication.referenceDoseUnit}`}`;
    if (medication.referenceDoseValue == null) {
      missingDataWarnings.push('No fixed-dose reference value defined for this medication.');
      calculationProcess.push('INSUFFICIENT DATA: Fixed-dose reference unavailable.');
    } else {
      resultValue = medication.referenceDoseValue;
      resultUnit = `${medication.referenceDoseUnit} (${medication.frequency})`;
      calculationProcess.push(`1. ${medication.genericName} does not scale linearly by weight or BSA in standard adult protocols.`);
      calculationProcess.push(`2. Standard adult academic reference: ${medication.referenceDoseRange ?? `${resultValue} ${resultUnit}`}.`);
      calculationProcess.push('3. Check pharmacogenomic biomarkers and drug interactions before clinical interpretation.');
    }
  } else if (category === 'renal_adjusted') {
    formulaUsed = 'Cockcroft-Gault CrCl = ((140 - Age) × Weight_kg) / (72 × SCr) [× 0.85 if female] + Renal Band Lookup';
    if (crclMlMin == null) {
      missingDataWarnings.push('Missing age, weight, or serum creatinine (SCr) required for Cockcroft-Gault renal assessment.');
      calculationProcess.push('INSUFFICIENT DATA: Cannot determine renal clearance band without CrCl inputs.');
    } else {
      calculationProcess.push(
        `1. Cockcroft-Gault inputs: Age=${ageYears} yrs, Weight=${weightKg} kg, SCr=${serumCreatinineMgDl} mg/dL, Sex=${sex}.`
      );
      calculationProcess.push(`2. Estimated CrCl = ${crclMlMin} mL/min.`);

      if (medication.id === 'med-allopurinol') {
        if (crclMlMin < 15) {
          resultValue = 50;
          resultUnit = 'mg every 2–3 days (academic renal band simulation)';
          calculationProcess.push('3. Band (<15 mL/min): Severe impairment band -> 50 mg extended-interval academic reference.');
        } else if (crclMlMin < 30) {
          resultValue = 50;
          resultUnit = 'mg/day (academic starting band simulation)';
          calculationProcess.push('3. Band (15–29 mL/min): Stage 4 CKD band -> 50 mg/day conservative starting band.');
        } else if (crclMlMin < 60) {
          resultValue = 50;
          resultUnit = 'mg/day starting band (max titration cautious)';
          calculationProcess.push('3. Band (30–59 mL/min): Moderate CKD band -> 50 mg/day starting band.');
        } else {
          resultValue = 100;
          resultUnit = 'mg/day standard adult starting band';
          calculationProcess.push('3. Band (>=60 mL/min): Standard 100 mg/day starting band.');
        }
      } else if (medication.id === 'med-metformin') {
        simulationLabel = 'REFERENCE FORMULA';
        if (crclMlMin < 30) {
          resultValue = 0;
          resultUnit = 'mg/day — CONTRAINDICATED BAND (<30 mL/min)';
          calculationProcess.push('3. FDA Threshold (<30 mL/min): Metformin contraindicated due to lactic acidosis risk.');
        } else if (crclMlMin < 45) {
          resultValue = 500;
          resultUnit = 'mg/day (Caution Band 30–44 mL/min — do not initiate)';
          calculationProcess.push('3. FDA Threshold (30–44 mL/min): Initiation not recommended; reassess benefit/risk.');
        } else {
          resultValue = 500;
          resultUnit = 'mg starting reference (>=45 mL/min)';
          calculationProcess.push('3. FDA Threshold (>=45 mL/min): Standard renal threshold met.');
        }
      } else {
        // Generic renal-adjusted path for medications switched into renal category
        resultValue = crclMlMin;
        resultUnit = 'mL/min (Estimated CrCl — see organ band notes)';
        calculationProcess.push(
          `3. No drug-specific automated renal adjustment equation is validated in DOSEGEN for ${medication.genericName}; displaying CrCl band only (SIMULATION ONLY).`
        );
      }
    }
  } else if (category === 'hepatic_adjusted') {
    formulaUsed = 'Child-Pugh Hepatic Stratification (Class A / B / C Reference Check)';
    if (childPughClass === 'Unknown') {
      missingDataWarnings.push('Child-Pugh hepatic classification is Unknown — cannot complete hepatic function assessment.');
      calculationProcess.push('INSUFFICIENT DATA: Child-Pugh classification is required for hepatic-adjusted assessment.');
    } else {
      calculationProcess.push(`1. Documented Child-Pugh status: ${childPughClass}.`);
      if (medication.id === 'med-warfarin') {
        simulationLabel = 'REFERENCE FORMULA';
        resultValue = null;
        resultUnit = 'No automated numeric dose (INR & PGx algorithm required)';
        calculationProcess.push(
          '2. Warfarin has a narrow therapeutic index; DOSEGEN withholds a single numeric dose output.'
        );
        calculationProcess.push(
          childPughClass === 'B' || childPughClass === 'C'
            ? '3. Child-Pugh B/C impairs clotting factor synthesis -> markedly heightened bleeding & INR sensitivity.'
            : '3. Evaluate CYP2C9, VKORC1, baseline INR, and DDI profile before clinical titration.'
        );
      } else if (medication.id === 'med-voriconazole') {
        if (childPughClass === 'A' || childPughClass === 'B') {
          resultValue = 100;
          resultUnit = 'mg q12h (50% hepatic maintenance reference after loading — SIMULATION ONLY)';
          calculationProcess.push(
            `2. Child-Pugh ${childPughClass}: FDA labeling references ~50% maintenance reduction in mild-to-moderate cirrhosis.`
          );
          calculationProcess.push('3. Standard 200 mg q12h × 0.5 = 100 mg q12h academic maintenance reference.');
        } else if (childPughClass === 'C') {
          resultValue = null;
          resultUnit = 'UNVALIDATED IN CHILD-PUGH C — TDM REQUIRED';
          missingDataWarnings.push('Voriconazole pharmacokinetics are not established in Child-Pugh Class C cirrhosis.');
          calculationProcess.push('2. Child-Pugh C: Insufficient clinical validation to compute a standard maintenance dose.');
        } else {
          resultValue = 200;
          resultUnit = 'mg q12h standard adult oral maintenance reference';
          calculationProcess.push('2. No hepatic cirrhosis documented -> standard 200 mg q12h adult reference (pending CYP2C19 review).');
        }
      } else {
        resultValue = medication.referenceDoseValue;
        resultUnit = `${medication.referenceDoseUnit} (Hepatic status: ${childPughClass})`;
        calculationProcess.push(
          `2. Evaluated hepatic status (${childPughClass}) alongside reference baseline for ${medication.genericName}.`
        );
      }
    }
  }

  const hasFatalMissingData =
    (category === 'weight_based' && (weightKg == null || weightKg <= 0)) ||
    (category === 'bsa_based' && (weightKg == null || weightKg <= 0 || heightCm == null || heightCm <= 0)) ||
    (category === 'renal_adjusted' && crclMlMin == null) ||
    (category === 'hepatic_adjusted' && childPughClass === 'Unknown');

  return {
    status: hasFatalMissingData ? 'INSUFFICIENT DATA' : 'COMPLETE',
    simulationLabel,
    assessmentCategory: category,
    medicationId: medication.id,
    medicationName: medication.genericName,
    patientParameters: {
      ageYears,
      sex,
      weightKg,
      heightCm,
      bsaM2,
      serumCreatinineMgDl,
      crclMlMin,
      childPughClass,
    },
    formulaUsed,
    inputs: {
      ageYears,
      sex,
      weightKg,
      heightCm,
      bsaM2,
      serumCreatinineMgDl,
      crclMlMin,
      childPughClass,
    },
    calculationProcess,
    resultValue,
    resultUnit,
    referenceRangeNote: medication.referenceDoseRange,
    organConsiderations,
    missingDataWarnings,
    limitations,
    referenceSources,
  };
}

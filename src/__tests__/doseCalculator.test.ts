import { describe, expect, it } from 'vitest';
import { MEDICATION_MAP } from '@/data/medications';
import {
  computeCockcroftGaultCrCl,
  computeMostellerBsa,
  runDoseCalculation,
} from '@/engines/doseCalculator';

describe('Module A: Personalized Dose Calculator Engine', () => {
  it('computes weight-based Vancomycin simulation and labels SIMULATION ONLY', () => {
    const res = runDoseCalculation({
      medication: MEDICATION_MAP['med-vancomycin'],
      ageYears: 45,
      sex: 'male',
      weightKg: 70,
      heightCm: 175,
      serumCreatinineMgDl: 1.0,
      childPughClass: 'None',
    });

    expect(res.status).toBe('COMPLETE');
    expect(res.simulationLabel).toBe('SIMULATION ONLY');
    expect(res.resultValue).toBe(1050);
    expect(res.patientParameters.crclMlMin).toBe(92.4);
  });

  it('computes Mosteller BSA-based Fluorouracil simulation', () => {
    const bsa = computeMostellerBsa(70, 175);
    expect(bsa).toBe(1.84);

    const res = runDoseCalculation({
      medication: MEDICATION_MAP['med-fluorouracil'],
      ageYears: 60,
      sex: 'male',
      weightKg: 70,
      heightCm: 175,
      serumCreatinineMgDl: 1.0,
      childPughClass: 'None',
    });

    expect(res.status).toBe('COMPLETE');
    expect(res.assessmentCategory).toBe('bsa_based');
    expect(res.resultValue).toBe(736);
    expect(res.simulationLabel).toBe('SIMULATION ONLY');
  });

  it('returns INSUFFICIENT DATA and blocks calculation when weight is missing', () => {
    const res = runDoseCalculation({
      medication: MEDICATION_MAP['med-vancomycin'],
      ageYears: 50,
      sex: 'male',
      weightKg: null,
      heightCm: 176,
      serumCreatinineMgDl: 1.0,
      childPughClass: 'None',
    });

    expect(res.status).toBe('INSUFFICIENT DATA');
    expect(res.resultValue).toBeNull();
    expect(res.missingDataWarnings.length).toBeGreaterThan(0);
  });

  it('handles renal threshold screening for Metformin via Cockcroft-Gault', () => {
    const crcl = computeCockcroftGaultCrCl(72, 65, 2.4, 'female');
    expect(crcl).toBeLessThan(30);

    const res = runDoseCalculation({
      medication: MEDICATION_MAP['med-metformin'],
      ageYears: 72,
      sex: 'female',
      weightKg: 65,
      heightCm: 160,
      serumCreatinineMgDl: 2.4,
      childPughClass: 'None',
    });

    expect(res.status).toBe('COMPLETE');
    expect(res.resultValue).toBe(0);
    expect(res.resultUnit).toContain('CONTRAINDICATED');
  });

  it('withholds automated numeric Warfarin dose and flags Child-Pugh B hepatic caution', () => {
    const res = runDoseCalculation({
      medication: MEDICATION_MAP['med-warfarin'],
      ageYears: 61,
      sex: 'female',
      weightKg: 79,
      heightCm: 168,
      serumCreatinineMgDl: 1.05,
      childPughClass: 'B',
    });

    expect(res.status).toBe('COMPLETE');
    expect(res.resultValue).toBeNull();
    expect(res.organConsiderations.some((c) => c.includes('Child-Pugh Class B'))).toBe(true);
  });
});

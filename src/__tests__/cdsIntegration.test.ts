import { describe, expect, it } from 'vitest';
import { DEMO_PATIENTS } from '@/data/demoPatients';
import { MEDICATION_MAP } from '@/data/medications';
import { runUnifiedCDSAnalysis } from '@/engines/cdsEngine';

describe('Module C: Unified Clinical Decision Support Integration', () => {
  it('combines Patient Summary, Dose Assessment, PGx, DDI, and References for SYN-001 + Clopidogrel', () => {
    const patient = DEMO_PATIENTS[0]; // Elena Vance (CYP2C19 *2/*2 + Omeprazole)
    const med = MEDICATION_MAP['med-clopidogrel'];
    const cds = runUnifiedCDSAnalysis(patient, med);

    expect(cds.isDemo).toBe(true);
    expect(cds.patientSummary.mrn).toBe('SYN-001');
    expect(cds.doseAssessment.status).toBe('COMPLETE');
    expect(cds.pharmacogenomicFindings.some((f) => f.gene === 'CYP2C19')).toBe(true);
    expect(cds.interactionFindings.some((d) => d.ruleId === 'ddi-clop-omep')).toBe(true);
    expect(cds.safetyAlerts.some((a) => a.category === 'PGX' && a.severity === 'critical')).toBe(true);
    expect(cds.scientificReferences.length).toBeGreaterThan(0);

    // Ensure mathematical and pharmacogenomic considerations remain separated
    const categories = cds.clinicalConsiderations.map((c) => c.category);
    expect(categories).toContain('MATHEMATICAL');
    expect(categories).toContain('PHARMACOGENOMIC');
    expect(categories).toContain('LIMITATION');
  });

  it('surfaces INSUFFICIENT DATA alert for incomplete synthetic patient SYN-006', () => {
    const incompletePatient = DEMO_PATIENTS[5];
    const med = MEDICATION_MAP['med-vancomycin'];
    const cds = runUnifiedCDSAnalysis(incompletePatient, med);

    expect(cds.doseAssessment.status).toBe('INSUFFICIENT DATA');
    expect(cds.safetyAlerts.some((a) => a.category === 'DATA_GAP')).toBe(true);
  });
});

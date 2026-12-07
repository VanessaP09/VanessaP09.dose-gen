import { describe, expect, it } from 'vitest';
import { LocalDemoRepository } from '@/services/dataRepository';

describe('Data Repository CRUD & Analysis History', () => {
  it('supports synthetic patient creation, search, editing, medication assignment, history, and deletion', async () => {
    const repo = new LocalDemoRepository(false);

    const initial = await repo.listPatients();
    expect(initial.length).toBe(6);
    expect(initial.every((p) => p.isDemo)).toBe(true);

    const created = await repo.createPatient({
      mrn: 'SYN-999',
      fullName: 'Test Synthetic Profile',
      dateOfBirth: '1985-05-20',
      sex: 'male',
      ethnicityAncestry: 'Synthetic',
      notes: 'Unit test case',
      weightKg: 80,
      heightCm: 180,
      serumCreatinineMgDl: 1.0,
      childPughClass: 'None',
      allergies: [],
      comorbidities: ['Test Condition'],
    });
    expect(created.isDemo).toBe(true);
    expect(created.mrn).toBe('SYN-999');

    const searched = await repo.searchPatients('SYN-999');
    expect(searched.length).toBe(1);

    const updated = await repo.updatePatient(created.id, {
      mrn: 'SYN-999',
      fullName: 'Updated Synthetic Profile (Demo)',
      dateOfBirth: '1985-05-20',
      sex: 'male',
      ethnicityAncestry: 'Synthetic',
      notes: 'Updated',
      weightKg: 82,
      heightCm: 180,
      serumCreatinineMgDl: 1.1,
      childPughClass: 'None',
      allergies: [],
      comorbidities: [],
    });
    expect(updated.clinicalProfile.weightKg).toBe(82);

    const withMed = await repo.assignMedication(created.id, 'med-clopidogrel', 'Clopidogrel 75 mg');
    expect(withMed.medications.length).toBe(1);

    const savedHist = await repo.saveAnalysisHistory({
      patientId: created.id,
      patientName: updated.fullName,
      patientMrn: updated.mrn,
      medicationId: 'med-clopidogrel',
      medicationName: 'Clopidogrel',
      analysisType: 'UNIFIED_CDS',
      summaryTitle: 'Unit Test CDS Run',
      statusLabel: 'COMPLETE',
      performedByRole: 'pharmacist',
      payload: { ok: true },
    });
    expect(savedHist.isDemo).toBe(true);

    const history = await repo.listAnalysisHistory();
    expect(history.some((h) => h.id === savedHist.id)).toBe(true);

    await repo.deletePatient(created.id);
    const afterDelete = await repo.getPatientById(created.id);
    expect(afterDelete).toBeNull();
  });
});

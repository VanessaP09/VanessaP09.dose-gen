import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import {
  createDataRepository,
  DataRepository,
  PatientFormInput,
} from '@/services/dataRepository';
import { isSupabaseConfigured } from '@/services/supabaseClient';
import {
  AnalysisHistoryEntry,
  Patient,
  PatientPGxRecord,
  ReportRecord,
  UserRole,
} from '@/types/clinical';

interface AppContextValue {
  repository: DataRepository;
  dataMode: 'demo' | 'supabase';
  supabaseConfigured: boolean;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  patients: Patient[];
  activePatientId: string;
  setActivePatientId: (id: string) => void;
  activePatient: Patient | null;
  history: AnalysisHistoryEntry[];
  reports: ReportRecord[];
  loading: boolean;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  toastMessage: { text: string; type: 'success' | 'error' | 'info' } | null;
  notify: (text: string, type?: 'success' | 'error' | 'info') => void;
  createPatient: (input: PatientFormInput) => Promise<Patient>;
  updatePatient: (id: string, input: PatientFormInput) => Promise<Patient>;
  deletePatient: (id: string) => Promise<void>;
  assignMedication: (patientId: string, medicationId: string) => Promise<void>;
  removeMedication: (patientId: string, patientMedicationId: string) => Promise<void>;
  addOrUpdatePGxTest: (patientId: string, record: Omit<PatientPGxRecord, 'id'>) => Promise<void>;
  recordAnalysis: (
    entry: Omit<AnalysisHistoryEntry, 'id' | 'createdAt' | 'isDemo' | 'performedByRole'>
  ) => Promise<AnalysisHistoryEntry>;
  saveReportRecord: (
    report: Omit<ReportRecord, 'id' | 'createdAt' | 'isDemo'>
  ) => Promise<ReportRecord>;
  resetAllDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const repository = useMemo(() => createDataRepository(), []);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [activePatientId, setActivePatientId] = useState<string>('');
  const [history, setHistory] = useState<AnalysisHistoryEntry[]>([]);
  const [reports, setReports] = useState<ReportRecord[]>([]);
  const [currentRole, setCurrentRole] = useState<UserRole>('pharmacist');
  const [loading, setLoading] = useState<boolean>(true);
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pList, hList, rList] = await Promise.all([
        repository.listPatients(),
        repository.listAnalysisHistory(),
        repository.listReports(),
      ]);
      setPatients(pList);
      setHistory(hList);
      setReports(rList);
      setActivePatientId((prev) => {
        if (prev && pList.some((p) => p.id === prev)) return prev;
        return pList[0]?.id ?? '';
      });
    } finally {
      setLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activePatientId) ?? patients[0] ?? null,
    [patients, activePatientId]
  );

  const createPatient = useCallback(
    async (input: PatientFormInput) => {
      const created = await repository.createPatient(input);
      await refreshAll();
      setActivePatientId(created.id);
      notify(`Created synthetic patient ${created.fullName} (${created.mrn}).`, 'success');
      return created;
    },
    [repository, refreshAll, notify]
  );

  const updatePatient = useCallback(
    async (id: string, input: PatientFormInput) => {
      const updated = await repository.updatePatient(id, input);
      await refreshAll();
      notify(`Updated synthetic patient ${updated.fullName}.`, 'success');
      return updated;
    },
    [repository, refreshAll, notify]
  );

  const deletePatient = useCallback(
    async (id: string) => {
      await repository.deletePatient(id);
      await refreshAll();
      notify('Deleted synthetic patient record.', 'info');
    },
    [repository, refreshAll, notify]
  );

  const assignMedication = useCallback(
    async (patientId: string, medicationId: string) => {
      const med = MEDICATIONS_CATALOG.find((m) => m.id === medicationId);
      const label = med ? `${med.genericName} (${med.frequency} - Demo)` : medicationId;
      await repository.assignMedication(patientId, medicationId, label);
      await refreshAll();
      notify(`Added ${med?.genericName ?? 'medication'} to synthetic profile.`, 'success');
    },
    [repository, refreshAll, notify]
  );

  const removeMedication = useCallback(
    async (patientId: string, patientMedicationId: string) => {
      await repository.removeMedication(patientId, patientMedicationId);
      await refreshAll();
      notify('Removed medication from synthetic profile.', 'info');
    },
    [repository, refreshAll, notify]
  );

  const addOrUpdatePGxTest = useCallback(
    async (patientId: string, record: Omit<PatientPGxRecord, 'id'>) => {
      await repository.addOrUpdatePGxTest(patientId, record);
      await refreshAll();
      notify(`Updated ${record.gene} (${record.diplotype}) on patient profile.`, 'success');
    },
    [repository, refreshAll, notify]
  );

  const recordAnalysis = useCallback(
    async (entry: Omit<AnalysisHistoryEntry, 'id' | 'createdAt' | 'isDemo' | 'performedByRole'>) => {
      const saved = await repository.saveAnalysisHistory({
        ...entry,
        performedByRole: currentRole,
      });
      setHistory((prev) => [saved, ...prev]);
      notify('Analysis saved to audit history.', 'success');
      return saved;
    },
    [repository, currentRole, notify]
  );

  const saveReportRecord = useCallback(
    async (report: Omit<ReportRecord, 'id' | 'createdAt' | 'isDemo'>) => {
      const saved = await repository.saveReport(report);
      setReports((prev) => [saved, ...prev]);
      notify(`Saved report "${saved.title}".`, 'success');
      return saved;
    },
    [repository, notify]
  );

  const resetAllDemoData = useCallback(async () => {
    await repository.resetDemoData();
    await refreshAll();
    notify('Synthetic demo dataset restored to baseline.', 'info');
  }, [repository, refreshAll, notify]);

  const value: AppContextValue = {
    repository,
    dataMode: repository.mode,
    supabaseConfigured: isSupabaseConfigured,
    currentRole,
    setCurrentRole,
    patients,
    activePatientId,
    setActivePatientId,
    activePatient,
    history,
    reports,
    loading,
    globalSearch,
    setGlobalSearch,
    toastMessage,
    notify,
    createPatient,
    updatePatient,
    deletePatient,
    assignMedication,
    removeMedication,
    addOrUpdatePGxTest,
    recordAnalysis,
    saveReportRecord,
    resetAllDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

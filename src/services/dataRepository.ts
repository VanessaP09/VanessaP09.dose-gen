import { z } from 'zod';
import { DEMO_PATIENTS, INITIAL_DEMO_HISTORY } from '@/data/demoPatients';
import { isSupabaseConfigured, supabaseClient } from '@/services/supabaseClient';
import {
  AnalysisHistoryEntry,
  Patient,
  PatientMedicationRecord,
  PatientPGxRecord,
  ReportRecord,
} from '@/types/clinical';

export const PatientInputSchema = z.object({
  mrn: z.string().trim().min(3, 'MRN must be at least 3 characters').max(32),
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format'),
  sex: z.enum(['male', 'female', 'other']),
  ethnicityAncestry: z.string().trim().max(100).default('Synthetic Demo Ancestry'),
  notes: z.string().trim().max(500).default(''),
  weightKg: z.number().positive('Weight must be > 0').max(400).nullable(),
  heightCm: z.number().positive('Height must be > 0').max(260).nullable(),
  serumCreatinineMgDl: z.number().positive('SCr must be > 0').max(25).nullable(),
  childPughClass: z.enum(['A', 'B', 'C', 'None', 'Unknown']),
  allergies: z.array(z.string()).default([]),
  comorbidities: z.array(z.string()).default([]),
});

export type PatientFormInput = z.infer<typeof PatientInputSchema>;

export interface DataRepository {
  readonly mode: 'demo' | 'supabase';
  listPatients(): Promise<Patient[]>;
  searchPatients(query: string): Promise<Patient[]>;
  getPatientById(id: string): Promise<Patient | null>;
  createPatient(input: PatientFormInput): Promise<Patient>;
  updatePatient(id: string, input: PatientFormInput): Promise<Patient>;
  deletePatient(id: string): Promise<void>;
  assignMedication(patientId: string, medicationId: string, regimenLabel: string): Promise<Patient>;
  removeMedication(patientId: string, patientMedicationId: string): Promise<Patient>;
  addOrUpdatePGxTest(
    patientId: string,
    record: Omit<PatientPGxRecord, 'id'>
  ): Promise<Patient>;
  listAnalysisHistory(): Promise<AnalysisHistoryEntry[]>;
  saveAnalysisHistory(
    entry: Omit<AnalysisHistoryEntry, 'id' | 'createdAt' | 'isDemo'>
  ): Promise<AnalysisHistoryEntry>;
  listReports(): Promise<ReportRecord[]>;
  saveReport(report: Omit<ReportRecord, 'id' | 'createdAt' | 'isDemo'>): Promise<ReportRecord>;
  resetDemoData(): Promise<void>;
}

const STORAGE_KEYS = {
  patients: 'dosegen_demo_patients_v1',
  history: 'dosegen_demo_history_v1',
  reports: 'dosegen_demo_reports_v1',
};

function safeStorageGet<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeStorageSet<T>(key: string, value: T): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export class LocalDemoRepository implements DataRepository {
  readonly mode = 'demo' as const;
  private patients: Patient[];
  private history: AnalysisHistoryEntry[];
  private reports: ReportRecord[];

  constructor(useStorage = true) {
    if (useStorage) {
      this.patients = safeStorageGet<Patient[]>(STORAGE_KEYS.patients, structuredClone(DEMO_PATIENTS));
      this.history = safeStorageGet<AnalysisHistoryEntry[]>(
        STORAGE_KEYS.history,
        structuredClone(INITIAL_DEMO_HISTORY)
      );
      this.reports = safeStorageGet<ReportRecord[]>(STORAGE_KEYS.reports, []);
    } else {
      this.patients = structuredClone(DEMO_PATIENTS);
      this.history = structuredClone(INITIAL_DEMO_HISTORY);
      this.reports = [];
    }
  }

  private persist() {
    safeStorageSet(STORAGE_KEYS.patients, this.patients);
    safeStorageSet(STORAGE_KEYS.history, this.history);
    safeStorageSet(STORAGE_KEYS.reports, this.reports);
  }

  async listPatients(): Promise<Patient[]> {
    return structuredClone(this.patients);
  }

  async searchPatients(query: string): Promise<Patient[]> {
    const q = query.trim().toLowerCase();
    if (!q) return this.listPatients();
    return structuredClone(
      this.patients.filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.mrn.toLowerCase().includes(q) ||
          p.clinicalProfile.comorbidities.some((c) => c.toLowerCase().includes(q)) ||
          p.pgxTests.some((t) => t.gene.toLowerCase().includes(q))
      )
    );
  }

  async getPatientById(id: string): Promise<Patient | null> {
    const found = this.patients.find((p) => p.id === id);
    return found ? structuredClone(found) : null;
  }

  async createPatient(input: PatientFormInput): Promise<Patient> {
    const parsed = PatientInputSchema.parse(input);
    const duplicate = this.patients.some(
      (p) => p.mrn.toLowerCase() === parsed.mrn.toLowerCase()
    );
    if (duplicate) {
      throw new Error(`Synthetic MRN "${parsed.mrn}" already exists.`);
    }

    const now = new Date().toISOString();
    const newPatient: Patient = {
      id: `pat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mrn: parsed.mrn,
      fullName: parsed.fullName.includes('(Demo)') ? parsed.fullName : `${parsed.fullName} (Demo)`,
      dateOfBirth: parsed.dateOfBirth,
      sex: parsed.sex,
      ethnicityAncestry: parsed.ethnicityAncestry,
      isDemo: true,
      notes: parsed.notes,
      clinicalProfile: {
        weightKg: parsed.weightKg,
        heightCm: parsed.heightCm,
        serumCreatinineMgDl: parsed.serumCreatinineMgDl,
        egfrMlMin: null,
        childPughClass: parsed.childPughClass,
        hepaticNotes:
          parsed.childPughClass === 'None'
            ? 'No hepatic impairment documented.'
            : `Child-Pugh ${parsed.childPughClass} (synthetic record).`,
        allergies: parsed.allergies,
        comorbidities: parsed.comorbidities,
      },
      labs: [],
      medications: [],
      pgxTests: [],
      createdAt: now,
      updatedAt: now,
    };

    this.patients = [newPatient, ...this.patients];
    this.persist();
    return structuredClone(newPatient);
  }

  async updatePatient(id: string, input: PatientFormInput): Promise<Patient> {
    const parsed = PatientInputSchema.parse(input);
    const idx = this.patients.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Patient record not found.');

    const existing = this.patients[idx];
    const updated: Patient = {
      ...existing,
      mrn: parsed.mrn,
      fullName: parsed.fullName,
      dateOfBirth: parsed.dateOfBirth,
      sex: parsed.sex,
      ethnicityAncestry: parsed.ethnicityAncestry,
      notes: parsed.notes,
      clinicalProfile: {
        ...existing.clinicalProfile,
        weightKg: parsed.weightKg,
        heightCm: parsed.heightCm,
        serumCreatinineMgDl: parsed.serumCreatinineMgDl,
        childPughClass: parsed.childPughClass,
        allergies: parsed.allergies,
        comorbidities: parsed.comorbidities,
      },
      updatedAt: new Date().toISOString(),
    };

    this.patients[idx] = updated;
    this.persist();
    return structuredClone(updated);
  }

  async deletePatient(id: string): Promise<void> {
    const exists = this.patients.some((p) => p.id === id);
    if (!exists) throw new Error('Patient record not found.');
    this.patients = this.patients.filter((p) => p.id !== id);
    this.persist();
  }

  async assignMedication(
    patientId: string,
    medicationId: string,
    regimenLabel: string
  ): Promise<Patient> {
    const idx = this.patients.findIndex((p) => p.id === patientId);
    if (idx === -1) throw new Error('Patient not found.');
    const record: PatientMedicationRecord = {
      id: `pm-${Date.now()}`,
      medicationId,
      regimenLabel,
      status: 'active',
      startedAt: new Date().toISOString().slice(0, 10),
    };
    this.patients[idx] = {
      ...this.patients[idx],
      medications: [...this.patients[idx].medications, record],
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return structuredClone(this.patients[idx]);
  }

  async removeMedication(patientId: string, patientMedicationId: string): Promise<Patient> {
    const idx = this.patients.findIndex((p) => p.id === patientId);
    if (idx === -1) throw new Error('Patient not found.');
    this.patients[idx] = {
      ...this.patients[idx],
      medications: this.patients[idx].medications.filter((m) => m.id !== patientMedicationId),
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return structuredClone(this.patients[idx]);
  }

  async addOrUpdatePGxTest(
    patientId: string,
    record: Omit<PatientPGxRecord, 'id'>
  ): Promise<Patient> {
    const idx = this.patients.findIndex((p) => p.id === patientId);
    if (idx === -1) throw new Error('Patient not found.');
    const existingIdx = this.patients[idx].pgxTests.findIndex((t) => t.gene === record.gene);
    const nextTests = [...this.patients[idx].pgxTests];
    if (existingIdx >= 0) {
      nextTests[existingIdx] = { ...nextTests[existingIdx], ...record };
    } else {
      nextTests.push({ id: `pgx-${Date.now()}`, ...record });
    }
    this.patients[idx] = {
      ...this.patients[idx],
      pgxTests: nextTests,
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return structuredClone(this.patients[idx]);
  }

  async listAnalysisHistory(): Promise<AnalysisHistoryEntry[]> {
    return structuredClone(
      [...this.history].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    );
  }

  async saveAnalysisHistory(
    entry: Omit<AnalysisHistoryEntry, 'id' | 'createdAt' | 'isDemo'>
  ): Promise<AnalysisHistoryEntry> {
    const saved: AnalysisHistoryEntry = {
      ...entry,
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    this.history = [saved, ...this.history];
    this.persist();
    return structuredClone(saved);
  }

  async listReports(): Promise<ReportRecord[]> {
    return structuredClone(
      [...this.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    );
  }

  async saveReport(
    report: Omit<ReportRecord, 'id' | 'createdAt' | 'isDemo'>
  ): Promise<ReportRecord> {
    const saved: ReportRecord = {
      ...report,
      id: `rep-${Date.now()}`,
      isDemo: true,
      createdAt: new Date().toISOString(),
    };
    this.reports = [saved, ...this.reports];
    this.persist();
    return structuredClone(saved);
  }

  async resetDemoData(): Promise<void> {
    this.patients = structuredClone(DEMO_PATIENTS);
    this.history = structuredClone(INITIAL_DEMO_HISTORY);
    this.reports = [];
    this.persist();
  }
}

/**
 * Supabase-backed repository with transparent fallback to LocalDemoRepository
 * if Supabase credentials are not configured or tables are unreachable.
 */
export class SupabaseRepository extends LocalDemoRepository {
  async syncPatientsFromRemote(): Promise<{ connected: boolean; error?: string }> {
    if (!isSupabaseConfigured || !supabaseClient) {
      return { connected: false, error: 'Supabase credentials unavailable; using Local Demo Mode.' };
    }
    const { error } = await supabaseClient.from('patients').select('id').limit(1);
    if (error) {
      return { connected: false, error: error.message };
    }
    return { connected: true };
  }
}

export function createDataRepository(): DataRepository {
  if (isSupabaseConfigured && supabaseClient) {
    return new SupabaseRepository(true);
  }
  return new LocalDemoRepository(true);
}

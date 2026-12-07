export type UserRole = 'doctor' | 'pharmacist' | 'student' | 'researcher' | 'admin';

export type Sex = 'male' | 'female' | 'other';

export type ChildPughClass = 'A' | 'B' | 'C' | 'None' | 'Unknown';

export type AssessmentCategory =
  | 'weight_based'
  | 'bsa_based'
  | 'fixed_dose'
  | 'renal_adjusted'
  | 'hepatic_adjusted';

export type SupportedGene =
  | 'CYP2D6'
  | 'CYP2C19'
  | 'CYP2C9'
  | 'CYP3A5'
  | 'TPMT'
  | 'DPYD'
  | 'SLCO1B1'
  | 'VKORC1';

export type InterpretationStatus = 'MAPPED' | 'INSUFFICIENT DATA';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export type AlertCategory = 'DOSE' | 'PGX' | 'RENAL' | 'HEPATIC' | 'INTERACTION' | 'DATA_GAP';

export type InteractionSeverity = 'Contraindicated' | 'Major' | 'Moderate' | 'Minor';

export interface ScientificReference {
  id: string;
  code: string;
  sourceOrg: 'CPIC' | 'PharmGKB' | 'DPWG' | 'FDA' | 'PK_LITERATURE' | 'ACADEMIC_DEMO';
  title: string;
  authorsOrBody: string;
  year: number;
  identifier: string;
  url: string;
  summary: string;
}

export interface LabResult {
  id: string;
  testName: string;
  value: number;
  unit: string;
  referenceRange: string;
  flag: 'low' | 'normal' | 'high' | 'critical';
  collectedAt: string;
}

export interface PatientClinicalProfile {
  weightKg: number | null;
  heightCm: number | null;
  serumCreatinineMgDl: number | null;
  egfrMlMin: number | null;
  childPughClass: ChildPughClass;
  hepaticNotes: string;
  allergies: string[];
  comorbidities: string[];
}

export interface PatientPGxRecord {
  id: string;
  gene: SupportedGene;
  genotype: string;
  diplotype: string;
  assayDate: string;
  labSource: string;
}

export interface PatientMedicationRecord {
  id: string;
  medicationId: string;
  regimenLabel: string;
  status: 'active' | 'planned' | 'discontinued';
  startedAt: string;
}

export interface Patient {
  id: string;
  mrn: string;
  fullName: string;
  dateOfBirth: string;
  sex: Sex;
  ethnicityAncestry: string;
  isDemo: true;
  notes: string;
  clinicalProfile: PatientClinicalProfile;
  labs: LabResult[];
  medications: PatientMedicationRecord[];
  pgxTests: PatientPGxRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface Medication {
  id: string;
  code: string;
  genericName: string;
  brandExamples: string[];
  drugClass: string;
  dosingCategory: AssessmentCategory;
  formulaId: string;
  formulaLabel: string;
  referenceDoseValue: number | null;
  referenceDoseUnit: string;
  referenceDoseRange?: string;
  frequency: string;
  renalAdjustmentFlag: boolean;
  hepaticAdjustmentFlag: boolean;
  pgxGenes: SupportedGene[];
  simulationStatus: 'SIMULATION ONLY' | 'REFERENCE FORMULA' | 'GUIDELINE REFERENCE';
  referenceIds: string[];
  clinicalNotes: string;
  limitationNote: string;
}

export interface GenePhenotypeRule {
  id: string;
  gene: SupportedGene;
  diplotype: string;
  genotypeDisplay: string;
  predictedPhenotype: string;
  activityScore?: string;
  clinicalSignificance: string;
  referenceId: string;
}

export interface GeneDrugGuideline {
  id: string;
  gene: SupportedGene;
  phenotype: string;
  medicationId: string;
  guidelineOrg: 'CPIC' | 'PharmGKB' | 'DPWG' | 'FDA';
  evidenceLevel: string;
  clinicalImplication: string;
  nonPrescribingConsideration: string;
  severity: AlertSeverity;
  referenceId: string;
}

export interface DrugInteractionRule {
  id: string;
  drugAId: string;
  drugBId: string;
  severity: InteractionSeverity;
  mechanism: string;
  clinicalEffect: string;
  managementConsideration: string;
  referenceId: string;
}

export interface DoseCalculationResult {
  status: 'COMPLETE' | 'INSUFFICIENT DATA';
  simulationLabel: 'SIMULATION ONLY' | 'REFERENCE FORMULA';
  assessmentCategory: AssessmentCategory;
  medicationId: string;
  medicationName: string;
  patientParameters: {
    ageYears: number | null;
    sex: Sex;
    weightKg: number | null;
    heightCm: number | null;
    bsaM2: number | null;
    serumCreatinineMgDl: number | null;
    crclMlMin: number | null;
    childPughClass: ChildPughClass;
  };
  formulaUsed: string;
  inputs: Record<string, string | number | null>;
  calculationProcess: string[];
  resultValue: number | null;
  resultUnit: string;
  referenceRangeNote?: string;
  organConsiderations: string[];
  missingDataWarnings: string[];
  limitations: string[];
  referenceSources: ScientificReference[];
}

export interface PGxInterpretationResult {
  gene: SupportedGene;
  genotype: string;
  diplotype: string;
  predictedPhenotype: string;
  activityScore?: string;
  relatedMedications: string[];
  clinicalSignificance: string;
  guidelineReference: ScientificReference | null;
  guidelineOrg?: string;
  nonPrescribingConsideration: string;
  interpretationStatus: InterpretationStatus;
  severity: AlertSeverity;
  warnings: string[];
}

export interface ClinicalAlert {
  id: string;
  patientId: string;
  severity: AlertSeverity;
  category: AlertCategory;
  title: string;
  message: string;
  sourceLabel: string;
  acknowledged: boolean;
  createdAt: string;
}

export interface InteractionCheckFinding {
  ruleId: string;
  drugAName: string;
  drugBName: string;
  severity: InteractionSeverity;
  mechanism: string;
  clinicalEffect: string;
  managementConsideration: string;
  reference: ScientificReference | null;
}

export interface UnifiedCDSResult {
  id: string;
  generatedAt: string;
  isDemo: true;
  patientSummary: {
    patientId: string;
    mrn: string;
    fullName: string;
    ageYears: number;
    sex: Sex;
    weightKg: number | null;
    heightCm: number | null;
    bsaM2: number | null;
    crclMlMin: number | null;
    childPughClass: ChildPughClass;
    allergies: string[];
    comorbidities: string[];
  };
  medication: Medication;
  doseAssessment: DoseCalculationResult;
  pharmacogenomicFindings: PGxInterpretationResult[];
  interactionFindings: InteractionCheckFinding[];
  clinicalConsiderations: {
    category: 'MATHEMATICAL' | 'PHARMACOGENOMIC' | 'ORGAN_FUNCTION' | 'LIMITATION';
    title: string;
    detail: string;
    statusBadge: string;
  }[];
  safetyAlerts: ClinicalAlert[];
  scientificReferences: ScientificReference[];
}

export interface AnalysisHistoryEntry {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  medicationId: string | null;
  medicationName: string | null;
  analysisType: 'DOSE_CALCULATION' | 'PGX_ANALYSIS' | 'DRUG_INTERACTION' | 'UNIFIED_CDS';
  summaryTitle: string;
  statusLabel: string;
  isDemo: true;
  performedByRole: UserRole;
  createdAt: string;
  payload: unknown;
}

export interface ReportRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientMrn: string;
  analysisId: string | null;
  title: string;
  reportType: 'UNIFIED_CDS_PDF' | 'DOSE_SUMMARY_PDF' | 'PGX_PANEL_PDF';
  isDemo: true;
  createdAt: string;
  cdsSnapshot?: UnifiedCDSResult;
}

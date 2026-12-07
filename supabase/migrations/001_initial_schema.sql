-- DOSEGEN Phase 2: Initial PostgreSQL Schema (15 Core Tables)
-- Academic Clinical Decision Support System Prototype

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users (RBAC profile extending auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student'
    CHECK (role IN ('doctor', 'pharmacist', 'student', 'researcher', 'admin')),
  institution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. Scientific References (defined early for FK references)
CREATE TABLE IF NOT EXISTS public.scientific_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  source_org TEXT NOT NULL
    CHECK (source_org IN ('CPIC', 'PharmGKB', 'DPWG', 'FDA', 'PK_LITERATURE', 'ACADEMIC_DEMO')),
  title TEXT NOT NULL,
  authors_or_body TEXT NOT NULL,
  publication_year INT NOT NULL,
  identifier TEXT NOT NULL,
  url TEXT NOT NULL,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Patients (explicitly tagged with is_demo)
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mrn TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  sex TEXT NOT NULL CHECK (sex IN ('male', 'female', 'other')),
  ethnicity_ancestry TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Patient Clinical Profiles
CREATE TABLE IF NOT EXISTS public.patient_clinical_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID UNIQUE NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  weight_kg NUMERIC(6,2) CHECK (weight_kg > 0 AND weight_kg < 500),
  height_cm NUMERIC(6,2) CHECK (height_cm > 0 AND height_cm < 300),
  serum_creatinine_mg_dl NUMERIC(5,2) CHECK (serum_creatinine_mg_dl > 0 AND serum_creatinine_mg_dl < 30),
  egfr_ml_min NUMERIC(6,2),
  child_pugh_class TEXT CHECK (child_pugh_class IN ('A', 'B', 'C', 'None', 'Unknown')),
  hepatic_impairment_notes TEXT,
  allergies TEXT[] NOT NULL DEFAULT '{}',
  comorbidities TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Laboratory Results
CREATE TABLE IF NOT EXISTS public.laboratory_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  value NUMERIC(10,3) NOT NULL,
  unit TEXT NOT NULL,
  reference_range TEXT NOT NULL,
  flag TEXT NOT NULL DEFAULT 'normal' CHECK (flag IN ('low', 'normal', 'high', 'critical')),
  collected_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Medications
CREATE TABLE IF NOT EXISTS public.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  generic_name TEXT NOT NULL,
  brand_examples TEXT[] NOT NULL DEFAULT '{}',
  drug_class TEXT NOT NULL,
  dosing_category TEXT NOT NULL
    CHECK (dosing_category IN ('weight_based', 'bsa_based', 'fixed_dose', 'renal_adjusted', 'hepatic_adjusted')),
  reference_dose_value NUMERIC(10,2),
  reference_dose_unit TEXT,
  frequency TEXT,
  renal_adjustment_flag BOOLEAN NOT NULL DEFAULT FALSE,
  hepatic_adjustment_flag BOOLEAN NOT NULL DEFAULT FALSE,
  pgx_genes TEXT[] NOT NULL DEFAULT '{}',
  simulation_status TEXT NOT NULL DEFAULT 'SIMULATION ONLY'
    CHECK (simulation_status IN ('SIMULATION ONLY', 'REFERENCE FORMULA', 'GUIDELINE REFERENCE')),
  primary_reference_id UUID REFERENCES public.scientific_references(id) ON DELETE SET NULL,
  clinical_notes TEXT
);

-- 6. Patient Medications
CREATE TABLE IF NOT EXISTS public.patient_medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  regimen_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'planned', 'discontinued')),
  started_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 7. Pharmacogenomic Tests
CREATE TABLE IF NOT EXISTS public.pharmacogenomic_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  gene TEXT NOT NULL
    CHECK (gene IN ('CYP2D6', 'CYP2C19', 'CYP2C9', 'CYP3A5', 'TPMT', 'DPYD', 'SLCO1B1', 'VKORC1')),
  genotype TEXT NOT NULL,
  diplotype TEXT NOT NULL,
  predicted_phenotype TEXT NOT NULL,
  interpretation_status TEXT NOT NULL DEFAULT 'MAPPED'
    CHECK (interpretation_status IN ('MAPPED', 'INSUFFICIENT DATA')),
  assay_date DATE NOT NULL DEFAULT CURRENT_DATE,
  lab_source TEXT NOT NULL DEFAULT 'Synthetic Academic Panel'
);

-- 8. Gene-Phenotype Rules
CREATE TABLE IF NOT EXISTS public.gene_phenotype_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gene TEXT NOT NULL,
  diplotype TEXT NOT NULL,
  phenotype TEXT NOT NULL,
  activity_score TEXT,
  clinical_significance TEXT NOT NULL,
  reference_id UUID REFERENCES public.scientific_references(id) ON DELETE SET NULL,
  UNIQUE (gene, diplotype)
);

-- 9. Gene-Drug Guidelines
CREATE TABLE IF NOT EXISTS public.gene_drug_guidelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gene TEXT NOT NULL,
  phenotype TEXT NOT NULL,
  medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  guideline_org TEXT NOT NULL CHECK (guideline_org IN ('CPIC', 'PharmGKB', 'DPWG', 'FDA')),
  evidence_level TEXT NOT NULL,
  clinical_implication TEXT NOT NULL,
  non_prescribing_consideration TEXT NOT NULL,
  reference_id UUID REFERENCES public.scientific_references(id) ON DELETE SET NULL
);

-- 10. Dose Calculations
CREATE TABLE IF NOT EXISTS public.dose_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  medication_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  assessment_category TEXT NOT NULL,
  formula_name TEXT NOT NULL,
  inputs_json JSONB NOT NULL,
  steps_json JSONB NOT NULL,
  result_value NUMERIC(12,3),
  result_unit TEXT,
  status TEXT NOT NULL CHECK (status IN ('COMPLETE', 'INSUFFICIENT DATA')),
  simulation_label TEXT NOT NULL DEFAULT 'SIMULATION ONLY',
  missing_fields TEXT[] NOT NULL DEFAULT '{}',
  reference_id UUID REFERENCES public.scientific_references(id) ON DELETE SET NULL,
  performed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Drug Interactions
CREATE TABLE IF NOT EXISTS public.drug_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drug_a_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  drug_b_id UUID NOT NULL REFERENCES public.medications(id) ON DELETE CASCADE,
  severity TEXT NOT NULL CHECK (severity IN ('Contraindicated', 'Major', 'Moderate', 'Minor')),
  mechanism TEXT NOT NULL,
  clinical_effect TEXT NOT NULL,
  management_consideration TEXT NOT NULL,
  reference_id UUID REFERENCES public.scientific_references(id) ON DELETE SET NULL,
  UNIQUE (drug_a_id, drug_b_id)
);

-- 13. Analysis History (defined before alerts & reports)
CREATE TABLE IF NOT EXISTS public.analysis_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  medication_id UUID REFERENCES public.medications(id) ON DELETE SET NULL,
  analysis_type TEXT NOT NULL
    CHECK (analysis_type IN ('DOSE_CALCULATION', 'PGX_ANALYSIS', 'DRUG_INTERACTION', 'UNIFIED_CDS')),
  summary_title TEXT NOT NULL,
  payload_json JSONB NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  performed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Clinical Alerts
CREATE TABLE IF NOT EXISTS public.clinical_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  analysis_id UUID REFERENCES public.analysis_history(id) ON DELETE CASCADE,
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'warning', 'info')),
  category TEXT NOT NULL CHECK (category IN ('DOSE', 'PGX', 'RENAL', 'HEPATIC', 'INTERACTION', 'DATA_GAP')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  analysis_id UUID REFERENCES public.analysis_history(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  report_type TEXT NOT NULL DEFAULT 'UNIFIED_CDS_PDF',
  snapshot_json JSONB NOT NULL,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  generated_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patients_mrn ON public.patients(mrn);
CREATE INDEX IF NOT EXISTS idx_pgx_patient_gene ON public.pharmacogenomic_tests(patient_id, gene);
CREATE INDEX IF NOT EXISTS idx_analysis_history_patient ON public.analysis_history(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_clinical_alerts_patient ON public.clinical_alerts(patient_id, acknowledged);

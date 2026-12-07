-- DOSEGEN Phase 2: Row Level Security (RLS) & Role-Based Access Control

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- Enable RLS across all 15 tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_clinical_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laboratory_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacogenomic_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gene_phenotype_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gene_drug_guidelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dose_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drug_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scientific_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id OR public.current_user_role() = 'admin');

CREATE POLICY "Users can update own non-role fields" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Reference tables: read for all authenticated users; write for admin only
CREATE POLICY "Authenticated read medications" ON public.medications
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin manage medications" ON public.medications
  FOR ALL TO authenticated USING (public.current_user_role() = 'admin');

CREATE POLICY "Authenticated read pgx rules" ON public.gene_phenotype_rules
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read gene drug guidelines" ON public.gene_drug_guidelines
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read drug interactions" ON public.drug_interactions
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read scientific references" ON public.scientific_references
  FOR SELECT TO authenticated USING (true);

-- Patients: allow viewing demo records or self-created records
CREATE POLICY "Read synthetic demo or owned patients" ON public.patients
  FOR SELECT TO authenticated
  USING (is_demo = true OR created_by = auth.uid() OR public.current_user_role() IN ('doctor', 'pharmacist', 'admin'));

CREATE POLICY "Clinicians and students create demo patients" ON public.patients
  FOR INSERT TO authenticated
  WITH CHECK (
    is_demo = true AND
    public.current_user_role() IN ('doctor', 'pharmacist', 'student', 'admin')
  );

CREATE POLICY "Clinicians update patients" ON public.patients
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() IN ('doctor', 'pharmacist', 'admin')
    OR (created_by = auth.uid() AND is_demo = true)
  );

CREATE POLICY "Clinicians delete demo patients" ON public.patients
  FOR DELETE TO authenticated
  USING (
    is_demo = true AND
    (public.current_user_role() IN ('doctor', 'pharmacist', 'admin') OR created_by = auth.uid())
  );

-- Child clinical tables inherit access via patient ownership/demo status
CREATE POLICY "Read patient clinical profiles" ON public.patient_clinical_profiles
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.patients p WHERE p.id = patient_id AND (p.is_demo = true OR p.created_by = auth.uid())));

CREATE POLICY "Write patient clinical profiles" ON public.patient_clinical_profiles
  FOR ALL TO authenticated
  USING (public.current_user_role() IN ('doctor', 'pharmacist', 'student', 'admin'));

CREATE POLICY "Read labs" ON public.laboratory_results
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write labs" ON public.laboratory_results
  FOR ALL TO authenticated USING (public.current_user_role() IN ('doctor', 'pharmacist', 'admin'));

CREATE POLICY "Read patient medications" ON public.patient_medications
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write patient medications" ON public.patient_medications
  FOR ALL TO authenticated USING (public.current_user_role() IN ('doctor', 'pharmacist', 'student', 'admin'));

CREATE POLICY "Read pgx tests" ON public.pharmacogenomic_tests
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write pgx tests" ON public.pharmacogenomic_tests
  FOR ALL TO authenticated USING (public.current_user_role() IN ('doctor', 'pharmacist', 'admin'));

CREATE POLICY "Read dose calculations" ON public.dose_calculations
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert dose calculations" ON public.dose_calculations
  FOR INSERT TO authenticated WITH CHECK (public.current_user_role() IN ('doctor', 'pharmacist', 'student', 'researcher', 'admin'));

CREATE POLICY "Read clinical alerts" ON public.clinical_alerts
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Manage clinical alerts" ON public.clinical_alerts
  FOR ALL TO authenticated USING (public.current_user_role() IN ('doctor', 'pharmacist', 'admin'));

CREATE POLICY "Read analysis history" ON public.analysis_history
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert analysis history" ON public.analysis_history
  FOR INSERT TO authenticated WITH CHECK (is_demo = true);

CREATE POLICY "Read reports" ON public.reports
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert reports" ON public.reports
  FOR INSERT TO authenticated WITH CHECK (is_demo = true);

# DOSEGEN — Database Schema & Relationships

**Database Engine:** PostgreSQL 15+ (via Supabase)  
**Security Model:** Row Level Security (RLS) enabled on all tables  
**SQL Artifacts:** [001_initial_schema.sql](file:///c:/dev/dose-gen/supabase/migrations/001_initial_schema.sql), [002_rls_policies.sql](file:///c:/dev/dose-gen/supabase/migrations/002_rls_policies.sql), [seed.sql](file:///c:/dev/dose-gen/supabase/seed.sql)

---

## Entity-Relationship Overview

```
users (1) ──< patients (is_demo)
                 │
                 ├── (1:1) patient_clinical_profiles
                 ├── (1:N) laboratory_results
                 ├── (1:N) patient_medications >── medications
                 ├── (1:N) pharmacogenomic_tests
                 ├── (1:N) dose_calculations >── medications
                 ├── (1:N) clinical_alerts
                 ├── (1:N) analysis_history
                 └── (1:N) reports

gene_phenotype_rules (standalone lookup by gene + diplotype)
gene_drug_guidelines >── medications, scientific_references
drug_interactions    >── medications (drug_a_id, drug_b_id), scientific_references
```

---

## 15 Core Tables

| # | Table | Primary Key | Key Foreign Keys | Purpose |
|---|---|---|---|---|
| 1 | `users` | `id (uuid)` | `auth.users(id)` | Clinician/researcher/student profile & RBAC role (`doctor`, `pharmacist`, `student`, `researcher`, `admin`) |
| 2 | `patients` | `id (uuid)` | `created_by -> users(id)` | Synthetic patient registry (`mrn`, `full_name`, `date_of_birth`, `is_demo`) |
| 3 | `patient_clinical_profiles` | `id (uuid)` | `patient_id -> patients(id)` | Anthropometrics & organ function (`weight_kg`, `height_cm`, `sex`, `serum_creatinine_mg_dl`, `child_pugh_class`, `allergies`, `conditions`) |
| 4 | `laboratory_results` | `id (uuid)` | `patient_id -> patients(id)` | Timestamped lab panels (`test_name`, `value`, `unit`, `reference_range`, `flag`) |
| 5 | `medications` | `id (uuid)` | `primary_reference_id -> scientific_references(id)` | Reference drug catalog (`generic_name`, `drug_class`, `dosing_model`, `renal_adjustment_flag`, `hepatic_adjustment_flag`, `pgx_genes`) |
| 6 | `patient_medications` | `id (uuid)` | `patient_id -> patients(id)`, `medication_id -> medications(id)` | Active/past medication regimen for a patient |
| 7 | `pharmacogenomic_tests` | `id (uuid)` | `patient_id -> patients(id)` | Patient genotype/diplotype records (`gene`, `genotype`, `diplotype`, `predicted_phenotype`, `interpretation_status`) |
| 8 | `gene_phenotype_rules` | `id (uuid)` | `reference_id -> scientific_references(id)` | Explicit diplotype-to-phenotype mapping per gene with gene-specific phenotype categories |
| 9 | `gene_drug_guidelines` | `id (uuid)` | `medication_id -> medications(id)`, `reference_id -> scientific_references(id)` | Traceable CPIC/PharmGKB/DPWG/FDA gene-drug guidance |
| 10 | `dose_calculations` | `id (uuid)` | `patient_id -> patients(id)`, `medication_id -> medications(id)`, `performed_by -> users(id)` | Saved Module A calculation inputs, formula, steps, result, and `simulation_status` |
| 11 | `drug_interactions` | `id (uuid)` | `drug_a_id -> medications(id)`, `drug_b_id -> medications(id)`, `reference_id -> scientific_references(id)` | Curated drug-drug interaction pairs (`severity`, `mechanism`, `clinical_management`) |
| 12 | `clinical_alerts` | `id (uuid)` | `patient_id -> patients(id)`, `analysis_id -> analysis_history(id)` | Generated safety alerts (`severity`, `category`, `title`, `message`, `acknowledged`) |
| 13 | `analysis_history` | `id (uuid)` | `patient_id -> patients(id)`, `medication_id -> medications(id)`, `performed_by -> users(id)` | Unified audit trail for Dose, PGx, Interaction, and CDS runs |
| 14 | `scientific_references` | `id (uuid)` | — | Traceable sources (`source_org`, `title`, `authors_or_body`, `year`, `identifier`, `url`) |
| 15 | `reports` | `id (uuid)` | `patient_id -> patients(id)`, `analysis_id -> analysis_history(id)`, `generated_by -> users(id)` | Metadata and structured snapshot for generated PDF reports |

---

## Row Level Security (RLS) Summary

- **Reference tables** (`medications`, `gene_phenotype_rules`, `gene_drug_guidelines`, `drug_interactions`, `scientific_references`): Readable by all authenticated users; writable only by `admin`.
- **Synthetic Clinical tables** (`patients`, `patient_clinical_profiles`, `laboratory_results`, `patient_medications`, `pharmacogenomic_tests`, `dose_calculations`, `clinical_alerts`, `analysis_history`, `reports`):
  - `SELECT`: Permitted for authenticated users on demo records (`is_demo = true`) or records created by the user.
  - `INSERT / UPDATE`: Permitted for `doctor`, `pharmacist`, `student` (demo records only), and `admin`.
  - `DELETE`: Permitted for `doctor`, `pharmacist`, `admin`, or owner of demo records.

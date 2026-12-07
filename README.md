# DOSEGEN — Dose & Genomic / Individual Profile Engine

**Tagline:** *Personalized Dosing. Precision Healthcare.*  
**Classification:** Interactive Academic Prototype (Clinical Decision Support System Demonstration)

> **CLINICAL SAFETY DISCLAIMER:** DOSEGEN is an academic educational prototype built exclusively for demonstration, coursework, and research simulation. It uses synthetic patient profiles (`SYN-###`) and explicitly labeled simulated/reference formulas. **Do NOT enter real patient Protected Health Information (PHI) and do NOT use any output as real patient-specific prescribing instructions.**

---

## 1. Project Overview

DOSEGEN demonstrates how a modern precision-medicine Clinical Decision Support System (CDSS) integrates:
1. **Individual Patient Clinical Profiles** (anthropometrics, Cockcroft-Gault CrCl, Mosteller BSA, Child-Pugh hepatic staging, labs, medications).
2. **Module A — Personalized Dose Calculator** across 5 explicit assessment categories (Weight-based, BSA-based, Fixed-dose reference, Renal considerations, Hepatic considerations).
3. **Module B — Pharmacogenomic Analysis** across 8 pharmacogenes (`CYP2D6`, `CYP2C19`, `CYP2C9`, `CYP3A5`, `TPMT`, `DPYD`, `SLCO1B1`, `VKORC1`) with gene-specific phenotype categories and traceable CPIC/DPWG/PharmGKB/FDA citations.
4. **Module C — Unified Clinical Decision Support & PDF Reporting**, strictly separating mathematical calculations, genomic interpretations, and clinical safety alerts.

Planning documentation is located in [docs/](file:///c:/dev/dose-gen/docs/implementation_plan.md):
- [implementation_plan.md](file:///c:/dev/dose-gen/docs/implementation_plan.md)
- [project_structure.md](file:///c:/dev/dose-gen/docs/project_structure.md)
- [database_schema.md](file:///c:/dev/dose-gen/docs/database_schema.md)
- [feature_requirements.md](file:///c:/dev/dose-gen/docs/feature_requirements.md)
- [testing_strategy.md](file:///c:/dev/dose-gen/docs/testing_strategy.md)

---

## 2. Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui-style Radix primitives, Lucide React Icons, React Router v6, Zod
- **Visualization:** Recharts
- **PDF Generation:** jsPDF
- **Backend / Database:** Supabase (PostgreSQL + Supabase Auth + Row Level Security) with automatic **Local Demo Mode** fallback
- **Testing:** Vitest, React Testing Library, jsdom

---

## 3. Installation & Local Startup Instructions

### Prerequisites
- Node.js 20+ LTS and npm 10+

### Install Dependencies
```bash
npm install
```

### Start Development Server
```bash
npm run dev
```

### Typecheck & Production Build
```bash
npm run lint
npm run build
```

---

## 4. Environment Variables & Supabase Configuration

Copy `.env.example` to `.env`:
```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

- **Security:** Never place a Supabase `service_role` key in `.env` or frontend source code. Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are used by the browser client.
- **Database Migrations:** Apply the SQL files in order inside your Supabase SQL Editor or CLI:
  1. [001_initial_schema.sql](file:///c:/dev/dose-gen/supabase/migrations/001_initial_schema.sql) — creates all 15 relational tables, foreign keys, and indexes.
  2. [002_rls_policies.sql](file:///c:/dev/dose-gen/supabase/migrations/002_rls_policies.sql) — enables Row Level Security and RBAC policies (`doctor`, `pharmacist`, `student`, `researcher`, `admin`).
  3. [seed.sql](file:///c:/dev/dose-gen/supabase/seed.sql) — loads traceable references and synthetic `is_demo = true` records.

---

## 5. Demo Mode Instructions

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are blank or omitted, DOSEGEN automatically operates in **Local Demo Mode**:
- Pre-seeded with 6 synthetic patients (`SYN-001` through `SYN-006`, including `SYN-006` for `INSUFFICIENT DATA` edge-case testing).
- Persists CRUD edits, medication assignments, PGx updates, analysis history, and generated reports in browser `localStorage`.
- Can be reset anytime in **Settings → Reset Synthetic Demo Dataset**.

---

## 6. Database Structure (15 Tables)

1. `users`
2. `patients` (`is_demo` flag)
3. `patient_clinical_profiles`
4. `laboratory_results`
5. `medications`
6. `patient_medications`
7. `pharmacogenomic_tests`
8. `gene_phenotype_rules`
9. `gene_drug_guidelines`
10. `dose_calculations`
11. `drug_interactions`
12. `clinical_alerts`
13. `analysis_history`
14. `scientific_references`
15. `reports`

---

## 7. Testing Instructions

Run the automated Vitest suite (Dose Calculator, Pharmacogenomics, Unified CDS, and Repository CRUD):
```bash
npm test
```

---

## 8. Known Limitations

- **Academic Simulation Only:** All dosing equations (weight-based, BSA-based, renal bands) are simplified academic demonstrations and omit full population PK/Bayesian TDM models (e.g., vancomycin AUC/MIC or warfarin IWPC multi-covariate regression).
- **Curated Subset:** Covers 14 representative medications, 8 pharmacogenes, and 9 curated drug-drug interaction pairs rather than an exhaustive drug compendium.
- **Local Demo Mode Auth:** In Local Demo Mode (without Supabase configured), RBAC role switching operates as a client-side sandbox rather than server-enforced JWT authentication.

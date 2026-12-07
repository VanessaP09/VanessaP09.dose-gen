# DOSEGEN — Implementation Plan

**Product:** DOSEGEN (Dose & Genomic / Individual Profile Engine)  
**Tagline:** Personalized Dosing. Precision Healthcare.  
**Classification:** Interactive Academic Prototype (Clinical Decision Support System Demonstration)  
**Version:** 1.0.0

---

## 1. Overall System Architecture

DOSEGEN is architected as a modular, safety-first web application separating **presentation**, **deterministic clinical/pharmacogenomic simulation engines**, and **data persistence** behind a repository abstraction (`DataProvider`).

```
+-------------------------------------------------------------------+
|                     DOSEGEN React + TS Client                     |
|  +-----------------+  +--------------------+  +----------------+  |
|  |  UI Pages (13)  |  |  Recharts Visuals  |  | jsPDF Exporter |  |
|  +--------+--------+  +---------+----------+  +-------+--------+  |
|           |                     |                     |           |
|  +--------v---------------------v---------------------v--------+  |
|  |         Domain Services & Pure Simulation Engines           |  |
|  |  - Dose Calculation Engine (Weight, BSA, Fixed, Renal/Hep)  |  |
|  |  - Pharmacogenomic Engine (8 Genes, Distinct Phenotypes)    |  |
|  |  - Drug Interaction & Alert Engine                          |  |
|  |  - Unified CDS Integration Engine                           |  |
|  +------------------------------+------------------------------+  |
|                                 |                                 |
|  +------------------------------v------------------------------+  |
|  |              Data Repository Layer (Dual-Mode)              |  |
|  |   [Supabase Mode: Auth + RLS]  |  [Demo Mode: Local Store]  |  |
|  +-------------------------------------------------------------+  |
+---------------------------------+---------------------------------+
                                  | (HTTPS / PostgREST when configured)
                                  v
+-------------------------------------------------------------------+
|                  Supabase (PostgreSQL 15 + Auth + RLS)            |
|        15 Relational Tables | RBAC Policies | Audit Trail         |
+-------------------------------------------------------------------+
```

### Architectural Principles
1. **Strict Separation of Concerns:** Calculation formulas and pharmacogenomic rule tables live in pure TypeScript modules (`src/engines/`) with zero UI or network dependencies, enabling deterministic unit testing.
2. **Safety-by-Design Labeling:** Every synthetic record carries `isDemo: true`, unvalidated formulas carry `SIMULATION ONLY`, missing parameters trigger `INSUFFICIENT DATA`, and every guideline carries a traceable citation.
3. **Dual-Mode Persistence:** If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured, the repository connects to Supabase; otherwise it operates seamlessly in a clearly labeled Local Demo Mode backed by `localStorage`.

---

## 2. Frontend Architecture

- **Framework:** React 18 + TypeScript + Vite.
- **Routing:** `react-router-dom` with 13 dedicated routes and fallback handling.
- **Styling & Components:** Tailwind CSS with custom clinical palette (`navy` `#0F2744`, `teal` `#0D9488`, `ice` `#EFF6FF`, `slate` `#F8FAFC`), accessible shadcn/ui-style primitives (`Button`, `Card`, `Badge`, `Dialog`, `Tabs`, `Table`, `Input`, `Select`, `Alert`), and `lucide-react` icons.
- **Charts:** `recharts` for pharmacokinetic/dose-parameter visualizations, phenotype distributions, renal clearance curves, and dashboard activity analytics.
- **State Management:** React Context (`AppStateContext`) wrapping the active `DataProvider`, active patient selection, active clinician/student role, and toast notifications.

---

## 3. Backend Architecture

- **Platform:** Supabase (PostgreSQL + GoTrue Auth + PostgREST).
- **Security:**
  - Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are referenced in frontend code (`import.meta.env`); `service_role` keys are never bundled or exposed.
  - Row Level Security (RLS) enabled on all 15 tables.
  - Authenticated users have role-scoped permissions (`doctor`, `pharmacist`, `student`, `researcher`, `admin`).
- **Demo Mode Fallback:** Automatic fallback when Supabase credentials are absent or user toggles Demo Mode, using pre-seeded synthetic profiles and `localStorage` persistence.

---

## 4. Database Schema & Relationships

15 normalized PostgreSQL tables (see [database_schema.md](file:///c:/dev/dose-gen/docs/database_schema.md)):
`users`, `patients`, `patient_clinical_profiles`, `laboratory_results`, `medications`, `patient_medications`, `pharmacogenomic_tests`, `gene_phenotype_rules`, `gene_drug_guidelines`, `dose_calculations`, `drug_interactions`, `clinical_alerts`, `analysis_history`, `scientific_references`, `reports`.

---

## 5. User Authentication & Access Control

- **Supabase Auth:** Email/password sign-in and sign-up with role metadata stored in `public.users`.
- **RBAC Roles:**
  - **Doctor / Clinical Pharmacist:** Full CRUD on synthetic patients, lab records, simulations, CDS analyses, and PDF report generation.
  - **Pharmacy Student:** Read reference data, run interactive simulations, view/create sandbox demo cases.
  - **Healthcare Researcher:** Read/export anonymized synthetic analytics, inspect guideline rules and references.
- **Demo Role Switcher:** Allows academic evaluators in Demo Mode to test RBAC permissions across roles without an external auth server.

---

## 6. Main Application Modules (13 Pages)

1. **Landing Page:** Product vision, academic safety disclaimer, architecture overview, quick entry to Demo Workspace.
2. **Main Dashboard:** KPI cards, recent analyses, alert breakdown chart, quick-launch actions, active patient banner.
3. **Patient Management:** Searchable/filterable patient table, Create/Edit/Delete synthetic patients with Zod validation.
4. **Patient Profile Details:** Demographics, clinical parameters (CrCl, BSA, Child-Pugh), labs, active medications, PGx panel, patient history.
5. **Dose Calculator (Module A):** 5 assessment categories with step-by-step formula transparency and missing-data guards.
6. **Pharmacogenomic Analysis (Module B):** 8-gene interpreter with gene-specific phenotype taxonomies and traceable guidelines.
7. **Drug Database:** Searchable medication catalog with dosing model metadata, PGx biomarkers, renal/hepatic flags, and FDA/CPIC tags.
8. **Drug Interaction Checker:** Pairwise & multi-drug regimen interaction matrix with severity stratification and mechanism details.
9. **Clinical Decision Support (Module C):** Unified 6-section clinical assessment combining Patient Summary, Dose Assessment, PGx Findings, Clinical Considerations, Safety Alerts, and Scientific References.
10. **Analysis History:** Filterable chronological audit log of saved calculations, PGx runs, and CDS evaluations.
11. **Reports:** Structured preview and downloadable PDF report generator via `jsPDF`.
12. **Scientific References:** Searchable catalog of traceable CPIC, PharmGKB, DPWG, FDA, and foundational PK citations.
13. **Settings:** Academic disclaimer settings, Demo/Supabase mode status, RBAC role selector, and local demo data reset.

---

## 7. Dose Calculation Simulation Architecture (Module A)

Supports 5 explicit assessment categories:
1. **Weight-based calculation** (`dose = weight_kg * mg_per_kg`, e.g., Vancomycin reference loading simulation, Enoxaparin reference).
2. **Body surface area-based calculation** (Mosteller BSA `sqrt((height_cm * weight_kg) / 3600)` × `mg_per_m2`, e.g., Fluorouracil / Capecitabine academic reference).
3. **Fixed-dose reference assessment** (Standard adult fixed reference range comparison, e.g., Clopidogrel 75 mg, Omeprazole 20–40 mg, Simvastatin 20–40 mg).
4. **Renal function considerations** (Cockcroft-Gault CrCl estimation + threshold band stratification, e.g., Vancomycin / Allopurinol / Metformin academic band checks).
5. **Hepatic function considerations** (Child-Pugh class A/B/C reference check, e.g., Warfarin / Voriconazole / Simvastatin hepatic flags).

Every calculation outputs: selected medication, patient parameters, formula used, inputs, step-by-step derivation, result + units, traceable reference source, validation status (`SIMULATION ONLY` vs `REFERENCE FORMULA`), and missing-data warnings (`INSUFFICIENT DATA` when required fields are null/invalid).

---

## 8. Pharmacogenomic Interpretation Architecture (Module B)

Supports 8 genes with **gene-specific phenotype categories** (never a single uniform scale):
- **CYP2D6:** Ultrarapid, Normal, Intermediate, Poor Metabolizer (plus Indeterminate).
- **CYP2C19:** Ultrarapid, Rapid, Normal, Intermediate, Poor Metabolizer.
- **CYP2C9:** Normal, Intermediate, Poor Metabolizer.
- **CYP3A5:** Normal Expresser, Intermediate Expresser, Poor/Non-Expresser.
- **TPMT:** Normal, Intermediate, Possible Intermediate, Poor Metabolizer.
- **DPYD:** Normal Metabolizer (AS 2.0), Intermediate Metabolizer (AS 1.0–1.5), Poor Metabolizer (AS 0–0.5).
- **SLCO1B1:** Normal Function, Decreased Function, Poor Function, Increased Function.
- **VKORC1 (`-1639G>A`):** Normal Sensitivity (`G/G`), Moderate Sensitivity (`G/A`), High Sensitivity (`A/A`).

Incomplete, malformed, or unmapped genotypes yield `INSUFFICIENT DATA` / `Indeterminate — Cannot Infer Phenotype`.

---

## 9. Clinical Decision Support Workflow (Module C)

Unified workflow:
`Patient Selection -> Medication Selection -> Module A Dose Assessment + Module B PGx Interpretation + Interaction Check -> Alert Synthesis -> Scientific Reference Attachment -> Save to History -> PDF Report`

Rules:
- Mathematical calculations, PGx interpretations, and clinical considerations are displayed in visually distinct cards.
- PGx findings are **never** silently converted into automated numerical dose changes unless an explicit CPIC/DPWG/FDA guideline rule is encoded, and even then are displayed as **Academic Guideline Consideration (Non-Prescribing)**.

---

## 10. Report Generation Architecture

- Built with `jsPDF` in `src/services/pdfReportService.ts`.
- Generates multi-section clinical academic PDFs containing:
  - Header banner (`DOSEGEN — ACADEMIC PROTOTYPE / SYNTHETIC DEMO REPORT`).
  - Patient summary & clinical parameters (with `SYNTHETIC DEMO RECORD` watermark/badge).
  - Dose assessment breakdown (formula, inputs, steps, simulation status).
  - Pharmacogenomic table (gene, diplotype, phenotype, significance, guideline).
  - Safety alerts & drug interactions.
  - Traceable scientific references & clinical disclaimer footer.

---

## 11. Demo Data Strategy

- 6 realistic yet 100% synthetic patient profiles (e.g., `SYN-001` through `SYN-006`) spanning normal physiology, CKD Stage 3b/4, hepatic impairment (Child-Pugh B), and clinically illustrative PGx variants (`CYP2C19 *2/*2`, `DPYD *1/*2A`, `SLCO1B1 *5/*5`, `VKORC1 A/A + CYP2C9 *1/*3`, `TPMT *1/*3A`, `CYP2D6 *4/*4`).
- 14 curated medications across cardiovascular, oncology, infectious disease, hematology, and neurology/psychiatry.
- Explicit `isDemo: true` flag on all synthetic patient records.

---

## 12. Testing Strategy

- **Unit & Engine Tests (Vitest):** Dose calculator formulas, missing-data guards, PGx mapping across all 8 genes, incomplete-genotype refusal, interaction checker, and CDS integration.
- **Data Layer Tests:** CRUD operations (create, edit, delete, search, medication selection, analysis history storage) in the local repository.
- **UI & E2E Browser Verification:** Navigation across all 13 pages, responsive desktop/tablet/mobile inspection, end-to-end clinical workflow, and PDF download verification.

---

## Development Milestones, Technical Decisions, Risks & Acceptance Criteria

| Milestone | Scope | Acceptance Criteria |
|---|---|---|
| Phase 0: Planning | 5 architecture & spec docs | All 5 markdown docs complete and internally consistent |
| Phase 1: UI/UX | 13 responsive pages, navigation, Recharts | All routes render cleanly across desktop, tablet, mobile |
| Phase 2: Data & Supabase | SQL migrations, RLS, Dual-mode repository | CRUD + history persistence verified; no exposed secrets |
| Phase 3: Clinical Engines | Module A, Module B, Module C integration | Unit tests pass; `INSUFFICIENT DATA` & `SIMULATION ONLY` enforced |
| Phase 4: QA & Docs | Automated tests, browser E2E, `README.md` | Build, tests, and browser walkthrough pass with zero errors |

**Key Risks & Mitigations:**
- *Risk:* Academic prototype mistaken for real prescribing tool → *Mitigation:* Persistent safety header, `SIMULATION ONLY` tags, PDF watermark, non-prescribing phrasing.
- *Risk:* Uniform phenotype assumptions across genes → *Mitigation:* Explicit per-gene phenotype enums and mapping tables.
- *Risk:* Missing Supabase env vars during evaluation → *Mitigation:* Automatic Local Demo Mode with full feature parity.

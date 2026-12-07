# DOSEGEN — Feature Requirements

## 1. Functional Modules (13 Pages)

| ID | Module | Core Functional Requirements |
|---|---|---|
| F-01 | Landing Page | Academic prototype overview, clinical safety notice, 3-engine visual summary, direct launch to Dashboard/Demo |
| F-02 | Main Dashboard | Active synthetic patient summary, KPI cards, Recharts visualizations (analyses by type, PGx phenotype breakdown), recent activity, safety alerts |
| F-03 | Patient Management | Search, filter by organ impairment/risk, Create/Edit/Delete synthetic patients with form validation, clear `DEMO` badges |
| F-04 | Patient Profile Details | Tabbed clinical view: Overview & Anthropometrics, Labs, Active Medications (add/remove), PGx Panel, Patient History |
| F-05 | Dose Calculator (Module A) | Interactive 5-category simulator (Weight, BSA, Fixed, Renal CrCl, Hepatic Child-Pugh); shows formula, inputs, steps, units, source, `SIMULATION ONLY` badge, and `INSUFFICIENT DATA` warnings |
| F-06 | Pharmacogenomic Analysis (Module B) | Interactive 8-gene interpreter (`CYP2D6`, `CYP2C19`, `CYP2C9`, `CYP3A5`, `TPMT`, `DPYD`, `SLCO1B1`, `VKORC1`) with gene-specific phenotypes, incomplete genotype guard, and traceable guidelines |
| F-07 | Drug Database | Searchable/filterable catalog of 14 medications showing dosing category, PGx genes, renal/hepatic flags, and reference citations |
| F-08 | Drug Interaction Checker | Multi-drug selector & patient regimen check returning pairwise severity (`Contraindicated`, `Major`, `Moderate`, `Minor`), mechanism, and reference |
| F-09 | Clinical Decision Support (Module C) | Unified 6-part assessment: 1) Patient Summary, 2) Dose Assessment, 3) PGx Findings, 4) Clinical Considerations, 5) Safety Alerts, 6) Scientific References; saves to Analysis History |
| F-10 | Analysis History | Searchable/filterable log of Dose, PGx, DDI, and CDS evaluations with detail inspection modal |
| F-11 | Reports | Select patient & saved analysis, preview structured report, export multi-page PDF via `jsPDF` |
| F-12 | Scientific References | Filterable repository of CPIC, PharmGKB, DPWG, FDA, and PK formula references with external identifiers |
| F-13 | Settings | Data source status (Demo Mode vs Supabase), RBAC role switcher, safety mode indicators, reset synthetic demo database |

---

## 2. Clinical Safety Requirements (Non-Negotiable)

1. **No Real Prescribing Instructions:** All outputs are labeled as academic simulations or guideline references—never clinical orders.
2. **Synthetic Data Segregation:** Every patient record is flagged `isDemo: true` and uses `SYN-###` identifiers.
3. **Strict Module Distinction:** Mathematical dose calculations, pharmacogenomic phenotype interpretations, and clinical decision considerations are separated visually and structurally.
4. **No Silent Extrapolation:**
   - Missing height/weight/SCr/Child-Pugh → display `INSUFFICIENT DATA` and block invalid math.
   - Incomplete/unmapped genetic allele → display `INSUFFICIENT DATA / Indeterminate` and never guess a phenotype.
   - Unvalidated dosing equations → display `SIMULATION ONLY`.
   - PGx results → never auto-adjust a dose numerically unless an explicit guideline rule is implemented and cited.
5. **Traceable Citations:** Every drug, formula, interaction, and PGx rule links to an entry in `scientific_references`.

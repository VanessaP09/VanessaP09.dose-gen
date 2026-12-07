# DOSEGEN — Testing Strategy

## 1. Test Pyramid & Scope

1. **Unit Tests — Calculation & PGx Engines (`Vitest`)**
   - Verify all 5 Module A assessment categories (Weight-based, BSA Mosteller, Fixed-dose reference, Cockcroft-Gault Renal, Child-Pugh Hepatic).
   - Verify medication-specific formula selection (different drugs do not share a single generic formula).
   - Verify `INSUFFICIENT DATA` warnings when weight, height, age, sex, or SCr is missing/invalid.
   - Verify `SIMULATION ONLY` labeling on unvalidated/demonstration algorithms.
   - Verify all 8 Module B genes (`CYP2D6`, `CYP2C19`, `CYP2C9`, `CYP3A5`, `TPMT`, `DPYD`, `SLCO1B1`, `VKORC1`) produce gene-appropriate phenotype categories.
   - Verify incomplete or unknown genotypes return `INSUFFICIENT DATA` / `Indeterminate` without inference.
   - Verify Module C integration never silently converts PGx findings into unvalidated numeric doses.

2. **Integration Tests — Repository & CRUD (`Vitest`)**
   - Test synthetic patient creation, editing, deletion, and search.
   - Test medication selection and patient medication assignment.
   - Test saving and retrieving `analysis_history` records.

3. **Clinical Safety Audit**
   - Verify `isDemo` labels on all synthetic patients.
   - Verify traceable citations on all formulas, PGx guidelines, and drug interactions.
   - Verify no API keys or service-role credentials appear in client bundles.

4. **End-to-End Browser Verification**
   - Start local Vite server and inspect all 13 pages in a real headless/webview browser.
   - Execute full workflow:
     `Patient Registration -> Medication Selection -> Dose Calculation -> Pharmacogenomic Analysis -> Clinical Decision Support -> Report Generation (PDF)`.
   - Inspect desktop (1440px), tablet (768px), and mobile (390px) responsive layouts.

---

## 2. Synthetic Test Cases

| Case ID | Input Scenario | Expected Output |
|---|---|---|
| TC-DOSE-01 | Vancomycin (15 mg/kg), 70 kg adult, SCr 1.0 mg/dL, Age 45, Male | Weight-based = 1050 mg (`SIMULATION ONLY`), CrCl = 92.4 mL/min (Normal band) |
| TC-DOSE-02 | Fluorouracil (400 mg/m²), Height 175 cm, Weight 70 kg | Mosteller BSA = 1.84 m², BSA dose = 738 mg (`SIMULATION ONLY`) |
| TC-DOSE-03 | Vancomycin with missing weight (`null`) | Status = `INSUFFICIENT DATA`, calculation blocked with missing-weight warning |
| TC-DOSE-04 | Warfarin with Child-Pugh Class B | Hepatic caution flag triggered; fixed/reference range displayed with hepatic limitation |
| TC-PGX-01 | `CYP2C19` `*2/*2` + Clopidogrel | `Poor Metabolizer` (CPIC), Major alert: reduced active metabolite formation |
| TC-PGX-02 | `DPYD` `*1/*2A` + Fluorouracil | `Intermediate Metabolizer (AS 1.0)` (CPIC), Major toxicity alert |
| TC-PGX-03 | `SLCO1B1` `*5/*5` + Simvastatin | `Poor Function` (CPIC), High myopathy risk alert |
| TC-PGX-04 | `VKORC1` `A/A` + `CYP2C9` `*1/*3` + Warfarin | `High Sensitivity` (VKORC1) + `Intermediate Metabolizer` (CYP2C9) |
| TC-PGX-05 | `CYP2D6` `*1/?` (incomplete genotype) | `INSUFFICIENT DATA` / `Indeterminate` — phenotype not inferred |
| TC-CDS-01 | Unified CDS run on `SYN-002` + Clopidogrel | All 6 sections populated; PGx alert separated from mathematical dose card |

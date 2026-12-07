**Prompt 1**

/plan

You are a Senior Software Architect, Healthcare Technology Developer, UI/UX Designer, and Clinical Decision Support System Specialist.

I want to build a web application called:

DOSEGEN  
Dose & Genomic / Individual Profile Engine

PRODUCT VISION:  
DOSEGEN is an interactive academic prototype of a Clinical Decision Support System (CDSS) designed for doctors and pharmacists.

Its main purpose is to demonstrate personalized medication assessment by integrating:

1. Individual patient clinical profiles.  
2. Personalized dose calculation simulations.  
3. Pharmacogenomic data interpretation.  
4. Clinical decision support visualization.

TARGET USERS:

* Doctors.  
* Clinical pharmacists.  
* Pharmacy students.  
* Healthcare researchers.

PROJECT TYPE:  
Interactive academic prototype, not a production clinical system.

YOUR TASK:

Before writing application code, analyze the complete project requirements and prepare a detailed implementation plan.

Define:

1. Overall system architecture.  
2. Frontend architecture.  
3. Backend architecture.  
4. Database schema and relationships.  
5. User authentication and access control.  
6. Main application modules.  
7. Dose calculation simulation architecture.  
8. Pharmacogenomic interpretation architecture.  
9. Clinical decision support workflow.  
10. Report generation architecture.  
11. Demo data strategy.  
12. Testing strategy.

PREFERRED TECHNOLOGY STACK:

Frontend:

* React.  
* TypeScript.  
* Tailwind CSS.  
* shadcn/ui.  
* Lucide Icons.

Backend:

* Supabase.  
* PostgreSQL.  
* Supabase Authentication.

Data visualization:

* Recharts.

Report generation:

* jsPDF or an appropriate PDF library.

DESIGN DIRECTION:

Create a premium healthcare technology interface using:

* Navy blue.  
* Teal.  
* White.  
* Light blue.  
* Clean typography.  
* Modern dashboard components.  
* Responsive layouts.

CORE MODULES:

* Dashboard.  
* Patient Management.  
* Dose Calculator.  
* Pharmacogenomic Analysis.  
* Drug Database.  
* Drug Interaction Checker.  
* Clinical Decision Support.  
* Analysis History.  
* Reports.  
* Scientific References.  
* Settings.

IMPORTANT CLINICAL SAFETY REQUIREMENTS:

This is an academic demonstration prototype.

Do not generate real patient-specific prescribing instructions or unvalidated clinical dosing recommendations.

Use synthetic patient data and clearly labeled simulated algorithms.

All clinical reference information must have traceable sources.

Clearly distinguish mathematical calculations, pharmacogenomic interpretations, and clinical decisions.

If clinical information is missing or an algorithm is not validated, display an appropriate limitation instead of inventing a result.

EXPECTED PLANNING ARTIFACTS:

Create:

* implementation\_plan.md  
* project\_structure.md  
* database\_schema.md  
* feature\_requirements.md  
* testing\_strategy.md

Do not begin full implementation yet.

First present the proposed architecture, development milestones, technical decisions, risks, and acceptance criteria.

Wait for my approval before starting implementation.

![][image1]

**Prompt 2**

Implement Phase 1: DOSEGEN Frontend and UI/UX.

Use the approved implementation plan and project architecture.

Build a complete, professional, responsive healthcare technology interface.

BRAND:  
DOSEGEN  
Dose & Genomic / Individual Profile Engine

TAGLINE:  
Personalized Dosing. Precision Healthcare.

DESIGN STYLE:

* Premium clinical SaaS dashboard.  
* Modern precision medicine interface.  
* Navy blue and teal color palette.  
* White and light gray backgrounds.  
* Clean typography.  
* Consistent spacing.  
* Professional medical icons.  
* Responsive desktop and mobile layouts.

BUILD THESE PAGES:

1. Landing Page.  
2. Main Dashboard.  
3. Patient Management.  
4. Patient Profile Details.  
5. Dose Calculator.  
6. Pharmacogenomic Analysis.  
7. Drug Database.  
8. Drug Interaction Checker.  
9. Clinical Decision Support.  
10. Analysis History.  
11. Reports.  
12. Scientific References.  
13. Settings.

FRONTEND REQUIREMENTS:

* Functional sidebar navigation.  
* Top navigation bar.  
* Search components.  
* Interactive tables.  
* Forms with validation.  
* Modal dialogs.  
* Tabs.  
* Dashboard cards.  
* Charts.  
* Clinical alert components.  
* Loading and empty states.  
* Responsive layouts.

Use synthetic demo data.

Do not use real patient information.

At this stage, prioritize frontend quality and navigation consistency.

Create reusable components and maintain clean code architecture.

Ensure that every navigation item opens the correct page.

Run the application and inspect the interface in the browser.

Fix visual errors, broken navigation, and responsive layout issues.

Provide a walkthrough of the completed frontend.

**Prompt 3**

Implement Phase 2: DOSEGEN Backend and Database Integration.

Follow the approved database architecture.

Integrate Supabase with the existing React and TypeScript frontend.

DATABASE MODULES:

1. Users.  
2. Patients.  
3. Patient Clinical Profiles.  
4. Laboratory Results.  
5. Medications.  
6. Patient Medications.  
7. Pharmacogenomic Tests.  
8. Gene-Phenotype Rules.  
9. Gene-Drug Guidelines.  
10. Dose Calculations.  
11. Drug Interactions.  
12. Clinical Alerts.  
13. Analysis History.  
14. Scientific References.  
15. Reports.

REQUIREMENTS:

* Create appropriate PostgreSQL tables.  
* Define primary and foreign keys.  
* Implement appropriate database relationships.  
* Configure Supabase Authentication.  
* Implement role-based access control.  
* Configure Row Level Security.  
* Validate user inputs.  
* Handle database errors.  
* Implement loading and success states.  
* Connect frontend forms to database operations.

DEMO MODE:

Provide synthetic patient profiles and sample medication records.

Do not require real patient information.

Ensure demo records are clearly distinguished from clinical data.

If Supabase credentials are unavailable, keep the application functional using a clearly labeled local demo data layer.

Do not expose API keys or service-role credentials in frontend code.

TEST:

* Patient creation.  
* Patient editing.  
* Patient deletion.  
* Patient search.  
* Medication selection.  
* Database retrieval.  
* Analysis history storage.

Provide a summary of database implementation and test results.

**Prompt 4**

Implement Phase 3: DOSEGEN Clinical Calculation and Pharmacogenomic Simulation Engine.

Develop two independent but integrable modules.

MODULE A: PERSONALIZED DOSE CALCULATOR

Build an interactive dose calculation simulation engine.

Supported assessment categories:

1. Weight-based calculation.  
2. Body surface area-based calculation.  
3. Fixed-dose reference assessment.  
4. Renal function considerations.  
5. Hepatic function considerations.

For every calculation, display:

* Selected medication.  
* Patient parameters.  
* Formula used.  
* Calculation inputs.  
* Calculation process.  
* Result and units.  
* Reference source.  
* Missing data warnings.

Do not apply the same calculation formula to every medication.

Do not invent drug-specific dosing instructions.

Use only explicitly defined synthetic demonstration formulas and datasets.

Any unvalidated algorithm must be labeled SIMULATION ONLY.

MODULE B: PHARMACOGENOMIC ANALYSIS

Build an interactive pharmacogenomic interpretation module.

Support these example genes:

* CYP2D6.  
* CYP2C19.  
* CYP2C9.  
* CYP3A5.  
* TPMT.  
* DPYD.  
* SLCO1B1.  
* VKORC1.

Display:

* Gene.  
* Genotype.  
* Diplotype.  
* Predicted phenotype.  
* Related medication.  
* Clinical significance.  
* Guideline reference.  
* Interpretation status.

Do not infer phenotypes from incomplete genetic information.

Use explicitly defined synthetic genotype-to-phenotype mapping rules.

Do not assume every gene uses the same phenotype categories.

GUIDELINE REFERENCES:

Use traceable information from CPIC, PharmGKB, DPWG, and FDA drug labeling where applicable.

Do not fabricate citations, gene-drug relationships, or clinical recommendations.

MODULE C: INTEGRATION

Allow both modules to share the same patient profile.

Create a unified analysis interface that displays:

1. Patient Summary.  
2. Dose Assessment.  
3. Pharmacogenomic Findings.  
4. Clinical Considerations.  
5. Safety Alerts.  
6. Scientific References.

Do not automatically convert a pharmacogenomic interpretation into a dose recommendation unless a validated guideline-based rule is explicitly implemented.

If information is unavailable, display INSUFFICIENT DATA.

Test each module independently before integrating them.

Provide test cases using synthetic data and document the expected results.

**Prompt 5**

Implement Phase 4: DOSEGEN Final Integration, Quality Assurance, and Testing.

Review the entire DOSEGEN application.

Verify all modules:

1. Landing Page.  
2. Dashboard.  
3. Patient Management.  
4. Dose Calculator.  
5. Pharmacogenomic Analysis.  
6. Drug Database.  
7. Drug Interaction Checker.  
8. Clinical Decision Support.  
9. Analysis History.  
10. Reports.  
11. Scientific References.  
12. Settings.

FUNCTIONAL TESTING:

* Test every navigation item.  
* Test all forms.  
* Test input validation.  
* Test patient management operations.  
* Test demo dose calculations.  
* Test pharmacogenomic simulations.  
* Test clinical alert handling.  
* Test database operations.  
* Test analysis history.  
* Test PDF generation.

UI TESTING:

* Desktop responsiveness.  
* Tablet responsiveness.  
* Mobile responsiveness.  
* Consistent typography.  
* Consistent spacing.  
* Correct component alignment.  
* No broken layouts.  
* No inaccessible navigation.

CLINICAL SAFETY TESTING:

* Verify that demo data is labeled correctly.  
* Verify that simulated calculations are not presented as validated clinical recommendations.  
* Verify that missing information is displayed appropriately.  
* Verify that scientific references are traceable.  
* Verify that no unsupported clinical recommendations are generated.

BROWSER TESTING:

Run the application in the browser.

Navigate through all major modules.

Test the complete workflow:

Patient Registration → Medication Selection → Dose Calculation → Pharmacogenomic Analysis → Clinical Decision Support → Report Generation.

Fix all reproducible errors.

DOCUMENTATION:

Create a complete README.md containing:

* Project overview.  
* Technology stack.  
* Installation instructions.  
* Environment variables.  
* Supabase configuration.  
* Demo mode instructions.  
* Application startup instructions.  
* Database structure.  
* Testing instructions.  
* Known limitations.

Finally, provide:

1. Summary of completed features.  
2. List of created and modified files.  
3. Test results.  
4. Known limitations.  
5. Instructions to run the application locally.

Do not claim that a feature is functional unless it has been tested.

[image1]: <data:image/png;base64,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>
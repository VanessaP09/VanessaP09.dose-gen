# DOSEGEN — Project Structure

```
c:\dev\dose-gen\
├── AGENTS.md                         # Master specification prompt
├── README.md                         # Setup, architecture, demo mode, testing guide
├── package.json                      # Dependencies and npm scripts
├── tsconfig.json                     # TypeScript strict configuration
├── vite.config.ts                    # Vite + Vitest configuration
├── tailwind.config.js                # Tailwind theme (Navy, Teal, Ice palette)
├── postcss.config.js                 # PostCSS configuration
├── index.html                        # App entry HTML
├── .env.example                      # Optional Supabase environment variables
│
├── docs/                             # Phase 0 planning artifacts
│   ├── implementation_plan.md
│   ├── project_structure.md
│   ├── database_schema.md
│   ├── feature_requirements.md
│   └── testing_strategy.md
│
├── supabase/                         # Phase 2 database artifacts
│   ├── migrations/
│   │   ├── 001_initial_schema.sql    # 15 PostgreSQL tables, FKs, indexes
│   │   └── 002_rls_policies.sql      # Row Level Security & RBAC helper functions
│   └── seed.sql                      # Synthetic academic seed dataset
│
└── src/
    ├── main.tsx                      # React entrypoint
    ├── App.tsx                       # Router & provider setup (13 routes)
    ├── index.css                     # Tailwind directives & clinical design tokens
    │
    ├── types/
    │   └── clinical.ts               # Domain interfaces (Patients, Labs, Meds, PGx, CDS, Reports)
    │
    ├── data/
    │   ├── demoPatients.ts           # 6 synthetic patient profiles + labs + PGx panels
    │   ├── medications.ts            # 14 reference medications with model metadata
    │   ├── pgxRules.ts               # Explicit gene-phenotype & gene-drug guideline tables
    │   ├── interactions.ts           # Curated drug-drug interaction rules
    │   └── references.ts             # Traceable CPIC, PharmGKB, DPWG, FDA, PK citations
    │
    ├── engines/
    │   ├── doseCalculator.ts         # Module A: 5 calculation categories + missing data guards
    │   ├── pharmacogenomics.ts       # Module B: 8-gene phenotype interpreter
    │   ├── interactionEngine.ts      # Pairwise & regimen DDI evaluator
    │   └── cdsEngine.ts              # Module C: Unified 6-section CDS synthesizer
    │
    ├── services/
    │   ├── supabaseClient.ts         # Optional Supabase client (env-guarded)
    │   ├── dataRepository.ts         # Unified interface + LocalDemoRepository + SupabaseRepository
    │   └── pdfReportService.ts       # jsPDF academic clinical report generator
    │
    ├── context/
    │   └── AppContext.tsx            # Global app state, active patient, role, CRUD actions
    │
    ├── components/
    │   ├── ui/                       # Reusable shadcn/ui-inspired primitives
    │   │   ├── alert.tsx
    │   │   ├── badge.tsx
    │   │   ├── button.tsx
    │   │   ├── card.tsx
    │   │   ├── dialog.tsx
    │   │   ├── input.tsx
    │   │   ├── select.tsx
    │   │   ├── table.tsx
    │   │   └── tabs.tsx
    │   ├── layout/
    │   │   ├── AppShell.tsx          # Responsive sidebar + top bar + academic safety ribbon
    │   │   ├── Sidebar.tsx
    │   │   └── TopBar.tsx
    │   └── clinical/
    │       ├── SafetyDisclaimerBanner.tsx
    │       ├── PatientFormModal.tsx
    │       └── StatusBadge.tsx
    │
    ├── pages/                        # All 13 application pages
    │   ├── LandingPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── PatientsPage.tsx
    │   ├── PatientDetailPage.tsx
    │   ├── DoseCalculatorPage.tsx
    │   ├── PharmacogenomicsPage.tsx
    │   ├── DrugDatabasePage.tsx
    │   ├── InteractionsPage.tsx
    │   ├── ClinicalDecisionSupportPage.tsx
    │   ├── AnalysisHistoryPage.tsx
    │   ├── ReportsPage.tsx
    │   ├── ReferencesPage.tsx
    │   └── SettingsPage.tsx
    │
    └── __tests__/                    # Automated unit & integration tests
        ├── doseCalculator.test.ts
        ├── pharmacogenomics.test.ts
        ├── cdsIntegration.test.ts
        └── dataRepository.test.ts
```

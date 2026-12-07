import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Dna,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function LandingPage() {
  const pillars = [
    {
      title: 'Individual Clinical Profiles',
      desc: 'Synthetic patient demographics, Mosteller BSA, Cockcroft-Gault renal clearance, Child-Pugh hepatic staging, and medication regimens.',
      icon: Users,
      to: '/patients',
      badge: 'SYNTHETIC DEMO',
    },
    {
      title: 'Module A: Dose Calculator',
      desc: 'Five explicit assessment modes (Weight, BSA, Fixed, Renal, Hepatic) with step-by-step derivation and missing-data safeguards.',
      icon: Calculator,
      to: '/dose-calculator',
      badge: 'SIMULATION ONLY',
    },
    {
      title: 'Module B: Pharmacogenomics',
      desc: '8 supported pharmacogenes (CYP2D6, CYP2C19, CYP2C9, CYP3A5, TPMT, DPYD, SLCO1B1, VKORC1) with gene-specific phenotype categories.',
      icon: Dna,
      to: '/pharmacogenomics',
      badge: 'CPIC / DPWG / FDA',
    },
    {
      title: 'Module C: Unified CDS & PDF',
      desc: 'Integrates mathematical output, PGx interpretation, DDI alerts, and traceable references into exportable academic PDF reports.',
      icon: ShieldCheck,
      to: '/cds',
      badge: 'NON-PRESCRIBING',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-teal-900 p-6 text-white shadow-lg md:p-10">
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-teal-400/40 bg-teal-500/20 text-teal-100">
              DOSEGEN v1.0 Academic Prototype
            </Badge>
            <Badge className="border-amber-300/40 bg-amber-400/20 text-amber-100">
              Synthetic Data &amp; Simulations
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            DOSEGEN — Dose &amp; Genomic / Individual Profile Engine
          </h1>
          <p className="text-base font-medium text-teal-200">
            Personalized Dosing. Precision Healthcare.
          </p>
          <p className="text-sm leading-relaxed text-slate-200">
            An interactive Clinical Decision Support System (CDSS) academic demonstration built for
            doctors, clinical pharmacists, pharmacy students, and healthcare researchers to explore
            how individual clinical parameters, pharmacogenomic diplotypes, and drug-drug
            interactions converge safely.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/dashboard">
              <Button variant="teal" size="lg">
                Launch Clinical Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/cds">
              <Button
                variant="outline"
                size="lg"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                Open Unified CDS Engine
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Alert variant="warning" title="Academic Demonstration Boundary & Clinical Safety Notice">
        DOSEGEN is an educational prototype—not a cleared medical device or production EHR. All
        patients are synthetic (<code>SYN-###</code>), unvalidated formulas are explicitly marked{' '}
        <strong>SIMULATION ONLY</strong>, incomplete inputs trigger <strong>INSUFFICIENT DATA</strong>,
        and pharmacogenomic findings are strictly separated from raw dose math.
      </Alert>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-teal-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.badge}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-slate-600">{item.desc}</p>
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Open Module <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Complete End-to-End Academic Workflow</CardTitle>
          <CardDescription>
            Follow the 6-stage precision medicine demonstration pipeline across DOSEGEN modules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { step: '1. Register', label: 'Synthetic Patient', to: '/patients', icon: Users },
              { step: '2. Select', label: 'Drug Regimen', to: '/drugs', icon: ShieldAlert },
              { step: '3. Calculate', label: 'Dose Simulation', to: '/dose-calculator', icon: Calculator },
              { step: '4. Interpret', label: '8-Gene PGx Panel', to: '/pharmacogenomics', icon: Dna },
              { step: '5. Synthesize', label: 'Unified CDS', to: '/cds', icon: ShieldCheck },
              { step: '6. Export', label: 'PDF & Citations', to: '/reports', icon: FileText },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.step}
                  to={s.to}
                  className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-teal-300 hover:bg-blue-50/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-700">{s.step}</span>
                    <Icon className="h-4 w-4 text-navy-700" />
                  </div>
                  <div className="text-sm font-semibold text-navy-900">{s.label}</div>
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <BookOpen className="h-4 w-4 text-teal-600" />
            <span>
              All clinical guidance traces to CPIC, PharmGKB, DPWG, FDA labeling, and peer-reviewed
              PK literature in the{' '}
              <Link to="/references" className="font-semibold text-teal-700 underline">
                Scientific References
              </Link>{' '}
              catalog.
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

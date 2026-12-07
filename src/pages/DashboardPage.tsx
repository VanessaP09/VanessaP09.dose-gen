import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calculator,
  Database,
  Dna,
  FileText,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useApp } from '@/context/AppContext';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import { runUnifiedCDSAnalysis } from '@/engines/cdsEngine';
import { interpretPatientPGxPanel } from '@/engines/pharmacogenomics';

const PIE_COLORS = ['#0D9488', '#1D3557', '#F59E0B', '#E11D48', '#64748B'];

export function DashboardPage() {
  const { patients, activePatient, history, reports, loading } = useApp();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        Loading DOSEGEN clinical workspace...
      </div>
    );
  }

  const totalPGxAssays = patients.reduce((acc, p) => acc + p.pgxTests.length, 0);

  // Compute phenotype status distribution across synthetic patients
  const statusCounts: Record<string, number> = {
    Actionable: 0,
    Standard: 0,
    'Insufficient Data': 0,
  };
  for (const p of patients) {
    for (const res of interpretPatientPGxPanel(p.pgxTests)) {
      if (res.interpretationStatus === 'INSUFFICIENT DATA') {
        statusCounts['Insufficient Data'] += 1;
      } else if (res.severity === 'critical' || res.severity === 'warning') {
        statusCounts.Actionable += 1;
      } else {
        statusCounts.Standard += 1;
      }
    }
  }

  const pgxChartData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Compute organ function breakdown across synthetic cohort
  const renalBands = [
    { band: 'Normal (>=60)', count: 0 },
    { band: 'Moderate (30-59)', count: 0 },
    { band: 'Severe (<30)', count: 0 },
    { band: 'Missing SCr/Wt', count: 0 },
  ];
  for (const p of patients) {
    const egfr = p.clinicalProfile.egfrMlMin;
    if (egfr == null) renalBands[3].count += 1;
    else if (egfr >= 60) renalBands[0].count += 1;
    else if (egfr >= 30) renalBands[1].count += 1;
    else renalBands[2].count += 1;
  }

  const activePreviewMed =
    MEDICATIONS_CATALOG.find(
      (m) => m.id === activePatient?.medications[0]?.medicationId
    ) ?? MEDICATIONS_CATALOG[0];

  const activePreviewCDS =
    activePatient ? runUnifiedCDSAnalysis(activePatient, activePreviewMed) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Clinical Decision Support Dashboard</h1>
          <p className="text-sm text-slate-500">
            Academic precision dosing overview across synthetic patient profiles and pharmacogenomic rules.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dose-calculator">
            <Button variant="outline">
              <Calculator className="h-4 w-4" /> Dose Calculator
            </Button>
          </Link>
          <Link to="/cds">
            <Button variant="teal">
              <ShieldCheck className="h-4 w-4" /> Run Unified CDS
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-slate-500">Synthetic Patients</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">{patients.length}</p>
              <Badge variant="demo" className="mt-2 text-[10px]">
                100% Synthetic
              </Badge>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-navy-800">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-slate-500">PGx Assays Loaded</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">{totalPGxAssays}</p>
              <Badge variant="teal" className="mt-2 text-[10px]">
                8 Supported Genes
              </Badge>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Dna className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-slate-500">Reference Medications</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">
                {MEDICATIONS_CATALOG.length}
              </p>
              <Badge variant="info" className="mt-2 text-[10px]">
                5 Dosing Categories
              </Badge>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Database className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-slate-500">Saved Analyses &amp; Reports</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-navy-900">
                {history.length} / {reports.length}
              </p>
              <Badge variant="neutral" className="mt-2 text-[10px]">
                Audit Trail Active
              </Badge>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <FileText className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Patient Spotlight */}
      {activePatient && activePreviewCDS && (
        <Card className="border-teal-200 bg-gradient-to-r from-white to-blue-50/40">
          <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Active Profile Spotlight: {activePatient.fullName}</CardTitle>
                <Badge variant="demo">{activePatient.mrn}</Badge>
                <Badge variant="neutral">Child-Pugh: {activePatient.clinicalProfile.childPughClass}</Badge>
              </div>
              <CardDescription className="mt-1">
                Weight: {activePatient.clinicalProfile.weightKg ?? 'Missing'} kg | Height:{' '}
                {activePatient.clinicalProfile.heightCm ?? 'Missing'} cm | Est. CrCl:{' '}
                {activePreviewCDS.patientSummary.crclMlMin ?? 'INSUFFICIENT DATA'} mL/min
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Link to={`/patients/${activePatient.id}`}>
                <Button size="sm" variant="outline">
                  View Profile
                </Button>
              </Link>
              <Link to="/cds">
                <Button size="sm" variant="teal">
                  Inspect CDS ({activePreviewMed.genericName}) <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {activePreviewCDS.safetyAlerts.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {activePreviewCDS.safetyAlerts.slice(0, 4).map((alert) => (
                  <Alert
                    key={alert.id}
                    variant={
                      alert.severity === 'critical'
                        ? 'critical'
                        : alert.severity === 'warning'
                        ? 'warning'
                        : 'info'
                    }
                    title={alert.title}
                  >
                    {alert.message}
                  </Alert>
                ))}
              </div>
            ) : (
              <Alert variant="teal" title="No Critical Alerts on Primary Medication">
                Baseline preview for {activePreviewMed.genericName} shows no critical PGx or DDI flags.
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-teal-600" />
              Cohort Renal Clearance Stratification
            </CardTitle>
            <CardDescription>
              Distribution of synthetic patient eGFR/CrCl bands &amp; missing renal labs
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={renalBands} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="band" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0F2744" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-teal-600" />
              Pharmacogenomic Panel Findings Breakdown
            </CardTitle>
            <CardDescription>
              Actionable variants vs standard phenotypes vs incomplete calls
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pgxChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pgxChartData.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Analysis History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Analysis Audit Log</CardTitle>
            <CardDescription>Latest academic simulations saved in this workspace</CardDescription>
          </div>
          <Link to="/history">
            <Button size="sm" variant="ghost">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No analyses recorded yet. Run a Dose Calculation or Unified CDS assessment.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {history.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <div className="font-semibold text-navy-900">{item.summaryTitle}</div>
                    <div className="text-xs text-slate-500">
                      {item.patientName} ({item.patientMrn}) • Role: {item.performedByRole} •{' '}
                      {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{item.analysisType}</Badge>
                    <Badge variant="neutral">{item.statusLabel}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Alert variant="info" title="Safety Reminder">
        <span className="inline-flex items-center gap-1">
          <AlertTriangle className="h-3.5 w-3.5" />
          All dashboard metrics reflect synthetic academic demonstration cases only.
        </span>
      </Alert>
    </div>
  );
}

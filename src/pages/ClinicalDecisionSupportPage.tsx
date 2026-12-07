import { useMemo, useState } from 'react';
import { BookOpen, Calculator, Dna, Download, Save, ShieldAlert, ShieldCheck, User } from 'lucide-react';
import { SeverityBadge, SimulationBadge } from '@/components/clinical/StatusBadge';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import { runUnifiedCDSAnalysis } from '@/engines/cdsEngine';
import { generateCDSPdfReport } from '@/services/pdfReportService';

export function ClinicalDecisionSupportPage() {
  const {
    patients,
    activePatient,
    setActivePatientId,
    recordAnalysis,
    saveReportRecord,
    notify,
  } = useApp();

  const [selectedMedId, setSelectedMedId] = useState<string>(
    activePatient?.medications[0]?.medicationId ?? MEDICATIONS_CATALOG[0].id
  );

  const selectedMed = useMemo(
    () => MEDICATIONS_CATALOG.find((m) => m.id === selectedMedId) ?? MEDICATIONS_CATALOG[0],
    [selectedMedId]
  );

  const cds = useMemo(() => {
    if (!activePatient) return null;
    return runUnifiedCDSAnalysis(activePatient, selectedMed);
  }, [activePatient, selectedMed]);

  if (!activePatient || !cds) {
    return (
      <Alert variant="warning" title="No Synthetic Patient Selected">
        Register or select a synthetic patient in Patient Management first.
      </Alert>
    );
  }

  const handleSaveCDS = async () => {
    const savedHistory = await recordAnalysis({
      patientId: activePatient.id,
      patientName: activePatient.fullName,
      patientMrn: activePatient.mrn,
      medicationId: selectedMed.id,
      medicationName: selectedMed.genericName,
      analysisType: 'UNIFIED_CDS',
      summaryTitle: `Unified CDS: ${selectedMed.genericName} for ${activePatient.mrn}`,
      statusLabel:
        cds.safetyAlerts.some((a) => a.severity === 'critical')
          ? 'CRITICAL ALERT'
          : cds.doseAssessment.status === 'INSUFFICIENT DATA'
          ? 'INSUFFICIENT DATA'
          : 'REVIEW COMPLETE',
      payload: cds,
    });

    await saveReportRecord({
      patientId: activePatient.id,
      patientName: activePatient.fullName,
      patientMrn: activePatient.mrn,
      analysisId: savedHistory.id,
      title: `CDS Academic Report — ${activePatient.mrn} (${selectedMed.genericName})`,
      reportType: 'UNIFIED_CDS_PDF',
      cdsSnapshot: cds,
    });
  };

  const handleExportPdf = () => {
    const doc = generateCDSPdfReport(cds);
    doc.save(`DOSEGEN_${activePatient.mrn}_${selectedMed.code}.pdf`);
    notify('Downloaded academic PDF report.', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-navy-900">
              Module C: Unified Clinical Decision Support
            </h1>
            <Badge variant="demo">SYNTHETIC INTEGRATED VIEW</Badge>
          </div>
          <p className="text-sm text-slate-500">
            Integrates Module A Dose Simulation + Module B PGx + DDI Screening without conflating math and clinical judgment.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExportPdf}>
            <Download className="h-4 w-4" /> Export PDF
          </Button>
          <Button variant="teal" onClick={handleSaveCDS}>
            <Save className="h-4 w-4" /> Save Analysis &amp; Report
          </Button>
        </div>
      </div>

      {/* Selector Bar */}
      <Card className="bg-blue-50/50">
        <CardContent className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              1. Synthetic Patient Profile
            </label>
            <Select
              value={activePatient.id}
              onChange={(e) => setActivePatientId(e.target.value)}
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.mrn} — {p.fullName}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              2. Target Medication Under Assessment
            </label>
            <Select value={selectedMedId} onChange={(e) => setSelectedMedId(e.target.value)}>
              {MEDICATIONS_CATALOG.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.genericName} ({m.drugClass})
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Section 1: Patient Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-4 w-4 text-teal-600" /> 1. Patient Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4 lg:grid-cols-6">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Profile</div>
            <div className="mt-0.5 font-semibold text-navy-900">{cds.patientSummary.fullName}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Age / Sex</div>
            <div className="mt-0.5 font-semibold text-navy-900">
              {cds.patientSummary.ageYears} yrs / {cds.patientSummary.sex}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Weight / Height</div>
            <div className="mt-0.5 font-semibold tabular-nums text-navy-900">
              {cds.patientSummary.weightKg ?? 'Missing'} kg /{' '}
              {cds.patientSummary.heightCm ?? 'Missing'} cm
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Mosteller BSA</div>
            <div className="mt-0.5 font-semibold tabular-nums text-navy-900">
              {cds.patientSummary.bsaM2 !== null ? `${cds.patientSummary.bsaM2} m²` : 'INSUFFICIENT DATA'}
            </div>
          </div>
          <div className="rounded-lg bg-blue-50 p-3">
            <div className="text-blue-800">Est. CrCl</div>
            <div className="mt-0.5 font-semibold tabular-nums text-navy-900">
              {cds.patientSummary.crclMlMin !== null
                ? `${cds.patientSummary.crclMlMin} mL/min`
                : 'INSUFFICIENT DATA'}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Child-Pugh</div>
            <div className="mt-0.5 font-semibold text-navy-900">
              {cds.patientSummary.childPughClass}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2 & 3: Dose Assessment + PGx Findings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-teal-600" /> 2. Dose Assessment (Math Only)
              </CardTitle>
              <SimulationBadge
                label={
                  cds.doseAssessment.status === 'INSUFFICIENT DATA'
                    ? 'INSUFFICIENT DATA'
                    : cds.doseAssessment.simulationLabel
                }
              />
            </div>
            <CardDescription>{cds.doseAssessment.formulaUsed}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="rounded-xl bg-navy-900 p-3.5 text-white">
              <div className="text-[11px] uppercase text-teal-300">Simulated Output</div>
              <div className="mt-1 text-lg font-bold tabular-nums">
                {cds.doseAssessment.status === 'INSUFFICIENT DATA'
                  ? 'INSUFFICIENT DATA'
                  : cds.doseAssessment.resultValue !== null
                  ? `${cds.doseAssessment.resultValue} ${cds.doseAssessment.resultUnit}`
                  : cds.doseAssessment.resultUnit}
              </div>
            </div>
            <div className="space-y-1 text-slate-700">
              {cds.doseAssessment.calculationProcess.map((s, i) => (
                <div key={i}>{s}</div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-teal-600" /> 3. Pharmacogenomic Findings (Module B)
            </CardTitle>
            <CardDescription>
              Gene-specific phenotypes — never auto-converted to unvalidated numeric doses
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {cds.pharmacogenomicFindings.length === 0 ? (
              <Alert variant="warning" title="INSUFFICIENT DATA">
                No pharmacogenomic tests recorded for this synthetic patient.
              </Alert>
            ) : (
              cds.pharmacogenomicFindings.map((pgx) => (
                <div
                  key={`${pgx.gene}-${pgx.diplotype}`}
                  className="rounded-lg border border-slate-200 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-navy-900">
                      {pgx.gene} ({pgx.diplotype})
                    </span>
                    <div className="flex gap-1">
                      <Badge
                        variant={pgx.interpretationStatus === 'MAPPED' ? 'teal' : 'warning'}
                      >
                        {pgx.predictedPhenotype}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-slate-600">{pgx.nonPrescribingConsideration}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section 4: Clinical Considerations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-teal-600" /> 4. Clinical Considerations (Separated Domains)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {cds.clinicalConsiderations.map((c) => (
            <div key={c.category} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-navy-900">{c.title}</span>
                <Badge variant="neutral" className="text-[10px]">
                  {c.statusBadge}
                </Badge>
              </div>
              <p className="mt-1.5 text-xs text-slate-700">{c.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Section 5: Safety Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-600" /> 5. Safety Alerts &amp; DDI Synthesis ({cds.safetyAlerts.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {cds.safetyAlerts.length === 0 ? (
            <Alert variant="teal" title="No Active Safety Alerts">
              No data gaps, organ flags, actionable PGx variants, or curated DDIs triggered.
            </Alert>
          ) : (
            cds.safetyAlerts.map((a) => (
              <Alert
                key={a.id}
                variant={
                  a.severity === 'critical'
                    ? 'critical'
                    : a.severity === 'warning'
                    ? 'warning'
                    : 'info'
                }
                title={`${a.title} [${a.sourceLabel}]`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>{a.message}</span>
                  <SeverityBadge severity={a.severity} />
                </div>
              </Alert>
            ))
          )}
        </CardContent>
      </Card>

      {/* Section 6: Scientific References */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-600" /> 6. Traceable Scientific References
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {cds.scientificReferences.map((ref) => (
            <div key={ref.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-navy-900">
                  [{ref.sourceOrg}] {ref.title}
                </span>
                <Badge variant="neutral">{ref.code}</Badge>
              </div>
              <div className="mt-1 text-slate-600">
                {ref.authorsOrBody} ({ref.year}) • {ref.identifier}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

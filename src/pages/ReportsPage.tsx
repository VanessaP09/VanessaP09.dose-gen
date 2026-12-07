import { useMemo, useState } from 'react';
import { Download, FileText, Plus } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import { runUnifiedCDSAnalysis } from '@/engines/cdsEngine';
import { generateCDSPdfReport } from '@/services/pdfReportService';

export function ReportsPage() {
  const { patients, activePatient, reports, saveReportRecord, notify } = useApp();
  const [patientId, setPatientId] = useState(activePatient?.id ?? patients[0]?.id ?? '');
  const [medicationId, setMedicationId] = useState(MEDICATIONS_CATALOG[0].id);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === patientId) ?? activePatient ?? null,
    [patients, patientId, activePatient]
  );

  const selectedMed = useMemo(
    () => MEDICATIONS_CATALOG.find((m) => m.id === medicationId) ?? MEDICATIONS_CATALOG[0],
    [medicationId]
  );

  const previewCDS = useMemo(() => {
    if (!selectedPatient) return null;
    return runUnifiedCDSAnalysis(selectedPatient, selectedMed);
  }, [selectedPatient, selectedMed]);

  const handleGenerateAndDownload = async () => {
    if (!selectedPatient || !previewCDS) return;
    await saveReportRecord({
      patientId: selectedPatient.id,
      patientName: selectedPatient.fullName,
      patientMrn: selectedPatient.mrn,
      analysisId: null,
      title: `DOSEGEN Academic Report — ${selectedPatient.mrn} (${selectedMed.genericName})`,
      reportType: 'UNIFIED_CDS_PDF',
      cdsSnapshot: previewCDS,
    });
    const pdf = generateCDSPdfReport(previewCDS);
    pdf.save(`DOSEGEN_${selectedPatient.mrn}_${selectedMed.code}.pdf`);
    notify('PDF report generated and downloaded.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Academic Clinical Reports &amp; PDF Export</h1>
        <p className="text-sm text-slate-500">
          Generate structured jsPDF summaries tagged with synthetic demo disclaimers and traceable references.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-teal-600" /> Report Builder
          </CardTitle>
          <CardDescription>Choose synthetic profile and target medication to preview &amp; export</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Select value={patientId} onChange={(e) => setPatientId(e.target.value)}>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.mrn} — {p.fullName}
              </option>
            ))}
          </Select>
          <Select value={medicationId} onChange={(e) => setMedicationId(e.target.value)}>
            {MEDICATIONS_CATALOG.map((m) => (
              <option key={m.id} value={m.id}>
                {m.genericName} ({m.drugClass})
              </option>
            ))}
          </Select>
          <Button variant="teal" onClick={handleGenerateAndDownload} disabled={!previewCDS}>
            <Download className="h-4 w-4" /> Generate &amp; Download PDF
          </Button>
        </CardContent>
      </Card>

      {previewCDS && (
        <Card className="border-navy-200">
          <CardHeader className="border-b border-slate-100 bg-navy-900 text-white rounded-t-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-white">
                  Report Preview: {previewCDS.patientSummary.fullName} ({previewCDS.medication.genericName})
                </CardTitle>
                <CardDescription className="text-teal-200">
                  ACADEMIC PROTOTYPE | SYNTHETIC DEMO RECORD
                </CardDescription>
              </div>
              <Badge className="border-amber-300 bg-amber-400/20 text-amber-100">
                NON-PRESCRIBING
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-5 text-xs">
            <Alert variant="warning" title="Report Safety Header">
              Uses synthetic data and simulated/reference equations. Not for patient care.
            </Alert>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="font-semibold text-navy-900">Dose Assessment (Module A)</div>
                <div className="mt-1 text-slate-600">{previewCDS.doseAssessment.formulaUsed}</div>
                <div className="mt-1 font-bold text-navy-900">
                  {previewCDS.doseAssessment.status === 'INSUFFICIENT DATA'
                    ? 'INSUFFICIENT DATA'
                    : previewCDS.doseAssessment.resultValue !== null
                    ? `${previewCDS.doseAssessment.resultValue} ${previewCDS.doseAssessment.resultUnit}`
                    : previewCDS.doseAssessment.resultUnit}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="font-semibold text-navy-900">
                  PGx Findings ({previewCDS.pharmacogenomicFindings.length}) &amp; Alerts ({previewCDS.safetyAlerts.length})
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-600">
                  {previewCDS.pharmacogenomicFindings.map((f) => (
                    <li key={`${f.gene}-${f.diplotype}`}>
                      {f.gene} {f.diplotype}: {f.predictedPhenotype}
                    </li>
                  ))}
                  {previewCDS.pharmacogenomicFindings.length === 0 && (
                    <li>No PGx tests recorded on this profile.</li>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-teal-600" /> Generated Reports ({reports.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reports.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              No PDF reports saved yet in this session. Click &quot;Generate &amp; Download PDF&quot; above.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {reports.map((rep) => (
                <div key={rep.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <div>
                    <div className="font-semibold text-navy-900">{rep.title}</div>
                    <div className="text-xs text-slate-500">
                      {rep.patientName} ({rep.patientMrn}) • {new Date(rep.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="demo">DEMO</Badge>
                    {rep.cdsSnapshot && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const doc = generateCDSPdfReport(rep.cdsSnapshot!);
                          doc.save(`DOSEGEN_${rep.patientMrn}.pdf`);
                        }}
                      >
                        <Download className="h-3.5 w-3.5" /> Re-download
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

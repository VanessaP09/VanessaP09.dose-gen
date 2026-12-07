import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, Save, X } from 'lucide-react';
import { SeverityBadge } from '@/components/clinical/StatusBadge';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { MEDICATION_MAP, MEDICATIONS_CATALOG } from '@/data/medications';
import { checkMedicationInteractions } from '@/engines/interactionEngine';

export function InteractionsPage() {
  const { activePatient, recordAnalysis } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'med-clopidogrel',
    'med-omeprazole',
  ]);
  const [medToAdd, setMedToAdd] = useState<string>('med-warfarin');

  const findings = useMemo(() => checkMedicationInteractions(selectedIds), [selectedIds]);

  const loadFromActivePatient = () => {
    if (!activePatient) return;
    const ids = activePatient.medications.map((m) => m.medicationId);
    if (ids.length > 0) setSelectedIds(Array.from(new Set(ids)));
  };

  const addMedication = () => {
    if (!selectedIds.includes(medToAdd)) {
      setSelectedIds((prev) => [...prev, medToAdd]);
    }
  };

  const handleSave = async () => {
    if (!activePatient) return;
    await recordAnalysis({
      patientId: activePatient.id,
      patientName: activePatient.fullName,
      patientMrn: activePatient.mrn,
      medicationId: null,
      medicationName: selectedIds.map((id) => MEDICATION_MAP[id]?.genericName).join(' + '),
      analysisType: 'DRUG_INTERACTION',
      summaryTitle: `DDI Check (${selectedIds.length} meds): ${findings.length} interaction(s) detected`,
      statusLabel: findings.length > 0 ? findings[0].severity.toUpperCase() : 'NO CURATED DDI',
      payload: findings,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Drug-Drug Interaction Checker</h1>
          <p className="text-sm text-slate-500">
            Evaluates pairwise pharmacokinetic &amp; pharmacodynamic interactions across curated rules.
          </p>
        </div>
        <div className="flex gap-2">
          {activePatient && (
            <>
              <Button variant="outline" onClick={loadFromActivePatient}>
                Load Active Patient Regimen
              </Button>
              <Button variant="teal" onClick={handleSave}>
                <Save className="h-4 w-4" /> Save Check
              </Button>
            </>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Selected Regimen ({selectedIds.length} Medications)</CardTitle>
          <CardDescription>Add medications to screen for curated interaction pairs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Select
              value={medToAdd}
              onChange={(e) => setMedToAdd(e.target.value)}
              className="w-72"
            >
              {MEDICATIONS_CATALOG.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.genericName} ({m.drugClass})
                </option>
              ))}
            </Select>
            <Button variant="default" onClick={addMedication}>
              <Plus className="h-4 w-4" /> Add to Regimen
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedIds.map((id) => (
              <Badge key={id} variant="info" className="gap-1.5 px-3 py-1 text-xs">
                <span>{MEDICATION_MAP[id]?.genericName ?? id}</span>
                <button
                  type="button"
                  onClick={() => setSelectedIds((prev) => prev.filter((x) => x !== id))}
                  aria-label={`Remove ${id}`}
                  className="hover:text-rose-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {selectedIds.length < 2 ? (
          <Alert variant="info" title="Select at Least Two Medications">
            Add two or more medications above to evaluate pairwise drug-drug interactions.
          </Alert>
        ) : findings.length === 0 ? (
          <Alert variant="teal" title="No Curated Interactions Found">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> No interactions detected within DOSEGEN&apos;s
              curated academic DDI dataset for the selected medications. Always verify against full
              clinical references in real practice.
            </span>
          </Alert>
        ) : (
          findings.map((f) => (
            <Card key={f.ruleId} className="border-l-4 border-l-rose-500">
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                    {f.drugAName} + {f.drugBName}
                  </CardTitle>
                  <SeverityBadge severity={f.severity} />
                </div>
                <CardDescription>Mechanism: {f.mechanism}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-slate-700">
                <p>
                  <strong>Clinical Effect:</strong> {f.clinicalEffect}
                </p>
                <p className="rounded-lg bg-blue-50 p-2.5 text-navy-900">
                  <strong>Consideration:</strong> {f.managementConsideration}
                </p>
                {f.reference && (
                  <div className="text-[11px] text-slate-500">
                    Reference: {f.reference.sourceOrg} — {f.reference.identifier}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

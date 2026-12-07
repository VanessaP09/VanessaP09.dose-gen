import { useEffect, useMemo, useState } from 'react';
import { Calculator, Save } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SimulationBadge } from '@/components/clinical/StatusBadge';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import { calculateAgeFromDob, runDoseCalculation } from '@/engines/doseCalculator';
import { AssessmentCategory, ChildPughClass, Sex } from '@/types/clinical';

const CATEGORY_LABELS: Record<AssessmentCategory, string> = {
  weight_based: '1. Weight-Based Calculation',
  bsa_based: '2. Body Surface Area (Mosteller BSA)',
  fixed_dose: '3. Fixed-Dose Reference Assessment',
  renal_adjusted: '4. Renal Function Considerations (Cockcroft-Gault)',
  hepatic_adjusted: '5. Hepatic Function Considerations (Child-Pugh)',
};

export function DoseCalculatorPage() {
  const { activePatient, recordAnalysis } = useApp();
  const [medicationId, setMedicationId] = useState(MEDICATIONS_CATALOG[0].id);
  const selectedMed = useMemo(
    () => MEDICATIONS_CATALOG.find((m) => m.id === medicationId) ?? MEDICATIONS_CATALOG[0],
    [medicationId]
  );

  const [category, setCategory] = useState<AssessmentCategory>(selectedMed.dosingCategory);
  const [ageYears, setAgeYears] = useState<string>('45');
  const [sex, setSex] = useState<Sex>('female');
  const [weightKg, setWeightKg] = useState<string>('70');
  const [heightCm, setHeightCm] = useState<string>('170');
  const [serumCr, setSerumCr] = useState<string>('1.0');
  const [childPugh, setChildPugh] = useState<ChildPughClass>('None');

  useEffect(() => {
    setCategory(selectedMed.dosingCategory);
  }, [selectedMed]);

  useEffect(() => {
    if (activePatient) {
      const age = calculateAgeFromDob(activePatient.dateOfBirth);
      setAgeYears(age !== null ? String(age) : '');
      setSex(activePatient.sex);
      setWeightKg(
        activePatient.clinicalProfile.weightKg !== null
          ? String(activePatient.clinicalProfile.weightKg)
          : ''
      );
      setHeightCm(
        activePatient.clinicalProfile.heightCm !== null
          ? String(activePatient.clinicalProfile.heightCm)
          : ''
      );
      setSerumCr(
        activePatient.clinicalProfile.serumCreatinineMgDl !== null
          ? String(activePatient.clinicalProfile.serumCreatinineMgDl)
          : ''
      );
      setChildPugh(activePatient.clinicalProfile.childPughClass);
    }
  }, [activePatient]);

  const result = useMemo(() => {
    return runDoseCalculation({
      medication: selectedMed,
      overrideCategory: category,
      ageYears: ageYears.trim() === '' ? null : Number(ageYears),
      sex,
      weightKg: weightKg.trim() === '' ? null : Number(weightKg),
      heightCm: heightCm.trim() === '' ? null : Number(heightCm),
      serumCreatinineMgDl: serumCr.trim() === '' ? null : Number(serumCr),
      childPughClass: childPugh,
    });
  }, [selectedMed, category, ageYears, sex, weightKg, heightCm, serumCr, childPugh]);

  const sensitivityData = useMemo(() => {
    const baseWt = Number(weightKg) || 70;
    const weights = [Math.max(40, baseWt - 20), Math.max(45, baseWt - 10), baseWt, baseWt + 10, baseWt + 20];
    return weights.map((wt) => {
      const sim = runDoseCalculation({
        medication: selectedMed,
        overrideCategory: category,
        ageYears: Number(ageYears) || 45,
        sex,
        weightKg: wt,
        heightCm: Number(heightCm) || 170,
        serumCreatinineMgDl: Number(serumCr) || 1.0,
        childPughClass: childPugh,
      });
      return {
        label: `${wt} kg`,
        value: sim.resultValue ?? 0,
      };
    });
  }, [selectedMed, category, ageYears, sex, weightKg, heightCm, serumCr, childPugh]);

  const handleSaveCalculation = async () => {
    if (!activePatient) return;
    await recordAnalysis({
      patientId: activePatient.id,
      patientName: activePatient.fullName,
      patientMrn: activePatient.mrn,
      medicationId: selectedMed.id,
      medicationName: selectedMed.genericName,
      analysisType: 'DOSE_CALCULATION',
      summaryTitle: `${selectedMed.genericName} — ${CATEGORY_LABELS[category]}`,
      statusLabel: result.status === 'COMPLETE' ? result.simulationLabel : 'INSUFFICIENT DATA',
      payload: result,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-navy-900">
              Module A: Personalized Dose Calculator
            </h1>
            <SimulationBadge label={result.simulationLabel} />
          </div>
          <p className="text-sm text-slate-500">
            Medication-specific mathematical simulation engine with explicit missing-data guards.
          </p>
        </div>
        {activePatient && (
          <Button variant="teal" onClick={handleSaveCalculation}>
            <Save className="h-4 w-4" /> Save Calculation to History
          </Button>
        )}
      </div>

      <Alert variant="warning" title="SIMULATION ONLY — Academic Formula Transparency">
        Different medications use their own explicit reference formulas. Clear weight, height, SCr,
        or Child-Pugh inputs below to verify DOSEGEN&apos;s <strong>INSUFFICIENT DATA</strong> guard.
      </Alert>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Inputs */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-teal-600" /> Calculation Parameters
            </CardTitle>
            <CardDescription>
              Pre-filled from {activePatient?.fullName ?? 'manual sandbox'} (editable for simulation)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Selected Medication
              </label>
              <Select value={medicationId} onChange={(e) => setMedicationId(e.target.value)}>
                {MEDICATIONS_CATALOG.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.genericName} — {m.drugClass}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Assessment Category
              </label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value as AssessmentCategory)}
              >
                {(Object.keys(CATEGORY_LABELS) as AssessmentCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Age (yrs)</label>
                <Input
                  type="number"
                  value={ageYears}
                  onChange={(e) => setAgeYears(e.target.value)}
                  placeholder="Missing"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Sex</label>
                <Select value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Weight (kg)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="Missing"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Height (cm)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="Missing"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  SCr (mg/dL)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={serumCr}
                  onChange={(e) => setSerumCr(e.target.value)}
                  placeholder="Missing"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Child-Pugh
                </label>
                <Select
                  value={childPugh}
                  onChange={(e) => setChildPugh(e.target.value as ChildPughClass)}
                >
                  <option value="None">None</option>
                  <option value="A">Class A</option>
                  <option value="B">Class B</option>
                  <option value="C">Class C</option>
                  <option value="Unknown">Unknown</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Output */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="border-navy-200">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>{result.medicationName} — Calculation Breakdown</CardTitle>
                  <CardDescription>{CATEGORY_LABELS[result.assessmentCategory]}</CardDescription>
                </div>
                <div className="flex gap-1.5">
                  <Badge variant={result.status === 'COMPLETE' ? 'teal' : 'warning'}>
                    {result.status}
                  </Badge>
                  <SimulationBadge label={result.simulationLabel} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.missingDataWarnings.length > 0 && (
                <Alert variant="warning" title="Missing Data Warnings">
                  <ul className="list-disc pl-4">
                    {result.missingDataWarnings.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </Alert>
              )}

              <div className="rounded-xl bg-navy-900 p-4 text-white">
                <div className="text-xs uppercase tracking-wider text-teal-300">
                  Simulated Output ({result.simulationLabel})
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums">
                  {result.status === 'INSUFFICIENT DATA'
                    ? 'INSUFFICIENT DATA'
                    : result.resultValue !== null
                    ? `${result.resultValue} ${result.resultUnit}`
                    : result.resultUnit}
                </div>
                {result.referenceRangeNote && (
                  <div className="mt-1 text-xs text-slate-300">
                    Reference Range: {result.referenceRangeNote}
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-semibold text-navy-900">Formula Used</div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-slate-800">
                  {result.formulaUsed}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="font-semibold text-navy-900">Calculation Process</div>
                <div className="space-y-1 rounded-lg border border-slate-200 bg-white p-3 text-slate-700">
                  {result.calculationProcess.map((step, idx) => (
                    <div key={idx}>{step}</div>
                  ))}
                </div>
              </div>

              {result.organConsiderations.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold text-navy-900">Organ Function Context</div>
                  {result.organConsiderations.map((c, idx) => (
                    <div key={idx} className="rounded-lg bg-blue-50 p-2.5 text-navy-900">
                      {c}
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-slate-100 pt-3 text-xs text-slate-500">
                <strong>Reference Sources:</strong>{' '}
                {result.referenceSources.map((r) => `${r.code} (${r.identifier})`).join(' • ')}
              </div>
            </CardContent>
          </Card>

          {result.resultValue !== null && result.resultValue > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Weight Sensitivity Simulation Curve</CardTitle>
                <CardDescription>
                  Illustrates mathematical output across hypothetical ±20 kg weights (SIMULATION ONLY)
                </CardDescription>
              </CardHeader>
              <CardContent className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sensitivityData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#0D9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, Dna, Pill, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { TabsBar } from '@/components/ui/tabs';
import { useApp } from '@/context/AppContext';
import { MEDICATION_MAP, MEDICATIONS_CATALOG } from '@/data/medications';
import { GENE_METADATA, SUPPORTED_GENES } from '@/data/pgxRules';
import {
  calculateAgeFromDob,
  computeCockcroftGaultCrCl,
  computeMostellerBsa,
} from '@/engines/doseCalculator';
import { getSupportedDiplotypesForGene, interpretPatientPGxPanel } from '@/engines/pharmacogenomics';
import { SupportedGene } from '@/types/clinical';

export function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    patients,
    history,
    setActivePatientId,
    assignMedication,
    removeMedication,
    addOrUpdatePGxTest,
  } = useApp();

  const [tab, setTab] = useState('overview');
  const [selectedMedToAdd, setSelectedMedToAdd] = useState(MEDICATIONS_CATALOG[0].id);
  const [pgxGene, setPgxGene] = useState<SupportedGene>('CYP2C19');
  const [pgxDiplotype, setPgxDiplotype] = useState('*1/*1');
  const [pgxGenotype, setPgxGenotype] = useState('Academic Panel Entry');

  const patient = patients.find((p) => p.id === id);

  if (!patient) {
    return (
      <div className="space-y-4">
        <Link to="/patients">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back to Patient Management
          </Button>
        </Link>
        <Alert variant="warning" title="Patient Record Not Found">
          The requested synthetic patient ID does not exist in the current workspace.
        </Alert>
      </div>
    );
  }

  const age = calculateAgeFromDob(patient.dateOfBirth);
  const bsa = computeMostellerBsa(
    patient.clinicalProfile.weightKg,
    patient.clinicalProfile.heightCm
  );
  const crcl = computeCockcroftGaultCrCl(
    age,
    patient.clinicalProfile.weightKg,
    patient.clinicalProfile.serumCreatinineMgDl,
    patient.sex
  );
  const pgxResults = interpretPatientPGxPanel(patient.pgxTests);
  const patientHistory = history.filter((h) => h.patientId === patient.id);
  const diplotypeChoices = getSupportedDiplotypesForGene(pgxGene);

  const handleGeneChange = (gene: SupportedGene) => {
    setPgxGene(gene);
    const first = getSupportedDiplotypesForGene(gene)[0] ?? '*1/*1';
    setPgxDiplotype(first);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/patients">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" /> Patients
            </Button>
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-navy-900">{patient.fullName}</h1>
              <Badge variant="demo">{patient.mrn} • DEMO</Badge>
            </div>
            <p className="text-xs text-slate-500">
              DOB: {patient.dateOfBirth} ({age ?? '—'} yrs) • Sex: {patient.sex} •{' '}
              {patient.ethnicityAncestry}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/dose-calculator" onClick={() => setActivePatientId(patient.id)}>
            <Button size="sm" variant="outline">
              <Calculator className="h-4 w-4" /> Dose Calculator
            </Button>
          </Link>
          <Link to="/cds" onClick={() => setActivePatientId(patient.id)}>
            <Button size="sm" variant="teal">
              <ShieldCheck className="h-4 w-4" /> Unified CDS
            </Button>
          </Link>
        </div>
      </div>

      <TabsBar
        value={tab}
        onValueChange={setTab}
        tabs={[
          { id: 'overview', label: 'Clinical Profile' },
          { id: 'meds', label: 'Medications', count: patient.medications.length },
          { id: 'pgx', label: 'Pharmacogenomics', count: patient.pgxTests.length },
          { id: 'labs', label: 'Laboratory Results', count: patient.labs.length },
          { id: 'history', label: 'Patient History', count: patientHistory.length },
        ]}
      />

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Anthropometrics &amp; Organ Function Summary</CardTitle>
              <CardDescription>Shared baseline used across Modules A, B, and C</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Weight</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-navy-900">
                  {patient.clinicalProfile.weightKg !== null
                    ? `${patient.clinicalProfile.weightKg} kg`
                    : 'INSUFFICIENT DATA'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Height</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-navy-900">
                  {patient.clinicalProfile.heightCm !== null
                    ? `${patient.clinicalProfile.heightCm} cm`
                    : 'INSUFFICIENT DATA'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Mosteller BSA</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-navy-900">
                  {bsa !== null ? `${bsa} m²` : 'INSUFFICIENT DATA'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Serum Creatinine</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-navy-900">
                  {patient.clinicalProfile.serumCreatinineMgDl !== null
                    ? `${patient.clinicalProfile.serumCreatinineMgDl} mg/dL`
                    : 'INSUFFICIENT DATA'}
                </div>
              </div>
              <div className="rounded-xl bg-blue-50/70 p-3.5">
                <div className="text-xs text-blue-800">Cockcroft-Gault CrCl</div>
                <div className="mt-1 text-lg font-bold tabular-nums text-navy-900">
                  {crcl !== null ? `${crcl} mL/min` : 'INSUFFICIENT DATA'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Child-Pugh Hepatic</div>
                <div className="mt-1 text-lg font-bold text-navy-900">
                  {patient.clinicalProfile.childPughClass}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comorbidities &amp; Allergies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="mb-1.5 text-xs font-semibold uppercase text-slate-500">
                  Comorbidities (Synthetic)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.clinicalProfile.comorbidities.length === 0 ? (
                    <span className="text-xs text-slate-400">None documented</span>
                  ) : (
                    patient.clinicalProfile.comorbidities.map((c) => (
                      <Badge key={c} variant="info">
                        {c}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-xs font-semibold uppercase text-slate-500">
                  Allergies (Synthetic)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {patient.clinicalProfile.allergies.length === 0 ? (
                    <span className="text-xs text-slate-400">None documented</span>
                  ) : (
                    patient.clinicalProfile.allergies.map((a) => (
                      <Badge key={a} variant="warning">
                        {a}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
                <strong>Case Notes:</strong> {patient.notes || 'None'}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'meds' && (
        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Synthetic Medication Regimen</CardTitle>
              <CardDescription>Used by Interaction Checker and Unified CDS</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={selectedMedToAdd}
                onChange={(e) => setSelectedMedToAdd(e.target.value)}
                className="w-56"
              >
                {MEDICATIONS_CATALOG.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.genericName} ({m.drugClass})
                  </option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="teal"
                onClick={() => assignMedication(patient.id, selectedMedToAdd)}
              >
                <Plus className="h-4 w-4" /> Assign
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {patient.medications.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No medications assigned to this synthetic profile.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {patient.medications.map((pm) => {
                  const med = MEDICATION_MAP[pm.medicationId];
                  return (
                    <div
                      key={pm.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <Pill className="h-4 w-4 text-teal-600" />
                        <div>
                          <div className="text-sm font-semibold text-navy-900">
                            {med?.genericName ?? pm.medicationId} — {pm.regimenLabel}
                          </div>
                          <div className="text-xs text-slate-500">
                            Started: {pm.startedAt} • Status: {pm.status}
                          </div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeMedication(patient.id, pm.id)}
                        className="text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === 'pgx' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dna className="h-4 w-4 text-teal-600" /> Add / Update Synthetic PGx Assay
              </CardTitle>
              <CardDescription>
                Supports 8 pharmacogenes with gene-specific phenotype mapping rules
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <Select
                value={pgxGene}
                onChange={(e) => handleGeneChange(e.target.value as SupportedGene)}
              >
                {SUPPORTED_GENES.map((g) => (
                  <option key={g} value={g}>
                    {g} — {GENE_METADATA[g].fullName}
                  </option>
                ))}
              </Select>
              <Select value={pgxDiplotype} onChange={(e) => setPgxDiplotype(e.target.value)}>
                {diplotypeChoices.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
                <option value="*1/?">*1/? (Test Incomplete Guard)</option>
              </Select>
              <Input
                value={pgxGenotype}
                onChange={(e) => setPgxGenotype(e.target.value)}
                placeholder="Genotype label"
              />
              <Button
                variant="teal"
                onClick={() =>
                  addOrUpdatePGxTest(patient.id, {
                    gene: pgxGene,
                    diplotype: pgxDiplotype,
                    genotype: pgxGenotype,
                    assayDate: new Date().toISOString().slice(0, 10),
                    labSource: 'Synthetic Academic Panel',
                  })
                }
              >
                Save PGx Record
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pgxResults.map((pgx) => (
              <Card key={pgx.gene}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-mono">
                      {pgx.gene} ({pgx.diplotype})
                    </CardTitle>
                    <Badge
                      variant={
                        pgx.interpretationStatus === 'INSUFFICIENT DATA'
                          ? 'warning'
                          : pgx.severity === 'critical'
                          ? 'critical'
                          : pgx.severity === 'warning'
                          ? 'warning'
                          : 'teal'
                      }
                    >
                      {pgx.predictedPhenotype}
                    </Badge>
                  </div>
                  <CardDescription>{pgx.genotype}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-slate-600">
                  <p>{pgx.clinicalSignificance}</p>
                  <p className="rounded-lg bg-blue-50/70 p-2.5 text-navy-900">
                    {pgx.nonPrescribingConsideration}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'labs' && (
        <Card>
          <CardHeader>
            <CardTitle>Synthetic Laboratory Results</CardTitle>
          </CardHeader>
          <CardContent>
            {patient.labs.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No laboratory panels recorded for this synthetic patient.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2">Test</th>
                    <th className="py-2">Value</th>
                    <th className="py-2">Reference</th>
                    <th className="py-2">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patient.labs.map((lab) => (
                    <tr key={lab.id}>
                      <td className="py-2.5 font-medium text-navy-900">{lab.testName}</td>
                      <td className="py-2.5 tabular-nums">
                        {lab.value} {lab.unit}
                      </td>
                      <td className="py-2.5 text-xs text-slate-500">{lab.referenceRange}</td>
                      <td className="py-2.5">
                        <Badge
                          variant={
                            lab.flag === 'high' || lab.flag === 'critical'
                              ? 'critical'
                              : lab.flag === 'low'
                              ? 'warning'
                              : 'teal'
                          }
                        >
                          {lab.flag.toUpperCase()}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      {tab === 'history' && (
        <Card>
          <CardHeader>
            <CardTitle>Patient Analysis History</CardTitle>
          </CardHeader>
          <CardContent>
            {patientHistory.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No analyses saved for this synthetic patient yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {patientHistory.map((h) => (
                  <div key={h.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <div className="font-semibold text-navy-900">{h.summaryTitle}</div>
                      <div className="text-xs text-slate-500">
                        {new Date(h.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <Badge variant="info">{h.analysisType}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

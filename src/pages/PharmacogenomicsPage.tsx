import { useMemo, useState } from 'react';
import { Dna, Save } from 'lucide-react';
import { SeverityBadge } from '@/components/clinical/StatusBadge';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import { GENE_METADATA, SUPPORTED_GENES } from '@/data/pgxRules';
import {
  getSupportedDiplotypesForGene,
  interpretPatientPGxPanel,
  interpretPGxTest,
} from '@/engines/pharmacogenomics';
import { SupportedGene } from '@/types/clinical';

export function PharmacogenomicsPage() {
  const { activePatient, recordAnalysis } = useApp();
  const [gene, setGene] = useState<SupportedGene>('CYP2C19');
  const [diplotype, setDiplotype] = useState('*2/*2');
  const [customDiplotype, setCustomDiplotype] = useState('');
  const [focusMedId, setFocusMedId] = useState<string>('');

  const availableDiplotypes = getSupportedDiplotypesForGene(gene);
  const effectiveDiplotype = customDiplotype.trim() || diplotype;

  const singleResult = useMemo(
    () =>
      interpretPGxTest(
        {
          gene,
          genotype: effectiveDiplotype,
          diplotype: effectiveDiplotype,
        },
        focusMedId || undefined
      ),
    [gene, effectiveDiplotype, focusMedId]
  );

  const patientPanelResults = useMemo(
    () =>
      activePatient
        ? interpretPatientPGxPanel(activePatient.pgxTests, focusMedId || undefined)
        : [],
    [activePatient, focusMedId]
  );

  const handleGeneSelect = (nextGene: SupportedGene) => {
    setGene(nextGene);
    setCustomDiplotype('');
    setDiplotype(getSupportedDiplotypesForGene(nextGene)[0] ?? '*1/*1');
  };

  const handleSavePGx = async () => {
    if (!activePatient) return;
    await recordAnalysis({
      patientId: activePatient.id,
      patientName: activePatient.fullName,
      patientMrn: activePatient.mrn,
      medicationId: focusMedId || null,
      medicationName: focusMedId
        ? MEDICATIONS_CATALOG.find((m) => m.id === focusMedId)?.genericName ?? null
        : null,
      analysisType: 'PGX_ANALYSIS',
      summaryTitle: `PGx Interpretation: ${gene} ${effectiveDiplotype} -> ${singleResult.predictedPhenotype}`,
      statusLabel: singleResult.interpretationStatus,
      payload: singleResult,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Module B: Pharmacogenomic Analysis
          </h1>
          <p className="text-sm text-slate-500">
            Gene-specific diplotype-to-phenotype interpreter across 8 supported pharmacogenes.
          </p>
        </div>
        {activePatient && (
          <Button variant="teal" onClick={handleSavePGx}>
            <Save className="h-4 w-4" /> Save Interpretation
          </Button>
        )}
      </div>

      <Alert variant="info" title="Gene-Specific Phenotype Taxonomies &amp; Non-Inference Guard">
        DOSEGEN does NOT force all genes onto the same phenotype labels (e.g., SLCO1B1 uses{' '}
        <em>Function</em>, VKORC1 uses <em>Sensitivity</em>, CYP3A5 uses <em>Expresser</em>).
        Incomplete alleles such as <code>*1/?</code> return <strong>INSUFFICIENT DATA</strong>.
      </Alert>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-teal-600" /> Interactive Gene Interpreter
            </CardTitle>
            <CardDescription>Select one of 8 supported pharmacogenes and diplotype</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Gene</label>
              <Select
                value={gene}
                onChange={(e) => handleGeneSelect(e.target.value as SupportedGene)}
              >
                {SUPPORTED_GENES.map((g) => (
                  <option key={g} value={g}>
                    {g} — {GENE_METADATA[g].fullName}
                  </option>
                ))}
              </Select>
              <p className="mt-1 text-xs text-slate-500">{GENE_METADATA[gene].role}</p>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Curated Diplotype / Genotype
              </label>
              <Select
                value={diplotype}
                onChange={(e) => {
                  setCustomDiplotype('');
                  setDiplotype(e.target.value);
                }}
              >
                {availableDiplotypes.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
                <option value="*1/?">*1/? (Incomplete Call Test)</option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Or Custom / Incomplete Diplotype Input
              </label>
              <Input
                value={customDiplotype}
                onChange={(e) => setCustomDiplotype(e.target.value)}
                placeholder="e.g., *1/? or Unknown"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Filter by Related Medication (Optional)
              </label>
              <Select value={focusMedId} onChange={(e) => setFocusMedId(e.target.value)}>
                <option value="">All Gene-Associated Medications</option>
                {MEDICATIONS_CATALOG.filter((m) => m.pgxGenes.includes(gene)).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.genericName}
                  </option>
                ))}
              </Select>
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-xs">
              <div className="font-semibold text-navy-900">
                Supported Phenotypes for {gene}:
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {GENE_METADATA[gene].phenotypeCategories.map((cat) => (
                  <Badge key={cat} variant="neutral" className="text-[10px]">
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="font-mono">
                  {singleResult.gene} • {singleResult.diplotype}
                </CardTitle>
                <CardDescription>Interpretation Output &amp; Guideline Linkage</CardDescription>
              </div>
              <div className="flex gap-1.5">
                <Badge
                  variant={
                    singleResult.interpretationStatus === 'MAPPED' ? 'teal' : 'warning'
                  }
                >
                  {singleResult.interpretationStatus}
                </Badge>
                <SeverityBadge severity={singleResult.severity} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-xl bg-navy-900 p-4 text-white">
              <div className="text-xs uppercase tracking-wider text-teal-300">
                Predicted Phenotype
              </div>
              <div className="mt-1 text-xl font-bold">{singleResult.predictedPhenotype}</div>
              {singleResult.activityScore && (
                <div className="mt-1 text-xs text-slate-300">
                  Activity Score: {singleResult.activityScore}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs font-semibold text-slate-500">Related Medications</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {singleResult.relatedMedications.length === 0 ? (
                    <span className="text-xs text-slate-400">None in demo catalog</span>
                  ) : (
                    singleResult.relatedMedications.map((m) => (
                      <Badge key={m} variant="info">
                        {m}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-xs font-semibold text-slate-500">Guideline Reference</div>
                <div className="mt-1 text-xs font-medium text-navy-900">
                  {singleResult.guidelineReference
                    ? `${singleResult.guidelineReference.sourceOrg}: ${singleResult.guidelineReference.identifier}`
                    : 'INSUFFICIENT DATA — No citation applied'}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 text-xs">
              <div className="font-semibold text-navy-900">Clinical Significance</div>
              <p className="mt-1 text-slate-700">{singleResult.clinicalSignificance}</p>
            </div>

            <Alert
              variant={
                singleResult.interpretationStatus === 'INSUFFICIENT DATA'
                  ? 'warning'
                  : singleResult.severity === 'critical'
                  ? 'critical'
                  : 'teal'
              }
              title="Guideline Consideration (Non-Prescribing)"
            >
              {singleResult.nonPrescribingConsideration}
            </Alert>
          </CardContent>
        </Card>
      </div>

      {/* Active Patient Panel Table */}
      {activePatient && (
        <Card>
          <CardHeader>
            <CardTitle>Active Patient PGx Panel: {activePatient.fullName}</CardTitle>
            <CardDescription>
              Full pharmacogenomic profile interpreted from stored synthetic assay results
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Gene</th>
                    <th className="py-2.5 pr-4">Diplotype / Genotype</th>
                    <th className="py-2.5 pr-4">Predicted Phenotype</th>
                    <th className="py-2.5 pr-4">Related Medications</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5">Guideline Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patientPanelResults.map((r) => (
                    <tr key={`${r.gene}-${r.diplotype}`}>
                      <td className="py-3 pr-4 font-mono font-semibold text-navy-900">{r.gene}</td>
                      <td className="py-3 pr-4 font-mono text-xs">
                        {r.diplotype}
                        <div className="font-sans text-slate-500">{r.genotype}</div>
                      </td>
                      <td className="py-3 pr-4 font-medium text-navy-900">
                        {r.predictedPhenotype}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {r.relatedMedications.join(', ') || '—'}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={r.interpretationStatus === 'MAPPED' ? 'teal' : 'warning'}
                        >
                          {r.interpretationStatus}
                        </Badge>
                      </td>
                      <td className="py-3 text-xs text-slate-600">
                        {r.guidelineReference?.code ?? 'INSUFFICIENT DATA'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

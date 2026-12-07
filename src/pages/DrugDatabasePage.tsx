import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, ExternalLink, Search } from 'lucide-react';
import { SimulationBadge } from '@/components/clinical/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { MEDICATIONS_CATALOG } from '@/data/medications';
import { REFERENCE_MAP } from '@/data/references';

export function DrugDatabasePage() {
  const { globalSearch } = useApp();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const combined = (query || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return MEDICATIONS_CATALOG.filter((m) => {
      const matchesText =
        !combined ||
        m.genericName.toLowerCase().includes(combined) ||
        m.drugClass.toLowerCase().includes(combined) ||
        m.pgxGenes.some((g) => g.toLowerCase().includes(combined));
      const matchesCat = categoryFilter === 'all' || m.dosingCategory === categoryFilter;
      return matchesText && matchesCat;
    });
  }, [combined, categoryFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Reference Drug Database</h1>
        <p className="text-sm text-slate-500">
          Curated medication catalog with explicit dosing simulation models, organ flags, and PGx biomarkers.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-teal-600" /> Medications ({filtered.length})
            </CardTitle>
            <CardDescription>Each drug maps to its own explicitly validated or simulated model</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medication or gene..."
                className="pl-9"
              />
            </div>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-48"
            >
              <option value="all">All Categories</option>
              <option value="weight_based">Weight-Based</option>
              <option value="bsa_based">BSA-Based</option>
              <option value="fixed_dose">Fixed-Dose</option>
              <option value="renal_adjusted">Renal-Adjusted</option>
              <option value="hepatic_adjusted">Hepatic-Adjusted</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((med) => (
            <div
              key={med.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-bold text-navy-900">{med.genericName}</div>
                    <div className="text-xs text-slate-500">
                      {med.drugClass} • Brands: {med.brandExamples.join(', ')}
                    </div>
                  </div>
                  <SimulationBadge label={med.simulationStatus} />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="neutral">{med.dosingCategory.replace('_', ' ')}</Badge>
                  {med.renalAdjustmentFlag && <Badge variant="info">Renal Flag</Badge>}
                  {med.hepaticAdjustmentFlag && <Badge variant="warning">Hepatic Flag</Badge>}
                  {med.pgxGenes.map((g) => (
                    <Badge key={g} variant="teal" className="font-mono">
                      PGx: {g}
                    </Badge>
                  ))}
                </div>

                <p className="text-xs text-slate-600">{med.clinicalNotes}</p>
                <p className="rounded-lg bg-slate-50 p-2 text-[11px] text-slate-600">
                  <strong>Limitation:</strong> {med.limitationNote}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap gap-2 text-[11px] text-slate-500">
                  {med.referenceIds.map((rid) => {
                    const ref = REFERENCE_MAP[rid];
                    return ref ? (
                      <a
                        key={rid}
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-teal-700 hover:underline"
                      >
                        {ref.code} <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null;
                  })}
                </div>
                <Link to="/cds">
                  <Button size="sm" variant="outline">
                    Open in CDS
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Eye, History } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { AnalysisHistoryEntry } from '@/types/clinical';

export function AnalysisHistoryPage() {
  const { history } = useApp();
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selectedEntry, setSelectedEntry] = useState<AnalysisHistoryEntry | null>(null);

  const filtered = useMemo(() => {
    if (typeFilter === 'all') return history;
    return history.filter((h) => h.analysisType === typeFilter);
  }, [history, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Analysis History</h1>
          <p className="text-sm text-slate-500">
            Chronological audit log of synthetic dose calculations, PGx runs, DDI checks, and CDS evaluations.
          </p>
        </div>
        <Select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="w-56"
        >
          <option value="all">All Analysis Types</option>
          <option value="UNIFIED_CDS">Unified CDS</option>
          <option value="DOSE_CALCULATION">Dose Calculation</option>
          <option value="PGX_ANALYSIS">PGx Analysis</option>
          <option value="DRUG_INTERACTION">Drug Interaction</option>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-teal-600" /> Recorded Runs ({filtered.length})
          </CardTitle>
          <CardDescription>All entries are tagged as synthetic demonstration logs</CardDescription>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No analysis history entries match the selected filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2.5 pr-4">Timestamp</th>
                    <th className="py-2.5 pr-4">Synthetic Patient</th>
                    <th className="py-2.5 pr-4">Summary</th>
                    <th className="py-2.5 pr-4">Type / Status</th>
                    <th className="py-2.5 text-right">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 text-xs text-slate-500">
                        {new Date(entry.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-navy-900">{entry.patientName}</div>
                        <div className="font-mono text-xs text-slate-500">{entry.patientMrn}</div>
                      </td>
                      <td className="py-3 pr-4 font-medium text-slate-800">
                        {entry.summaryTitle}
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="info">{entry.analysisType}</Badge>
                          <Badge variant="neutral">{entry.statusLabel}</Badge>
                        </div>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <Eye className="h-4 w-4" /> View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedEntry)}
        onOpenChange={(open) => !open && setSelectedEntry(null)}
        title={selectedEntry?.summaryTitle ?? 'Analysis Snapshot'}
        description={
          selectedEntry
            ? `${selectedEntry.patientName} (${selectedEntry.patientMrn}) • ${new Date(
                selectedEntry.createdAt
              ).toLocaleString()}`
            : undefined
        }
      >
        <pre className="max-h-96 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
          {JSON.stringify(selectedEntry?.payload, null, 2)}
        </pre>
      </Dialog>
    </div>
  );
}

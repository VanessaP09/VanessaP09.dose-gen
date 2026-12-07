import { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { SCIENTIFIC_REFERENCES } from '@/data/references';

export function ReferencesPage() {
  const [query, setQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCIENTIFIC_REFERENCES.filter((r) => {
      const matchesOrg = orgFilter === 'all' || r.sourceOrg === orgFilter;
      const matchesText =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.authorsOrBody.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q);
      return matchesOrg && matchesText;
    });
  }, [query, orgFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Traceable Scientific References</h1>
        <p className="text-sm text-slate-500">
          Peer-reviewed PK equations, CPIC, DPWG, PharmGKB, and FDA labeling sources backing DOSEGEN.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-teal-600" /> Reference Catalog ({filtered.length})
            </CardTitle>
            <CardDescription>Every guideline and formula in DOSEGEN links to a verifiable source</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title, PMID, gene..."
                className="pl-9"
              />
            </div>
            <Select
              value={orgFilter}
              onChange={(e) => setOrgFilter(e.target.value)}
              className="w-44"
            >
              <option value="all">All Sources</option>
              <option value="CPIC">CPIC</option>
              <option value="DPWG">DPWG</option>
              <option value="PharmGKB">PharmGKB</option>
              <option value="FDA">FDA</option>
              <option value="PK_LITERATURE">PK Literature</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.map((ref) => (
            <div
              key={ref.id}
              className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-teal-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="teal">{ref.sourceOrg}</Badge>
                    <span className="font-mono text-xs text-slate-500">{ref.code}</span>
                    <span className="text-xs text-slate-400">• {ref.year}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-navy-900">{ref.title}</h3>
                  <p className="text-xs text-slate-600">
                    {ref.authorsOrBody} — <span className="font-medium">{ref.identifier}</span>
                  </p>
                </div>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                >
                  Source <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <p className="mt-2 text-xs text-slate-700">{ref.summary}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

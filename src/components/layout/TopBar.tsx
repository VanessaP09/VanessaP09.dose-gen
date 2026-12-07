import { Menu, Search, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input, Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const {
    patients,
    activePatientId,
    setActivePatientId,
    globalSearch,
    setGlobalSearch,
    dataMode,
    currentRole,
  } = useApp();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden w-64 sm:block md:w-80">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search patients, drugs, genes..."
            className="pl-9"
            aria-label="Global workspace search"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden items-center gap-2 md:flex">
          <UserCheck className="h-4 w-4 text-teal-600" />
          <span className="text-xs font-medium text-slate-500">Active Profile:</span>
          <Select
            value={activePatientId}
            onChange={(e) => setActivePatientId(e.target.value)}
            className="h-8 w-56 text-xs"
            aria-label="Select active synthetic patient"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.mrn} — {p.fullName}
              </option>
            ))}
          </Select>
        </div>

        <Badge variant={dataMode === 'supabase' ? 'teal' : 'demo'} className="hidden sm:inline-flex">
          {dataMode === 'supabase' ? 'Supabase Connected' : 'Local Demo Mode'}
        </Badge>
        <Badge variant="neutral" className="capitalize">
          Role: {currentRole}
        </Badge>
      </div>
    </header>
  );
}

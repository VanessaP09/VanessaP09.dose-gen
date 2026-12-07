import { NavLink } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calculator,
  Database,
  Dna,
  FileText,
  History,
  Home,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Home, group: 'Platform' },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Platform' },
  { to: '/patients', label: 'Patient Management', icon: Users, group: 'Clinical Profiles' },
  { to: '/dose-calculator', label: 'Dose Calculator', icon: Calculator, group: 'Simulation Engines' },
  { to: '/pharmacogenomics', label: 'Pharmacogenomics', icon: Dna, group: 'Simulation Engines' },
  { to: '/cds', label: 'Clinical Decision Support', icon: ShieldCheck, group: 'Simulation Engines' },
  { to: '/drugs', label: 'Drug Database', icon: Database, group: 'Knowledge Base' },
  { to: '/interactions', label: 'Interaction Checker', icon: AlertTriangle, group: 'Knowledge Base' },
  { to: '/history', label: 'Analysis History', icon: History, group: 'Audit & Output' },
  { to: '/reports', label: 'Reports & PDF', icon: FileText, group: 'Audit & Output' },
  { to: '/references', label: 'Scientific References', icon: BookOpen, group: 'Knowledge Base' },
  { to: '/settings', label: 'Settings', icon: Settings, group: 'Platform' },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const groups = ['Platform', 'Clinical Profiles', 'Simulation Engines', 'Knowledge Base', 'Audit & Output'];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-navy-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-navy-800 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-wide text-white">DOSEGEN</div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-teal-300">
                CDSS Academic Engine
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-300 hover:bg-navy-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary Navigation">
          {groups.map((group) => {
            const items = NAV_ITEMS.filter((i) => i.group === group);
            return (
              <div key={group}>
                <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {group}
                </div>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onClose}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-teal-600 text-white shadow-sm'
                              : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                          )
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-navy-800 p-4 text-[11px] text-slate-400">
          <div className="font-semibold text-slate-200">Personalized Dosing.</div>
          <div>Precision Healthcare.</div>
        </div>
      </aside>
    </>
  );
}

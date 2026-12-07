import { Database, RefreshCw, Settings, ShieldCheck } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types/clinical';

export function SettingsPage() {
  const { dataMode, supabaseConfigured, currentRole, setCurrentRole, resetAllDemoData } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Workspace Settings &amp; Backend Status</h1>
        <p className="text-sm text-slate-500">
          Configure academic RBAC evaluation role, review Supabase connectivity, and manage synthetic demo storage.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-teal-600" /> Backend &amp; Persistence Mode
            </CardTitle>
            <CardDescription>Supabase PostgreSQL + RLS vs Local Demo Data Layer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div>
                <div className="font-semibold text-navy-900">Active Data Provider</div>
                <div className="text-xs text-slate-500">
                  {supabaseConfigured
                    ? 'VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY detected'
                    : 'No Supabase credentials in environment — running Local Demo Mode'}
                </div>
              </div>
              <Badge variant={dataMode === 'supabase' ? 'teal' : 'demo'}>
                {dataMode === 'supabase' ? 'SUPABASE' : 'LOCAL DEMO'}
              </Badge>
            </div>

            <Alert variant="info" title="Credential Security">
              Only public <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>{' '}
              are ever read by the client. Service-role keys are strictly excluded from frontend code.
            </Alert>

            <Button variant="outline" onClick={resetAllDemoData}>
              <RefreshCw className="h-4 w-4" /> Reset Synthetic Demo Dataset
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-teal-600" /> Role-Based Access Control (Academic Sandbox)
            </CardTitle>
            <CardDescription>Simulate permissions across target DOSEGEN user personas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Active User Role
              </label>
              <Select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as UserRole)}
              >
                <option value="doctor">Doctor (Clinician Evaluator)</option>
                <option value="pharmacist">Clinical Pharmacist</option>
                <option value="student">Pharmacy Student</option>
                <option value="researcher">Healthcare Researcher</option>
                <option value="admin">System Administrator</option>
              </Select>
            </div>

            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 text-xs text-teal-950">
              <div className="flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4 text-teal-700" />
                Clinical Safety Invariants Enforced
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>All synthetic records carry explicit <code>isDemo: true</code> flags.</li>
                <li>Missing inputs halt math and display <code>INSUFFICIENT DATA</code>.</li>
                <li>Unvalidated formulas remain locked to <code>SIMULATION ONLY</code>.</li>
                <li>PGx phenotypes are never silently converted into numeric prescriptions.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

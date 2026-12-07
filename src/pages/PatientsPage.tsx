import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Eye, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import { PatientFormModal } from '@/components/clinical/PatientFormModal';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { useApp } from '@/context/AppContext';
import { calculateAgeFromDob } from '@/engines/doseCalculator';
import { PatientFormInput } from '@/services/dataRepository';
import { Patient } from '@/types/clinical';

export function PatientsPage() {
  const {
    patients,
    activePatientId,
    setActivePatientId,
    globalSearch,
    createPatient,
    updatePatient,
    deletePatient,
  } = useApp();

  const [localQuery, setLocalQuery] = useState('');
  const [organFilter, setOrganFilter] = useState<'all' | 'renal' | 'hepatic' | 'incomplete'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const combinedQuery = (localQuery || globalSearch).trim().toLowerCase();

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const matchesQuery =
        !combinedQuery ||
        p.fullName.toLowerCase().includes(combinedQuery) ||
        p.mrn.toLowerCase().includes(combinedQuery) ||
        p.clinicalProfile.comorbidities.some((c) => c.toLowerCase().includes(combinedQuery)) ||
        p.pgxTests.some((t) => t.gene.toLowerCase().includes(combinedQuery));

      if (!matchesQuery) return false;
      if (organFilter === 'renal') {
        return p.clinicalProfile.egfrMlMin !== null && p.clinicalProfile.egfrMlMin < 60;
      }
      if (organFilter === 'hepatic') {
        return ['A', 'B', 'C'].includes(p.clinicalProfile.childPughClass);
      }
      if (organFilter === 'incomplete') {
        return (
          p.clinicalProfile.weightKg === null ||
          p.clinicalProfile.serumCreatinineMgDl === null ||
          p.clinicalProfile.childPughClass === 'Unknown'
        );
      }
      return true;
    });
  }, [patients, combinedQuery, organFilter]);

  const handleOpenCreate = () => {
    setEditingPatient(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setModalOpen(true);
  };

  const handleSave = async (data: PatientFormInput) => {
    if (editingPatient) {
      await updatePatient(editingPatient.id, data);
    } else {
      await createPatient(data);
    }
  };

  const handleDelete = async (patient: Patient) => {
    setDeletingId(patient.id);
    try {
      await deletePatient(patient.id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">Synthetic Patient Management</h1>
          <p className="text-sm text-slate-500">
            Create, search, edit, and manage synthetic academic clinical profiles.
          </p>
        </div>
        <Button variant="teal" onClick={handleOpenCreate}>
          <UserPlus className="h-4 w-4" /> Register Synthetic Patient
        </Button>
      </div>

      <Alert variant="info" title="Synthetic Cohort Isolation">
        Every patient record below is marked <code>isDemo: true</code>. Never enter real patient
        names, MRNs, or Protected Health Information.
      </Alert>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Synthetic Patient Registry ({filteredPatients.length})</CardTitle>
            <CardDescription>Select a patient to set them as the active workspace profile</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
                placeholder="Filter by MRN, name, gene..."
                className="pl-9"
              />
            </div>
            <Select
              value={organFilter}
              onChange={(e) =>
                setOrganFilter(e.target.value as 'all' | 'renal' | 'hepatic' | 'incomplete')
              }
              className="w-48"
            >
              <option value="all">All Profiles</option>
              <option value="renal">Reduced Renal Function</option>
              <option value="hepatic">Hepatic Impairment (A/B/C)</option>
              <option value="incomplete">Incomplete Data Cases</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredPatients.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
              <p className="text-sm font-medium text-slate-600">No synthetic patients match your filter.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" /> Add Synthetic Profile
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pr-4">MRN / Status</th>
                    <th className="py-3 pr-4">Synthetic Name</th>
                    <th className="py-3 pr-4">Age / Sex</th>
                    <th className="py-3 pr-4">Weight / SCr</th>
                    <th className="py-3 pr-4">PGx Markers</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPatients.map((patient) => {
                    const age = calculateAgeFromDob(patient.dateOfBirth);
                    const isActive = patient.id === activePatientId;
                    const missingCore =
                      patient.clinicalProfile.weightKg === null ||
                      patient.clinicalProfile.serumCreatinineMgDl === null;

                    return (
                      <tr
                        key={patient.id}
                        className={isActive ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'}
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-xs font-semibold text-navy-900">
                              {patient.mrn}
                            </span>
                            <div className="flex gap-1">
                              <Badge variant="demo" className="text-[10px]">
                                DEMO
                              </Badge>
                              {isActive && (
                                <Badge variant="teal" className="text-[10px]">
                                  ACTIVE
                                </Badge>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-navy-900">{patient.fullName}</div>
                          <div className="text-xs text-slate-500">
                            {patient.clinicalProfile.comorbidities.join(', ') || 'No comorbidities'}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 tabular-nums">
                          {age ?? '—'} yrs • <span className="capitalize">{patient.sex}</span>
                        </td>
                        <td className="py-3.5 pr-4 tabular-nums">
                          {missingCore ? (
                            <Badge variant="warning">INSUFFICIENT DATA</Badge>
                          ) : (
                            <span className="text-xs text-slate-700">
                              {patient.clinicalProfile.weightKg} kg • SCr{' '}
                              {patient.clinicalProfile.serumCreatinineMgDl} mg/dL
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {patient.pgxTests.length === 0 ? (
                              <span className="text-xs text-slate-400">None</span>
                            ) : (
                              patient.pgxTests.map((t) => (
                                <Badge key={t.id} variant="neutral" className="font-mono text-[10px]">
                                  {t.gene} {t.diplotype}
                                </Badge>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="sm"
                              variant={isActive ? 'teal' : 'outline'}
                              onClick={() => setActivePatientId(patient.id)}
                            >
                              {isActive ? 'Selected' : 'Select'}
                            </Button>
                            <Link to={`/patients/${patient.id}`}>
                              <Button size="sm" variant="ghost" title="Open profile details">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleOpenEdit(patient)}
                              title="Edit synthetic patient"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={deletingId === patient.id}
                              onClick={() => handleDelete(patient)}
                              title="Delete synthetic patient"
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <PatientFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialPatient={editingPatient}
        onSubmit={handleSave}
      />
    </div>
  );
}

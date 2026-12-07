import React, { useEffect, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Select, Textarea } from '@/components/ui/input';
import { PatientFormInput, PatientInputSchema } from '@/services/dataRepository';
import { ChildPughClass, Patient, Sex } from '@/types/clinical';

interface PatientFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPatient?: Patient | null;
  onSubmit: (data: PatientFormInput) => Promise<void>;
}

export function PatientFormModal({
  open,
  onOpenChange,
  initialPatient,
  onSubmit,
}: PatientFormModalProps) {
  const [mrn, setMrn] = useState('');
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('1975-01-15');
  const [sex, setSex] = useState<Sex>('female');
  const [ethnicityAncestry, setEthnicityAncestry] = useState('Synthetic Demo Ancestry');
  const [weightKg, setWeightKg] = useState<string>('70');
  const [heightCm, setHeightCm] = useState<string>('170');
  const [serumCreatinineMgDl, setSerumCreatinineMgDl] = useState<string>('1.0');
  const [childPughClass, setChildPughClass] = useState<ChildPughClass>('None');
  const [allergiesText, setAllergiesText] = useState('');
  const [comorbiditiesText, setComorbiditiesText] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setError(null);
      if (initialPatient) {
        setMrn(initialPatient.mrn);
        setFullName(initialPatient.fullName);
        setDateOfBirth(initialPatient.dateOfBirth);
        setSex(initialPatient.sex);
        setEthnicityAncestry(initialPatient.ethnicityAncestry);
        setWeightKg(initialPatient.clinicalProfile.weightKg?.toString() ?? '');
        setHeightCm(initialPatient.clinicalProfile.heightCm?.toString() ?? '');
        setSerumCreatinineMgDl(
          initialPatient.clinicalProfile.serumCreatinineMgDl?.toString() ?? ''
        );
        setChildPughClass(initialPatient.clinicalProfile.childPughClass);
        setAllergiesText(initialPatient.clinicalProfile.allergies.join(', '));
        setComorbiditiesText(initialPatient.clinicalProfile.comorbidities.join(', '));
        setNotes(initialPatient.notes);
      } else {
        setMrn(`SYN-${Math.floor(100 + Math.random() * 899)}`);
        setFullName('');
        setDateOfBirth('1975-06-15');
        setSex('female');
        setEthnicityAncestry('Synthetic Demo Ancestry');
        setWeightKg('70');
        setHeightCm('170');
        setSerumCreatinineMgDl('1.0');
        setChildPughClass('None');
        setAllergiesText('');
        setComorbiditiesText('');
        setNotes('Synthetic academic demonstration profile.');
      }
    }
  }, [open, initialPatient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload: PatientFormInput = {
      mrn: mrn.trim(),
      fullName: fullName.trim(),
      dateOfBirth,
      sex,
      ethnicityAncestry: ethnicityAncestry.trim() || 'Synthetic Demo Ancestry',
      notes: notes.trim(),
      weightKg: weightKg.trim() === '' ? null : Number(weightKg),
      heightCm: heightCm.trim() === '' ? null : Number(heightCm),
      serumCreatinineMgDl:
        serumCreatinineMgDl.trim() === '' ? null : Number(serumCreatinineMgDl),
      childPughClass,
      allergies: allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      comorbidities: comorbiditiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const validation = PatientInputSchema.safeParse(payload);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? 'Invalid synthetic patient input.');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(validation.data);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save synthetic patient.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={initialPatient ? 'Edit Synthetic Patient Profile' : 'Register Synthetic Patient (Demo)'}
      description="Academic demonstration only — do not enter real patient Protected Health Information (PHI)."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="critical" title="Validation Error">
            {error}
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Synthetic MRN *
            </label>
            <Input value={mrn} onChange={(e) => setMrn(e.target.value)} placeholder="SYN-101" required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Synthetic Full Name *
            </label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Jordan Reyes (Demo)"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Date of Birth *
            </label>
            <Input
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Sex *</label>
            <Select value={sex} onChange={(e) => setSex(e.target.value as Sex)}>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Weight (kg) — leave blank to test INSUFFICIENT DATA
            </label>
            <Input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="70"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Height (cm)</label>
            <Input
              type="number"
              step="0.1"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="170"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Serum Creatinine (mg/dL)
            </label>
            <Input
              type="number"
              step="0.01"
              value={serumCreatinineMgDl}
              onChange={(e) => setSerumCreatinineMgDl(e.target.value)}
              placeholder="1.0"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Child-Pugh Hepatic Class
            </label>
            <Select
              value={childPughClass}
              onChange={(e) => setChildPughClass(e.target.value as ChildPughClass)}
            >
              <option value="None">None (No Hepatic Impairment)</option>
              <option value="A">Class A (Mild)</option>
              <option value="B">Class B (Moderate)</option>
              <option value="C">Class C (Severe)</option>
              <option value="Unknown">Unknown (Triggers Data Warning)</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Allergies (comma-separated)
            </label>
            <Input
              value={allergiesText}
              onChange={(e) => setAllergiesText(e.target.value)}
              placeholder="Penicillin (Synthetic)"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Comorbidities (comma-separated)
            </label>
            <Input
              value={comorbiditiesText}
              onChange={(e) => setComorbiditiesText(e.target.value)}
              placeholder="CKD Stage 3b (Demo), Atrial Fibrillation"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Academic Case Notes
          </label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="teal" disabled={submitting}>
            {submitting ? 'Saving...' : initialPatient ? 'Save Changes' : 'Create Synthetic Patient'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

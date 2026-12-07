import { jsPDF } from 'jspdf';
import { UnifiedCDSResult } from '@/types/clinical';

function addWrappedText(
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight = 5.5
): number {
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  for (const line of lines) {
    if (y > 272) {
      doc.addPage();
      y = 20;
    }
    doc.text(line, x, y);
    y += lineHeight;
  }
  return y;
}

export function generateCDSPdfReport(cds: UnifiedCDSResult): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 15;
  const maxWidth = 180;
  let y = 18;

  // Header Banner
  doc.setFillColor(15, 39, 68);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('DOSEGEN — Personalized Dosing & PGx Academic Report', margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    `ACADEMIC PROTOTYPE | SYNTHETIC DEMO RECORD | Generated: ${new Date(cds.generatedAt).toLocaleString()}`,
    margin,
    21
  );

  y = 36;
  doc.setTextColor(15, 39, 68);

  // Safety Disclaimer Box
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(13, 148, 136);
  doc.rect(margin, y, maxWidth, 16, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CLINICAL SAFETY NOTICE (NON-PRESCRIBING)', margin + 3, y + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text(
    'This report uses synthetic demo data and simulated/reference algorithms for academic demonstration only. It does NOT constitute validated patient-specific prescribing instructions.',
    margin + 3,
    y + 10.5,
    { maxWidth: maxWidth - 6 }
  );
  y += 23;

  // 1. Patient Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('1. Synthetic Patient Summary', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  const ps = cds.patientSummary;
  y = addWrappedText(
    doc,
    `Patient: ${ps.fullName} (MRN: ${ps.mrn}) | Age: ${ps.ageYears} yrs | Sex: ${ps.sex}`,
    margin,
    y,
    maxWidth
  );
  y = addWrappedText(
    doc,
    `Weight: ${ps.weightKg ?? 'Missing'} kg | Height: ${ps.heightCm ?? 'Missing'} cm | Mosteller BSA: ${
      ps.bsaM2 ?? 'Insufficient Data'
    } m2 | Cockcroft-Gault CrCl: ${ps.crclMlMin ?? 'Insufficient Data'} mL/min | Child-Pugh: ${
      ps.childPughClass
    }`,
    margin,
    y,
    maxWidth
  );
  y += 4;

  // 2. Dose Assessment (Module A)
  doc.setTextColor(15, 39, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text(
    `2. Mathematical Dose Simulation (${cds.doseAssessment.simulationLabel})`,
    margin,
    y
  );
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  y = addWrappedText(
    doc,
    `Medication: ${cds.medication.genericName} (${cds.medication.drugClass}) | Status: ${cds.doseAssessment.status}`,
    margin,
    y,
    maxWidth
  );
  y = addWrappedText(doc, `Formula: ${cds.doseAssessment.formulaUsed}`, margin, y, maxWidth);
  for (const step of cds.doseAssessment.calculationProcess) {
    y = addWrappedText(doc, `  ${step}`, margin, y, maxWidth);
  }
  const resultDisplay =
    cds.doseAssessment.resultValue !== null
      ? `${cds.doseAssessment.resultValue} ${cds.doseAssessment.resultUnit}`
      : cds.doseAssessment.resultUnit;
  y = addWrappedText(doc, `Simulated Output: ${resultDisplay}`, margin, y, maxWidth);
  y += 4;

  // 3. Pharmacogenomic Findings (Module B)
  doc.setTextColor(15, 39, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('3. Pharmacogenomic Interpretation (Module B)', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  if (cds.pharmacogenomicFindings.length === 0) {
    y = addWrappedText(doc, 'No pharmacogenomic tests recorded for this synthetic profile.', margin, y, maxWidth);
  } else {
    for (const pgx of cds.pharmacogenomicFindings) {
      y = addWrappedText(
        doc,
        `• ${pgx.gene} [${pgx.diplotype}] -> ${pgx.predictedPhenotype} (${pgx.interpretationStatus})`,
        margin,
        y,
        maxWidth
      );
      y = addWrappedText(
        doc,
        `  Guideline Consideration: ${pgx.nonPrescribingConsideration}`,
        margin,
        y,
        maxWidth
      );
    }
  }
  y += 4;

  // 4. Safety Alerts
  doc.setTextColor(15, 39, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('4. Clinical Safety Alerts & Interactions', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  if (cds.safetyAlerts.length === 0) {
    y = addWrappedText(doc, 'No active safety alerts triggered for this assessment.', margin, y, maxWidth);
  } else {
    for (const alert of cds.safetyAlerts) {
      y = addWrappedText(
        doc,
        `[${alert.severity.toUpperCase()} / ${alert.category}] ${alert.title}: ${alert.message}`,
        margin,
        y,
        maxWidth
      );
    }
  }
  y += 4;

  // 5. Traceable Scientific References
  doc.setTextColor(15, 39, 68);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.text('5. Traceable Scientific References', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  for (const ref of cds.scientificReferences) {
    y = addWrappedText(
      doc,
      `[${ref.sourceOrg}] ${ref.title} — ${ref.authorsOrBody} (${ref.year}). ${ref.identifier}`,
      margin,
      y,
      maxWidth,
      4.8
    );
  }

  return doc;
}

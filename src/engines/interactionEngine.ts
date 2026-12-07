import { DRUG_INTERACTION_RULES } from '@/data/interactions';
import { MEDICATION_MAP } from '@/data/medications';
import { REFERENCE_MAP } from '@/data/references';
import { InteractionCheckFinding, InteractionSeverity } from '@/types/clinical';

const SEVERITY_ORDER: Record<InteractionSeverity, number> = {
  Contraindicated: 0,
  Major: 1,
  Moderate: 2,
  Minor: 3,
};

export function checkMedicationInteractions(medicationIds: string[]): InteractionCheckFinding[] {
  const uniqueIds = Array.from(new Set(medicationIds));
  const findings: InteractionCheckFinding[] = [];

  for (let i = 0; i < uniqueIds.length; i += 1) {
    for (let j = i + 1; j < uniqueIds.length; j += 1) {
      const a = uniqueIds[i];
      const b = uniqueIds[j];
      const matching = DRUG_INTERACTION_RULES.filter(
        (rule) =>
          (rule.drugAId === a && rule.drugBId === b) ||
          (rule.drugAId === b && rule.drugBId === a)
      );

      for (const rule of matching) {
        const drugA = MEDICATION_MAP[rule.drugAId];
        const drugB = MEDICATION_MAP[rule.drugBId];
        findings.push({
          ruleId: rule.id,
          drugAName: drugA?.genericName ?? rule.drugAId,
          drugBName: drugB?.genericName ?? rule.drugBId,
          severity: rule.severity,
          mechanism: rule.mechanism,
          clinicalEffect: rule.clinicalEffect,
          managementConsideration: rule.managementConsideration,
          reference: REFERENCE_MAP[rule.referenceId] ?? null,
        });
      }
    }
  }

  return findings.sort((x, y) => SEVERITY_ORDER[x.severity] - SEVERITY_ORDER[y.severity]);
}

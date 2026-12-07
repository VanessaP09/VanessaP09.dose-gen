import { Badge } from '@/components/ui/badge';
import { AlertSeverity, InteractionSeverity } from '@/types/clinical';

export function SimulationBadge({ label }: { label: string }) {
  if (label === 'INSUFFICIENT DATA') {
    return <Badge variant="warning">INSUFFICIENT DATA</Badge>;
  }
  if (label === 'GUIDELINE REFERENCE' || label === 'REFERENCE FORMULA') {
    return <Badge variant="teal">{label}</Badge>;
  }
  return <Badge variant="info">{label}</Badge>;
}

export function SeverityBadge({ severity }: { severity: AlertSeverity | InteractionSeverity }) {
  const normalized = severity.toLowerCase();
  if (normalized === 'critical' || normalized === 'contraindicated' || normalized === 'major') {
    return <Badge variant="critical">{severity.toUpperCase()}</Badge>;
  }
  if (normalized === 'warning' || normalized === 'moderate') {
    return <Badge variant="warning">{severity.toUpperCase()}</Badge>;
  }
  return <Badge variant="info">{severity.toUpperCase()}</Badge>;
}

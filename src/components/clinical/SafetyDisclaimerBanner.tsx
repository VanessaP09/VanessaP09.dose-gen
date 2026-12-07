import { ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function SafetyDisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div className="border-b border-amber-300/80 bg-amber-50 px-4 py-2 text-amber-950">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
          <span className="font-semibold">ACADEMIC PROTOTYPE — NOT FOR CLINICAL PRESCRIBING:</span>
          {!compact && (
            <span className="text-amber-900">
              Uses synthetic demo records &amp; simulated/reference algorithms. Never use outputs as real patient prescribing orders.
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="demo" className="text-[10px]">
            SYNTHETIC DATA ONLY
          </Badge>
          <Badge variant="warning" className="text-[10px]">
            SIMULATION / REFERENCE
          </Badge>
        </div>
      </div>
    </div>
  );
}

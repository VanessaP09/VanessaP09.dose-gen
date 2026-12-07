import * as React from 'react';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'warning' | 'critical' | 'teal';
  title?: string;
}

const variantClasses: Record<NonNullable<AlertProps['variant']>, string> = {
  info: 'border-blue-200 bg-blue-50/90 text-blue-950',
  warning: 'border-amber-300 bg-amber-50/90 text-amber-950',
  critical: 'border-rose-300 bg-rose-50/90 text-rose-950',
  teal: 'border-teal-200 bg-teal-50/90 text-teal-950',
};

export function Alert({
  variant = 'info',
  title,
  className,
  children,
  ...props
}: AlertProps) {
  const Icon =
    variant === 'critical'
      ? AlertCircle
      : variant === 'warning'
      ? AlertTriangle
      : Info;

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-xl border p-3.5 text-sm',
        variantClasses[variant],
        className
      )}
      {...props}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <div className="font-semibold leading-tight">{title}</div>}
        <div className="text-xs leading-relaxed opacity-95">{children}</div>
      </div>
    </div>
  );
}

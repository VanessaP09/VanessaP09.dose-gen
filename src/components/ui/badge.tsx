import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-navy-200 bg-navy-50 text-navy-900',
        teal: 'border-teal-200 bg-teal-50 text-teal-800',
        info: 'border-blue-200 bg-blue-50 text-blue-800',
        warning: 'border-amber-300 bg-amber-50 text-amber-900',
        critical: 'border-rose-300 bg-rose-50 text-rose-800',
        neutral: 'border-slate-200 bg-slate-100 text-slate-700',
        demo: 'border-indigo-300 bg-indigo-50 text-indigo-800',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

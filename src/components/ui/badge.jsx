import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-slate-200 bg-slate-100 text-slate-800',
        published: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        draft: 'border-amber-200 bg-amber-50 text-amber-700',
        closed: 'border-red-200 bg-red-50 text-red-700',
        accent: 'border-orange-200 bg-orange-50 text-[#EA580C]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

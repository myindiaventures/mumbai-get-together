import { cn } from '../../lib/utils';

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'flex h-12 w-full rounded-xl border border-surface-700 bg-surface-950 px-4 py-2 text-sm text-surface-100 outline-none transition placeholder:text-surface-600 focus-visible:border-success-green-400 focus-visible:ring-2 focus-visible:ring-success-green-400/20 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-critical-red-400',
        className,
      )}
      {...props}
    />
  );
}

import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-green-400 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-success-green-400 text-surface-950 hover:bg-success-green-300',
        outline: 'border border-surface-700 bg-surface-950 text-surface-100 hover:border-surface-500 hover:bg-surface-900',
        ghost: 'text-surface-300 hover:bg-surface-900 hover:text-surface-50',
      },
      size: {
        default: 'h-12 px-6 text-sm',
        sm: 'h-9 px-4 text-sm',
        lg: 'h-14 px-8 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export function Button({ className, variant, size, href, type, ...props }) {
  const Component = href ? 'a' : 'button';
  return (
    <Component
      className={cn(buttonVariants({ variant, size }), className)}
      {...(href ? { href } : { type: type || 'button' })}
      {...props}
    />
  );
}

export { buttonVariants };

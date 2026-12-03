import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '../../lib/utils';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export function PopoverContent({ className, align = 'start', sideOffset = 6, ...props }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={cn('z-[70] rounded-2xl border border-surface-700 bg-surface-900 p-3 text-surface-100 shadow-2xl outline-none', className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

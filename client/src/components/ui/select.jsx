import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Select({ id, name, value, onValueChange, options, placeholder, required, ariaInvalid, className, compact = false }) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange} name={name} required={required}>
      <SelectPrimitive.Trigger
        id={id}
        aria-invalid={ariaInvalid}
        className={cn(
          'inline-flex h-12 w-full items-center justify-between gap-2 rounded-xl border border-surface-700 bg-surface-950 px-3 text-left text-sm text-surface-100 outline-none transition focus:border-success-green-400 focus:ring-2 focus:ring-success-green-400/20 aria-[invalid=true]:border-critical-red-400',
          compact && 'w-20 shrink-0 px-2',
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon><ChevronDown className="size-4 shrink-0 text-surface-500" aria-hidden="true" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={6} className="z-[70] max-h-64 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-surface-700 bg-surface-900 p-1 text-surface-100 shadow-2xl">
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item key={option.value} value={option.value} className="relative flex min-h-10 cursor-pointer select-none items-center rounded-lg py-2 pl-3 pr-9 text-sm outline-none data-[highlighted]:bg-surface-800 data-[highlighted]:text-surface-50 data-[disabled]:pointer-events-none data-[disabled]:opacity-40">
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex items-center"><Check className="size-4 text-success-green-400" /></SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

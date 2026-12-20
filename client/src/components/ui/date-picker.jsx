import { useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { TZDate } from '@daypicker/react';
import { buttonVariants } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { cn } from '../../lib/utils';

const timeZone = 'Asia/Kolkata';

const fromDateInput = (value) => {
  if (!value) return undefined;
  const [year, month, day] = value.split('-').map(Number);
  return new TZDate(year, month - 1, day, timeZone);
};

const toDateInput = (date) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
const displayDate = new Intl.DateTimeFormat('en-IN', { timeZone, day: 'numeric', month: 'long', year: 'numeric' });

export function DatePicker({ id, name, value, onValueChange, maxValue, ariaInvalid }) {
  const [open, setOpen] = useState(false);
  const selected = fromDateInput(value);
  const maxDate = fromDateInput(maxValue);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          name={name}
          type="button"
          aria-label="Choose date of birth"
          aria-invalid={ariaInvalid}
          className={cn(buttonVariants({ variant: 'outline' }), 'h-12 w-full justify-between rounded-xl px-3 text-left font-normal aria-[invalid=true]:border-critical-red-400')}
        >
          <span className={cn('inline-flex items-center gap-2', !selected && 'text-surface-500')}>
            <CalendarDays className="size-4 text-surface-500" aria-hidden="true" />
            {selected ? displayDate.format(selected) : 'Choose your date of birth'}
          </span>
          <ChevronDown className="size-4 text-surface-500" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          startMonth={new TZDate(1900, 0, 1, timeZone)}
          endMonth={maxDate}
          defaultMonth={selected || maxDate}
          reverseYears
          selected={selected}
          onSelect={(date) => {
            if (!date) return;
            onValueChange(toDateInput(date));
            setOpen(false);
          }}
          disabled={maxDate ? { after: maxDate } : undefined}
          timeZone={timeZone}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}

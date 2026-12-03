import { DayPicker, getDefaultClassNames } from '@daypicker/react';
import { cn } from '../../lib/utils';

export function Calendar({ className, ...props }) {
  const defaults = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays
      className={cn('w-fit text-surface-100', className)}
      classNames={{
        ...defaults,
        root: cn(defaults.root, 'relative w-fit'),
        months: cn(defaults.months, 'flex'),
        month: cn(defaults.month, 'flex w-full flex-col gap-3'),
        month_caption: cn(defaults.month_caption, 'flex h-9 items-center justify-center'),
        dropdowns: cn(defaults.dropdowns, 'flex items-center gap-2'),
        dropdown_root: cn(defaults.dropdown_root, 'relative inline-flex items-center'),
        dropdown: cn(defaults.dropdown, 'h-8 cursor-pointer appearance-none rounded-lg border border-surface-700 bg-surface-950 px-2 pr-6 text-sm text-surface-100 outline-none transition hover:border-surface-500 focus:border-success-green-400 focus:ring-2 focus:ring-success-green-400/20'),
        months_dropdown: cn(defaults.months_dropdown, 'w-28'),
        years_dropdown: cn(defaults.years_dropdown, 'w-24'),
        caption_label: cn(defaults.caption_label, 'sr-only'),
        nav: cn(defaults.nav, 'absolute inset-x-0 top-0 flex h-9 items-center justify-between'),
        button_previous: cn(defaults.button_previous, 'inline-flex size-8 items-center justify-center rounded-lg text-surface-400 transition hover:bg-surface-800 hover:text-surface-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-green-400'),
        button_next: cn(defaults.button_next, 'inline-flex size-8 items-center justify-center rounded-lg text-surface-400 transition hover:bg-surface-800 hover:text-surface-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-green-400'),
        chevron: cn(defaults.chevron, 'size-4 fill-none stroke-current'),
        month_grid: cn(defaults.month_grid, 'w-full border-collapse'),
        weekdays: cn(defaults.weekdays, 'flex w-full'),
        weekday: cn(defaults.weekday, 'w-9 text-center text-xs font-medium text-surface-500'),
        weeks: cn(defaults.weeks, 'flex flex-col gap-1'),
        week: cn(defaults.week, 'mt-1 flex w-full'),
        day: cn(defaults.day, 'relative size-9 p-0 text-center text-sm'),
        day_button: cn(defaults.day_button, 'inline-flex size-9 items-center justify-center rounded-lg text-sm text-surface-300 outline-none transition hover:bg-surface-800 hover:text-surface-50 focus-visible:ring-2 focus-visible:ring-success-green-400'),
        today: cn(defaults.today, '[&>button]:border [&>button]:border-success-green-400 [&>button]:text-success-green-300'),
        selected: cn(defaults.selected, '[&>button]:bg-success-green-400 [&>button]:font-semibold [&>button]:text-surface-950 [&>button]:hover:bg-success-green-300 [&>button]:hover:text-surface-950'),
        outside: cn(defaults.outside, '[&>button]:text-surface-700'),
        disabled: cn(defaults.disabled, '[&>button]:cursor-not-allowed [&>button]:opacity-30'),
        hidden: cn(defaults.hidden, 'invisible'),
      }}
      {...props}
    />
  );
}

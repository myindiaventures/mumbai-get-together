import { ArrowUpRight, CalendarDays, Clock3, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonVariants } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { cn } from '../../lib/utils';

const dateFormatter = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
const currencyFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function isEventExpired(event, now = Date.now()) {
  const dateText = typeof event.date === 'string' ? event.date.slice(0, 10) : '';
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText);
  const startTime = String(event.time || '').trim().split(/\s*[-–—]\s*/)[0];
  const timeParts = /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i.exec(startTime);
  if (!dateParts || !timeParts) return true;

  const [, yearText, monthText, dayText] = dateParts;
  const [, hourText, minuteText, meridiem] = timeParts;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (calendarDate.getUTCFullYear() !== year || calendarDate.getUTCMonth() !== month - 1 || calendarDate.getUTCDate() !== day || minute > 59) return true;

  let hour24 = hour;
  if (meridiem) {
    if (hour < 1 || hour > 12) return true;
    hour24 = hour % 12 + (meridiem.toUpperCase() === 'PM' ? 12 : 0);
  } else if (hour > 23) {
    return true;
  }

  // Event date/time values are Mumbai local time (UTC+05:30).
  const eventTimestamp = Date.UTC(year, month - 1, day, hour24, minute) - (5 * 60 + 30) * 60 * 1000;
  return eventTimestamp <= now;
}

export function formatEventDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date to be announced' : dateFormatter.format(date);
}

export function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : 'Price to be announced';
}

export default function EventCard({ event }) {
  const eventId = event.eventId || event._id;
  const price = Number(event.discountedPrice ?? event.sellingPrice);
  const sellingPrice = Number(event.sellingPrice);
  const processingFee = event.isPaid ? Number(event.processingFee || 0) : 0;

  return (
    <Card className="group overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-surface-600 hover:bg-surface-900">
      <div className="relative flex min-h-48 items-end overflow-hidden bg-gradient-to-br from-success-green-900 via-surface-900 to-surface-950 p-6">
        <div aria-hidden="true" className="absolute -right-8 -top-16 size-52 rounded-full border border-success-green-400/20" />
        <div aria-hidden="true" className="absolute -right-2 -top-10 size-40 rounded-full border border-success-green-400/20" />
        <span className="relative inline-flex items-center gap-2 rounded-full border border-surface-700 bg-surface-950/70 px-3 py-1.5 text-xs font-medium text-surface-200">
          <CalendarDays className="size-3.5 text-success-green-400" aria-hidden="true" /> {formatEventDate(event.date)}
        </span>
      </div>
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <h2 id={`event-${eventId}`} className="min-w-0 flex-1 text-xl font-semibold leading-snug text-surface-50">{event.title}</h2>
          <div className="ml-auto shrink-0 text-right">
            <p className="text-sm font-semibold text-success-green-300">{formatPrice(price + processingFee)}</p>
            {Number.isFinite(sellingPrice) && Number.isFinite(price) && sellingPrice > price && <p className="mt-0.5 text-xs text-surface-500 line-through">{formatPrice(sellingPrice)}</p>}
          </div>
        </div>
        <p className="mt-3 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-surface-400">{event.description}</p>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-surface-500">
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-success-green-400" aria-hidden="true" />{event.venue || 'Mumbai'}</span>
          {event.time && <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5 text-success-green-400" aria-hidden="true" />{event.time}</span>}
        </div>
        <Link
          to={`/event/${encodeURIComponent(eventId)}`}
          aria-labelledby={`event-${eventId}`}
          className={cn(buttonVariants({ size: 'default' }), 'mt-6 w-full')}
        >
          Join <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

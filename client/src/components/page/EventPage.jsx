import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Clock3, LoaderCircle, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getEvent } from '../../actions/events';
import { formatEventDate, formatPrice } from '../section/EventCard';
import EventForm from '../section/EventForm';
import Footer from '../section/Footer';
import Header from '../section/Header';

export default function EventPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getEvent(eventId)
      .then((item) => {
        if (!active) return;
        if (!item) setError('We could not find that event. It may have been removed.');
        else setEvent(item);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'We could not load this event. Please try again.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [eventId]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 pb-8 pt-20 sm:px-8 sm:pb-12 sm:pt-24">
        <Link to="/events" className="inline-flex items-center gap-2 text-sm text-surface-500 transition hover:text-surface-200"><ArrowLeft className="size-4" /> All events</Link>
        {loading && <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-surface-400"><LoaderCircle className="size-5 animate-spin text-success-green-400" /> Opening event…</div>}
        {!loading && error && <section className="mx-auto mt-16 max-w-xl rounded-3xl border border-surface-800 bg-surface-900 p-8 text-center">
          <h1 className="text-2xl font-semibold text-surface-50">Event unavailable</h1>
          <p className="mt-3 text-sm text-surface-400" role="alert">{error}</p>
          <Link to="/events" className="mt-6 inline-block text-sm font-medium text-success-green-400 hover:text-success-green-300">Browse all events</Link>
        </section>}
        {!loading && !error && event && <>
          <section className="relative isolate mt-8 overflow-hidden rounded-3xl border border-surface-800 bg-gradient-to-br from-success-green-950 via-surface-900 to-surface-950 p-6 sm:p-10">
            <div aria-hidden="true" className="absolute -right-20 -top-36 -z-10 size-96 rounded-full border border-success-green-400/15" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Mumbai Get Together event</p>
            <h1 className="mt-4 max-w-4xl text-3xl font-semibold tracking-tight text-surface-50 sm:text-5xl">{event.title}</h1>
            <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-surface-300 sm:text-base">{event.description}</p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-sm text-surface-300">
              <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-success-green-400" />{formatEventDate(event.date)}</span>
              {event.time && <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-success-green-400" />{event.time}</span>}
              <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-success-green-400" />{event.venue}</span>
            </div>
            <p className="mt-8 text-2xl font-semibold text-success-green-300">{formatPrice((event.discountedPrice ?? event.sellingPrice) + (event.isPaid ? event.processingFee || 0 : 0))} <span className="text-sm font-normal text-surface-500">per person</span></p>
            {event.isPaid && event.processingFee > 0 && <p className="mt-1 text-sm text-surface-400">{formatPrice(event.discountedPrice)} entry + {formatPrice(event.processingFee)} processing fee</p>}
          </section>
          <div className="mx-auto mt-8 max-w-3xl pb-10">
            <EventForm key={event.eventId} event={event} />
          </div>
        </>}
      </main>
      <Footer />
    </div>
  );
}

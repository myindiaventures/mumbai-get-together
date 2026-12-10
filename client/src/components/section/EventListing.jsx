import { useEffect, useState } from 'react';
import { LoaderCircle, RotateCw } from 'lucide-react';
import { getEvents } from '../../actions/events';
import { Button } from '../ui/button';
import EventCard, { isEventExpired } from './EventCard';

export default function EventListing({ searchTerm = '' }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getEvents()
      .then((items) => { if (active) setEvents(Array.isArray(items) ? items : []); })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'We could not load events right now. Please try again.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshIndex]);

  const upcomingEvents = events.filter((event) => !isEventExpired(event));
  const normalizedQuery = searchTerm.trim().toLocaleLowerCase();
  const filteredEvents = normalizedQuery
    ? upcomingEvents.filter((event) => [event.title, event.description, event.venue, event.time].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery)))
    : upcomingEvents;

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14" aria-labelledby="events-list-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="events-list-title" className="mt-2 text-3xl font-semibold tracking-tight text-surface-50 sm:text-4xl">Upcoming events</h2>
        </div>
        {!loading && !error && <p className="text-sm text-surface-500">{filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}</p>}
      </div>

      {loading && <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-surface-400"><LoaderCircle className="size-5 animate-spin text-success-green-400" /> Loading events…</div>}
      {error && <div className="rounded-2xl border border-critical-red-800 bg-critical-red-950/40 p-6 text-center">
        <p className="text-sm text-critical-red-200" role="alert">{error}</p>
        <Button className="mt-4" variant="outline" onClick={() => setRefreshIndex((index) => index + 1)}><RotateCw className="size-4" /> Try again</Button>
      </div>}
      {!loading && !error && events.length === 0 && <div className="rounded-3xl border border-dashed border-surface-700 bg-surface-900/40 px-6 py-16 text-center">
        <p className="text-lg font-medium text-surface-200">No events are listed just yet.</p>
        <p className="mt-2 text-sm text-surface-500">Check back soon. Something good is being planned.</p>
      </div>}
      {!loading && !error && events.length > 0 && upcomingEvents.length === 0 && <div className="rounded-3xl border border-dashed border-surface-700 bg-surface-900/40 px-6 py-16 text-center">
        <p className="text-lg font-medium text-surface-200">No upcoming events right now.</p>
        <p className="mt-2 text-sm text-surface-500">Check back soon. Something good is being planned.</p>
      </div>}
      {!loading && !error && upcomingEvents.length > 0 && filteredEvents.length === 0 && <div className="rounded-3xl border border-surface-800 bg-surface-900/40 px-6 py-12 text-center text-sm text-surface-400">No events match “{searchTerm}”.</div>}
      {!loading && !error && filteredEvents.length > 0 && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEvents.map((event) => <EventCard key={event.eventId || event._id} event={event} />)}
      </div>}
    </section>
  );
}

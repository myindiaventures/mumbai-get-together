import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import EventListing from '../section/EventListing';
import Footer from '../section/Footer';
import Header from '../section/Header';
import { Input } from '../ui/input';

export default function EventsPage() {
  const [query, setQuery] = useState('');

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="flex-1 pt-16">
        <section className="border-b border-surface-800 px-5 pb-6 pt-7 sm:px-8 sm:pb-8 sm:pt-9">
          <div className="mx-auto max-w-7xl">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-surface-500 transition hover:text-surface-200"><ArrowLeft className="size-4" /> Back to home</Link>
            <div className="relative mt-7 max-w-2xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-surface-500" aria-hidden="true" />
              <Input
                aria-label="Search events"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search events"
                className="h-12 rounded-full pl-11 pr-5"
              />
            </div>
          </div>
        </section>
        <EventListing searchTerm={query} />
      </main>
      <Footer />
    </div>
  );
}

import { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { readPendingHostedCheckout, readThankYouName } from '../../lib/bookingStorage';
import Footer from '../section/Footer';
import Header from '../section/Header';

const whatsappGroupUrl = import.meta.env.VITE_WHATSAPP_GROUP_URL || 'https://chat.whatsapp.com/BOBEPw427mB1MTfU7yqrXG?s=sh&p=a&mlu=4&ilr=4';

export default function PaymentReturnPage() {
  const [pendingCheckout] = useState(() => readPendingHostedCheckout());
  const [name] = useState(() => pendingCheckout?.name || readThankYouName());
  const { search } = useLocation();
  if (pendingCheckout?.bookingId && pendingCheckout.eventId) {
    return <Navigate to={`/event/${encodeURIComponent(pendingCheckout.eventId)}/q${search}`} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-5 py-20 sm:px-8">
        <div className="mx-auto w-full max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-success-green-400">Mumbai Get Together</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-surface-50 sm:text-6xl">Thank you{name ? `, ${name}` : ''}!</h1>
          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-surface-400">We’re glad you’re joining us. Stay connected with the community for event updates and what’s coming next.</p>

          <section className="mt-10 rounded-3xl border border-surface-800 bg-surface-900 p-6 text-left sm:p-8" aria-labelledby="whatsapp-title">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="whatsapp-title" className="text-lg font-semibold text-surface-50">Join our WhatsApp community</h2>
                <p className="mt-2 text-sm leading-6 text-surface-400">Stay updated with event news, announcements and community updates.</p>
              </div>
              <a href={whatsappGroupUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-success-green-400 px-5 text-sm font-semibold text-surface-950 transition hover:bg-success-green-300">
                <MessageCircle className="size-4" aria-hidden="true" /> Join group <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

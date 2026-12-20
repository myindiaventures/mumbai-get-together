import { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowUpRight, Download, LoaderCircle, MapPin, MessageCircle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { getBooking } from '../../actions/bookings';
import { getEvent } from '../../actions/events';
import { formatEventDate, formatPrice } from '../section/EventCard';
import Footer from '../section/Footer';
import Header from '../section/Header';
import RazorpayPaymentButton from '../section/RazorpayPaymentButton';

const whatsappGroupUrl = import.meta.env.VITE_WHATSAPP_GROUP_URL || 'https://chat.whatsapp.com/BOBEPw427mB1MTfU7yqrXG?s=sh&p=a&mlu=4&ilr=4';

export default function BookingTicketPage() {
  const { bookingId } = useParams();
  const [view, setView] = useState({ bookingId: '', loading: true, error: '', booking: null, event: null });
  const [downloadError, setDownloadError] = useState('');
  const ticketRef = useRef(null);
  const currentView = view.bookingId === bookingId ? view : null;
  const loading = !currentView || currentView.loading;
  const booking = currentView?.booking;
  const event = currentView?.event;
  const error = currentView?.error;
  const paymentRequired = Boolean(booking?.paymentRequired || (event?.isPaid && booking?.status === 'awaiting_payment'));
  const paymentPending = paymentRequired && booking?.status !== 'paid';
  const payableAmount = Number.isFinite(booking?.paymentAmount) ? booking.paymentAmount / 100 : (event?.discountedPrice ?? event?.sellingPrice ?? 0) + (event?.processingFee || 0);
  const bookingUrl = booking?.bookingId
    ? new URL(`/booking/${encodeURIComponent(booking.bookingId)}`, window.location.origin).toString()
    : '';

  useEffect(() => {
    let active = true;
    getBooking(bookingId)
      .then(async (bookingData) => {
        if (!bookingData.bookingId) throw new Error('The booking service did not return a booking ID.');
        if (!['confirmed', 'paid', 'awaiting_payment'].includes(bookingData.status)) throw new Error('This booking is unavailable. Please contact support.');
        const eventData = await getEvent(bookingData.eventId);
        return { booking: bookingData, event: eventData };
      })
      .then(({ booking: bookingData, event: eventData }) => {
        if (active) setView({ bookingId, loading: false, error: '', booking: bookingData, event: eventData });
      })
      .catch((requestError) => {
        if (active) setView({ bookingId, loading: false, error: requestError.response?.data?.message || requestError.message || 'We could not load this booking.', booking: null, event: null });
      });
    return () => { active = false; };
  }, [bookingId]);

  const downloadTicket = async () => {
    if (!ticketRef.current || !booking?.bookingId) return;
    setDownloadError('');
    try {
      const image = await toPng(ticketRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: '#282828' });
      const link = document.createElement('a');
      link.download = `mgt-ticket-${booking.bookingId}.png`;
      link.href = image;
      link.click();
    } catch {
      setDownloadError('Ticket download failed. Please take a screenshot of your ticket instead.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-5 pb-16 pt-28 sm:px-8 sm:pt-32">
        <div className="w-full max-w-2xl">
          {loading && <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-surface-400"><LoaderCircle className="size-5 animate-spin text-success-green-400" /> Loading your booking from the server…</div>}
          {!loading && error && <section className="rounded-3xl border border-critical-red-800 bg-surface-900 p-6 text-center sm:p-8">
            <h1 className="text-2xl font-semibold text-surface-50">Ticket unavailable</h1>
            <p className="mt-3 text-sm leading-6 text-surface-300" role="alert">{error}</p>
            <p className="mt-4 break-all text-xs text-surface-500">Booking ID: {bookingId}</p>
          </section>}
          {!loading && !error && booking?.bookingId && event && <>
            <div className="mb-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-success-green-400">{paymentPending ? 'Registration saved' : 'Booking confirmed'}</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-surface-50 sm:text-4xl">Thank you, {booking.name}!</h1>
              <p className="mt-3 text-sm leading-6 text-surface-400">{paymentPending ? 'Your ticket is ready. Entry is subject to manual payment verification.' : 'Keep this ticket ready when you join the event.'}</p>
            </div>

            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-surface-50">Your event ticket</h2>
              <button type="button" onClick={downloadTicket} aria-label="Download ticket as PNG" title="Download ticket as PNG" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-surface-700 bg-surface-900 text-surface-100 transition hover:border-success-green-400/60 hover:text-success-green-300">
                <Download className="size-4" aria-hidden="true" />
              </button>
            </div>
            {downloadError && <p className="mb-3 text-sm text-critical-red-300" role="alert">{downloadError}</p>}

            <article ref={ticketRef} className="overflow-hidden rounded-3xl border border-surface-700 bg-surface-900 p-5 shadow-2xl shadow-black/20 sm:p-8">
              <div className="border-b border-dashed border-surface-700 pb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Mumbai Get Together</p>
                <h3 className="mt-3 text-2xl font-semibold text-surface-50">{event.title || booking.eventTitle}</h3>
                <div className="mt-4 grid gap-3 text-sm text-surface-300 sm:grid-cols-2">
                  <p><span className="block text-xs uppercase tracking-wide text-surface-500">Joining date &amp; time</span><span className="mt-1 block">{formatEventDate(event.date)}{event.time ? ` · ${event.time}` : ''}</span></p>
                  <p><span className="block text-xs uppercase tracking-wide text-surface-500">Venue</span><span className="mt-1 inline-flex items-center gap-2"><MapPin className="size-4 shrink-0 text-success-green-400" />{event.venue}</span></p>
                  <p className="sm:col-span-2"><span className="block text-xs uppercase tracking-wide text-surface-500">Location</span><span className="mt-1 block">{event.location || event.venue}</span></p>
                </div>
              </div>
              <div className="grid gap-6 pt-6 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-4">
                  <div><p className="text-xs uppercase tracking-wide text-surface-500">Attendee</p><p className="mt-1 text-lg font-semibold text-surface-50">{booking.name}</p></div>
                  <div><p className="text-xs uppercase tracking-wide text-surface-500">Phone</p><p className="mt-1 text-sm text-surface-200">+91 {booking.contact}</p></div>
                  <div><p className="text-xs uppercase tracking-wide text-surface-500">Email</p><p className="mt-1 break-all text-sm text-surface-200">{booking.email}</p></div>
                  {paymentRequired && <div><p className="text-xs uppercase tracking-wide text-surface-500">Payment</p><p className={`mt-1 text-sm ${paymentPending ? 'text-amber-300' : 'text-success-green-300'}`}>{paymentPending ? `Verification pending · ${formatPrice(payableAmount)}` : `Paid ${formatPrice(payableAmount)}`}</p></div>}
                  <div><p className="text-xs uppercase tracking-wide text-surface-500">Booking ID</p><p className="mt-1 break-all font-mono text-xs text-surface-300">{booking.bookingId}</p></div>
                </div>
                <div className="mx-auto rounded-2xl bg-white p-3">
                  <QRCodeSVG value={bookingUrl} size={176} level="H" includeMargin />
                </div>
              </div>
              {paymentRequired && <p className="mt-6 border-t border-dashed border-surface-700 pt-4 text-sm text-surface-300">Payment will be verified manually by the organisers. Keep the Razorpay payment receipt sent to your email ready for verification at entry.</p>}
              {event.rules?.length > 0 && <div className="mt-6 border-t border-dashed border-surface-700 pt-4 text-sm text-surface-300"><p className="mb-2 font-semibold">Event rules</p><ul className="list-disc space-y-1 pl-5">{event.rules.map(rule => <li key={rule}>{rule}</li>)}</ul></div>}
            </article>

            {paymentPending && <section className="mt-6 rounded-3xl border border-surface-800 bg-surface-900 p-5 sm:p-7">
              <h2 className="text-lg font-semibold text-surface-50">Complete your payment</h2>
              <p className="mt-2 text-sm leading-6 text-surface-300"><strong>Only pay if you have not already completed payment.</strong> If you have paid, please keep your emailed Razorpay receipt for manual verification.</p>
              <p className="my-4 text-sm text-surface-400">Amount payable: {formatPrice(payableAmount)}. Use your registered email address and mobile number.</p>
              <RazorpayPaymentButton key={event.razorpayPaymentButtonId} buttonId={event.razorpayPaymentButtonId} booking={booking} />
            </section>}

            <section className="mt-6 rounded-3xl border border-surface-800 bg-surface-900 p-5 sm:p-7" aria-labelledby="whatsapp-title">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 id="whatsapp-title" className="text-lg font-semibold text-surface-50">Join our WhatsApp community</h2>
                  <p className="mt-2 text-sm leading-6 text-surface-400">Stay updated with event news and community announcements.</p>
                </div>
                <a href={whatsappGroupUrl} target="_blank" rel="noreferrer" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-success-green-400 px-5 text-sm font-semibold text-surface-950 transition hover:bg-success-green-300">
                  <MessageCircle className="size-4" aria-hidden="true" /> Join group <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </section>
          </>}
        </div>
      </main>
      <Footer />
    </div>
  );
}

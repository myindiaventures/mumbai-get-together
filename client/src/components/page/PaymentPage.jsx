import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, BadgeCheck, CalendarDays, Check, CircleAlert, Clock3, Download, LoaderCircle, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getBookingStatus } from '../../actions/bookings';
import { createPaymentOrder, verifyPayment } from '../../actions/payments';
import { clearBookingDetails, readCheckoutDetails, readSavedTicket, saveTicket } from '../../lib/bookingStorage';
import { downloadTicketCard } from '../../lib/ticketDownload';
import { formatEventDate, formatPrice } from '../section/EventCard';
import Footer from '../section/Footer';
import Header from '../section/Header';
import { Button } from '../ui/button';

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

export default function PaymentPage() {
  const { bookingId } = useParams();
  const location = useLocation();
  const checkout = useMemo(() => location.state?.checkout || readCheckoutDetails(bookingId), [location.state, bookingId]);
  const [ticket, setTicket] = useState(() => readSavedTicket(bookingId));
  const [order, setOrder] = useState(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setTicket(readSavedTicket(bookingId));
    setOrder(null);
    setError('');
  }, [bookingId]);

  useEffect(() => {
    if (!checkout?.bookingId || ticket) return undefined;
    let active = true;
    setLoadingOrder(true);
    setError('');
    createPaymentOrder(checkout.bookingId)
      .then((createdOrder) => { if (active) setOrder(createdOrder); })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'We could not prepare your payment. Please try again.');
      })
      .finally(() => { if (active) setLoadingOrder(false); });
    return () => { active = false; };
  }, [checkout, ticket]);

  const confirmTicket = async () => {
    const ticketUrl = new URL(`/payment/${encodeURIComponent(bookingId)}`, window.location.origin).toString();
    const qrDataUrl = await QRCode.toDataURL(ticketUrl, { errorCorrectionLevel: 'H', margin: 1, width: 320 });
    const confirmedTicket = {
      bookingId,
      ticketUrl,
      qrDataUrl,
      event: checkout.event,
      profile: { name: checkout.profile?.name, email: checkout.profile?.email },
      confirmedAt: new Date().toISOString(),
    };
    saveTicket(bookingId, confirmedTicket);
    clearBookingDetails(bookingId, checkout.event?.eventId);
    setTicket(confirmedTicket);
    setError('');
  };

  const waitForConfirmation = async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await wait(1500);
      const current = await getBookingStatus(bookingId);
      if (current.status === 'confirmed' && current.payment?.status === 'captured') return true;
    }
    return false;
  };

  const handleCheckoutSuccess = async (response) => {
    setProcessingPayment(true);
    setError('');
    try {
      const result = await verifyPayment(response);
      if (result.success && result.data?.status === 'confirmed') {
        await confirmTicket();
        return;
      }
      if (result.status === 'payment_pending' && await waitForConfirmation()) {
        await confirmTicket();
        return;
      }
      setError('Your payment is still being confirmed. Use “Check payment status” in a moment; do not pay again.');
    } catch (requestError) {
      try {
        if (await waitForConfirmation()) {
          await confirmTicket();
          return;
        }
      } catch {
        // Keep the verification error below if the status endpoint is temporarily unavailable.
      }
      setError(requestError.response?.data?.message || 'We could not verify the payment yet. Please check the status before retrying payment.');
    } finally {
      setProcessingPayment(false);
    }
  };

  const checkPaymentStatus = async () => {
    setProcessingPayment(true);
    setError('');
    try {
      const current = await getBookingStatus(bookingId);
      if (current.status === 'confirmed' && current.payment?.status === 'captured') await confirmTicket();
      else setError('Payment is not confirmed yet. Please wait a moment and check again.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'We could not check the payment status. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };

  const openCheckout = () => {
    if (!order?.keyId || !order?.order?.id || !window.Razorpay) {
      setError('Secure checkout is unavailable right now. Please refresh and try again.');
      return;
    }

    setError('');
    const checkoutInstance = new window.Razorpay({
      key: order.keyId,
      amount: order.order.amount,
      currency: order.order.currency,
      name: 'Mumbai Get Together',
      description: checkout.event.title,
      order_id: order.order.id,
      prefill: {
        name: checkout.profile.name,
        email: checkout.profile.email,
        contact: checkout.profile.contact,
      },
      notes: { bookingId },
      modal: { ondismiss: () => setError('Checkout was closed before payment was completed. You can try again when ready.') },
      handler: handleCheckoutSuccess,
    });
    checkoutInstance.on('payment.failed', (response) => {
      setError(response.error?.description || 'Payment did not complete. Please try again or use another payment method.');
    });
    checkoutInstance.open();
  };

  const amountToPay = order?.order?.amount ? order.order.amount / 100 : checkout?.event?.amountInRupees;

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pb-8 pt-20 sm:px-8 sm:pb-12 sm:pt-24">
        <Link to={checkout?.event?.eventId ? `/event/${encodeURIComponent(checkout.event.eventId)}` : '/events'} className="inline-flex items-center gap-2 text-sm text-surface-500 transition hover:text-surface-200"><ArrowLeft className="size-4" /> Back to event</Link>
        {ticket ? (
          <>
            <section className="mx-auto mt-10 max-w-3xl text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-success-green-400 text-surface-950"><BadgeCheck className="size-7" /></span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Booking confirmed</p>
              <h1 className="mt-2 text-3xl font-semibold text-surface-50">You’re in, {ticket.profile?.name?.split(' ')[0] || 'friend'}.</h1>
              <p className="mt-3 text-sm leading-6 text-surface-400">Keep this ticket ready for event check-in.</p>
            </section>

            <section className="relative mx-auto mt-7 max-w-3xl rounded-3xl border border-success-green-700 bg-surface-900 p-5 pt-20 sm:p-8 sm:pt-20" aria-label="Event ticket">
              <Button className="absolute right-4 top-4 sm:right-6 sm:top-6" size="sm" onClick={() => downloadTicketCard(ticket).catch((downloadError) => setError(downloadError.message || 'Ticket download failed.'))}>
                <Download className="size-4" /> Download ticket
              </Button>
              <div className="grid gap-7 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-success-green-400">Event</p>
                  <h2 className="mt-2 text-2xl font-semibold leading-tight text-surface-50">{ticket.event?.title || 'Event ticket'}</h2>
                  <div className="mt-5 space-y-3 text-sm text-surface-300">
                    {ticket.event?.date && <p className="inline-flex items-center gap-2"><CalendarDays className="size-4 shrink-0 text-success-green-400" />{formatEventDate(ticket.event.date)}</p>}
                    <p className="flex items-start gap-2"><Clock3 className="mt-0.5 size-4 shrink-0 text-success-green-400" />{ticket.event?.time || 'Time to be announced'}</p>
                    <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-success-green-400" /><span><span className="text-surface-500">Venue:</span> {ticket.event?.venue || 'To be announced'}</span></p>
                    <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-success-green-400" /><span><span className="text-surface-500">Location:</span> {ticket.event?.location || ticket.event?.venue || 'To be announced'}</span></p>
                  </div>

                  <div className="mt-6 border-t border-surface-800 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-surface-500">Attendee</p>
                    <p className="mt-2 text-lg font-medium text-surface-100">{ticket.profile?.name}</p>
                    <p className="mt-1 break-all text-sm text-surface-400">{ticket.profile?.email}</p>
                    <p className="mt-4 text-xs text-surface-500">Booking ID <span className="ml-1 break-all font-mono text-surface-300">{ticket.bookingId}</span></p>
                  </div>
                </div>

                <div className="mx-auto w-fit rounded-2xl bg-white p-3 sm:mx-0">
                  <img src={ticket.qrDataUrl} alt={`Ticket QR code for ${ticket.event?.title || 'event'} booking ${ticket.bookingId}`} className="size-52 sm:size-56" />
                </div>
              </div>
            </section>

            <section className="mx-auto mt-7 max-w-3xl rounded-3xl border border-surface-800 bg-surface-900/70 p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-surface-100">Join our WhatsApp group</h2>
                  <p className="mt-1 text-sm text-surface-400">Stay updated with event news and community updates.</p>
                </div>
                {import.meta.env.VITE_WHATSAPP_GROUP_URL ? (
                  <a href={import.meta.env.VITE_WHATSAPP_GROUP_URL} target="_blank" rel="noreferrer" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-success-green-400 px-5 text-sm font-medium text-surface-950 transition hover:bg-success-green-300"><MessageCircle className="size-4" /> Join WhatsApp group</a>
                ) : (
                  <button type="button" disabled title="WhatsApp invite link will be added soon" className="inline-flex h-11 shrink-0 cursor-not-allowed items-center justify-center gap-2 rounded-full bg-success-green-400/40 px-5 text-sm font-medium text-surface-300"><MessageCircle className="size-4" /> Invite link coming soon</button>
                )}
              </div>
            </section>
            {error && <p className="mx-auto mt-5 max-w-3xl rounded-2xl border border-warning-orange-800 bg-warning-orange-950/40 p-4 text-sm text-warning-orange-200" role="alert">{error}</p>}
          </>
        ) : !checkout ? (
          <section className="mx-auto mt-16 max-w-xl rounded-3xl border border-surface-800 bg-surface-900 p-8 text-center">
            <CircleAlert className="mx-auto size-8 text-warning-orange-400" />
            <h1 className="mt-4 text-2xl font-semibold text-surface-50">Checkout details unavailable</h1>
            <p className="mt-3 text-sm leading-6 text-surface-400">This booking’s details are no longer available in this browser tab. Return to the event page and submit the form again to continue.</p>
            <Link to="/events" className="mt-6 inline-block text-sm font-medium text-success-green-400 hover:text-success-green-300">Browse events</Link>
          </section>
        ) : (
          <>
            <div className="mt-9">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Almost there</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-surface-50 sm:text-4xl">Review & pay</h1>
            </div>

            <section className="mt-6 overflow-hidden rounded-3xl border border-surface-800 bg-surface-900">
              <div className="bg-gradient-to-r from-success-green-950 to-surface-900 p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-success-green-400">Your event</p>
                <h2 className="mt-3 text-2xl font-semibold text-surface-50 sm:text-3xl">{checkout.event.title}</h2>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-surface-300">
                  {checkout.event.date && <span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-success-green-400" />{formatEventDate(checkout.event.date)}</span>}
                  {checkout.event.time && <span className="inline-flex items-center gap-2"><Clock3 className="size-4 text-success-green-400" />{checkout.event.time}</span>}
                  {checkout.event.venue && <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-success-green-400" />{checkout.event.venue}</span>}
                </div>
              </div>

              <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto] md:items-end">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-surface-500">Booking for</h3>
                  <p className="mt-3 text-lg font-medium text-surface-100">{checkout.profile.name}</p>
                  <p className="mt-1 text-sm text-surface-400">{checkout.profile.email}</p>
                  <p className="mt-1 text-sm text-surface-400">+91 {checkout.profile.contact}</p>
                  <p className="mt-5 inline-flex items-center gap-2 text-xs text-surface-500"><ShieldCheck className="size-4 text-success-green-400" />Secure checkout powered by Razorpay</p>
                </div>
                <div className="md:min-w-52 md:text-right">
                  <p className="text-xs uppercase tracking-[0.18em] text-surface-500">Total</p>
                  <p className="mt-1 text-3xl font-semibold text-surface-50">{formatPrice(amountToPay)}</p>
                  <Button className="mt-5 w-full md:w-auto" size="lg" onClick={openCheckout} disabled={!order || loadingOrder || processingPayment || Boolean(error && !order)}>
                    {loadingOrder ? <><LoaderCircle className="size-4 animate-spin" /> Preparing payment…</> : processingPayment ? <><LoaderCircle className="size-4 animate-spin" /> Confirming…</> : <>Pay {formatPrice(amountToPay)} <Check className="size-4" /></>}
                  </Button>
                </div>
              </div>
            </section>

            {error && <p className="mt-5 rounded-2xl border border-warning-orange-800 bg-warning-orange-950/40 p-4 text-sm leading-6 text-warning-orange-200" role="alert">{error}</p>}
            {error && !processingPayment && <div className="mt-3 flex flex-wrap gap-3">
              {order && <Button variant="outline" onClick={checkPaymentStatus}>Check payment status</Button>}
              {!order && <Button variant="outline" onClick={() => window.location.reload()}>Retry order setup</Button>}
            </div>}
            <p className="mx-auto mt-5 max-w-2xl text-center text-xs leading-5 text-surface-600">Your booking is confirmed after payment verification. Do not refresh or close checkout until Razorpay has responded.</p>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

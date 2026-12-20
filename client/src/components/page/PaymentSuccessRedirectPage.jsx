import { useEffect, useState } from 'react';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { confirmBookingPayment } from '../../actions/bookings';
import { clearBookingDetails, readPendingHostedCheckout } from '../../lib/bookingStorage';
import { useBookingPaymentStatus } from '../../lib/useBookingPaymentStatus';
import Footer from '../section/Footer';
import Header from '../section/Header';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export default function PaymentSuccessRedirectPage() {
  const { eventId } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const returnedStatus = params.get('success');
  const successFlag = returnedStatus !== 'false';
  const [pendingCheckout] = useState(() => readPendingHostedCheckout());
  const hasMatchingBooking = Boolean(pendingCheckout?.bookingId && pendingCheckout.eventId === eventId);
  useBookingPaymentStatus(hasMatchingBooking ? pendingCheckout.bookingId : undefined, eventId);
  const [paymentId, setPaymentId] = useState(() => params.get('razorpay_payment_id') || params.get('payment_id') || '');
  const [state, setState] = useState(() => successFlag && hasMatchingBooking && paymentId ? 'loading' : 'error');
  const [error, setError] = useState(() => {
    if (!successFlag) return 'The payment provider reported that this payment did not succeed.';
    if (!hasMatchingBooking) return 'We could not find the booking ID for this event in this browser. Please contact support.';
    return 'Waiting for payment confirmation. Your ticket will open automatically, or you can enter the payment ID below.';
  });

  useEffect(() => {
    if (state !== 'loading') return undefined;
    let active = true;
    confirmBookingPayment(pendingCheckout.bookingId, paymentId.trim())
      .then((result) => {
        if (!active) return;
        if (result.status !== 'paid') throw new Error('The booking is not marked as paid yet.');
        clearBookingDetails(pendingCheckout.bookingId, eventId);
        navigate(`/booking/${encodeURIComponent(result.bookingId)}`, { replace: true });
      })
      .catch((requestError) => {
        if (!active) return;
        setError(requestError.response?.data?.message || requestError.message || 'We could not confirm this booking. Please try again.');
        setState('error');
      });
    return () => { active = false; };
  }, [eventId, navigate, pendingCheckout, paymentId, state]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-5 py-24 sm:px-8">
        <section className="mx-auto w-full max-w-xl rounded-3xl border border-surface-800 bg-surface-900 p-7 text-center sm:p-10">
          {state === 'loading' ? <>
            <LoaderCircle className="mx-auto size-8 animate-spin text-success-green-400" aria-hidden="true" />
            <h1 className="mt-5 text-2xl font-semibold text-surface-50">Confirming your payment</h1>
            <p className="mt-3 text-sm leading-6 text-surface-400">We’re confirming your booking before opening the ticket.</p>
          </> : <>
            <AlertCircle className="mx-auto size-8 text-critical-red-300" aria-hidden="true" />
            <h1 className="mt-5 text-2xl font-semibold text-surface-50">Verify your payment</h1>
            <p className="mt-3 text-sm leading-6 text-surface-300" role="alert">{error}</p>
            {pendingCheckout?.bookingId && <p className="mt-4 break-all text-xs text-surface-500">Booking ID: {pendingCheckout.bookingId}</p>}
            {hasMatchingBooking && <form className="mt-5 space-y-3 text-left" onSubmit={(e) => { e.preventDefault(); setError(''); setState('loading'); }}>
              <label htmlFor="paymentId" className="text-sm">Razorpay payment ID from your receipt</label>
              <Input id="paymentId" value={paymentId} onChange={(e) => setPaymentId(e.target.value)} required placeholder="pay_..." />
              <Button type="submit" className="w-full">Verify and open ticket</Button>
            </form>}
          </>}
        </section>
      </main>
      <Footer />
    </div>
  );
}

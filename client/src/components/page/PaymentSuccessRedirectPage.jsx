import { Link, Navigate, useParams } from 'react-router-dom';
import { readPendingHostedCheckout } from '../../lib/bookingStorage';
import Footer from '../section/Footer';
import Header from '../section/Header';

export default function PaymentSuccessRedirectPage() {
  const { eventId } = useParams();
  const checkout = readPendingHostedCheckout(eventId);

  if (checkout?.bookingId && checkout.eventId === eventId) {
    return <Navigate to={`/booking/${encodeURIComponent(checkout.bookingId)}`} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 font-rubik text-surface-100">
      <Header />
      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-5 py-24 sm:px-8">
        <section className="mx-auto w-full max-w-xl rounded-3xl border border-surface-800 bg-surface-900 p-7 text-center sm:p-10">
          <h1 className="text-2xl font-semibold text-surface-50">Open your booking ticket</h1>
          <p className="mt-3 text-sm leading-6 text-surface-300">We could not find your booking on this device. Open your saved booking page or contact Mumbai Get Together with your payment receipt.</p>
          <Link to={`/event/${encodeURIComponent(eventId)}`} className="mt-5 inline-block text-sm text-success-green-400 underline">Return to event</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}

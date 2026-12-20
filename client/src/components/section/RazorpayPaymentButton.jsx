import { useEffect, useRef, useState } from 'react';
import { savePendingHostedCheckout } from '../../lib/bookingStorage';

export default function RazorpayPaymentButton({ buttonId, booking }) {
  const containerRef = useRef(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !buttonId) return;

    const form = document.createElement('form');
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/payment-button.js';
    script.setAttribute('data-payment_button_id', buttonId);
    script.async = true;
    script.onerror = () => setLoadError(true);
    container.appendChild(form);
    form.appendChild(script);

    return () => {
      script.onerror = null;
      form.remove();
    };
  }, [buttonId]);

  const rememberBooking = () => savePendingHostedCheckout({
    bookingId: booking.bookingId,
    eventId: booking.eventId,
    name: booking.name,
    amountInRupees: booking.paymentAmount / 100
  });

  return <>
    {buttonId ? <div ref={containerRef} onClickCapture={rememberBooking} /> : <p role="alert" className="text-sm text-surface-400">Payment is currently unavailable. Please contact support.</p>}
    {loadError && <p className="mt-3 text-sm text-critical-red-300" role="alert">The Razorpay payment button could not load. Please refresh and try again.</p>}
  </>;
}

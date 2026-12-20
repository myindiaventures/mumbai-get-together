import { useEffect, useState } from 'react';
import { getBooking } from '../actions/bookings';
import { clearBookingDetails } from './bookingStorage';

// The hosted checkout may remain open after a successful payment. A full
// navigation also removes any Razorpay modal mounted outside the React tree.
export function useBookingPaymentStatus(bookingId, eventId) {
  const [payment, setPayment] = useState(null);
  useEffect(() => {
    if (!bookingId || !eventId) return;
    let active = true;
    let timer;

    const checkPayment = async () => {
      try {
        const booking = await getBooking(bookingId);
        if (!active) return;
        if (booking.eventId === eventId && Number.isFinite(booking.paymentAmount)) {
          setPayment({ bookingId, amountInRupees: booking.paymentAmount / 100 });
        }
        if (booking.status === 'paid' && booking.eventId === eventId) {
          clearBookingDetails(bookingId, eventId);
          window.location.replace(`/booking/${encodeURIComponent(bookingId)}`);
          return;
        }
      } catch {
        // Retry transient connection failures while the checkout is open.
      }
      if (active) timer = window.setTimeout(checkPayment, 4000);
    };

    checkPayment();
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [bookingId, eventId]);
  return payment?.bookingId === bookingId ? payment.amountInRupees : undefined;
}

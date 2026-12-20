import { api } from './api';

export async function createBooking(bookingDetails) {
  const { data } = await api.post('/booking', bookingDetails);
  return data.data;
}

export async function getBooking(bookingId) {
  const { data } = await api.get(`/booking/${encodeURIComponent(bookingId)}`);
  return data.data;
}

export async function confirmBookingPayment(bookingId, razorpayPaymentId) {
  const { data } = await api.post(`/booking/${encodeURIComponent(bookingId)}/confirm`, { razorpayPaymentId });
  return data.data;
}

import { api } from './api';

export async function createPaymentOrder(bookingId) {
  const { data } = await api.post('/payment/order', { bookingId });
  return data;
}

export async function verifyPayment(paymentDetails) {
  const { data } = await api.post('/payment/verify', paymentDetails);
  return data;
}

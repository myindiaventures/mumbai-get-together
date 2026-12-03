import { api } from './api';

export async function createBooking(bookingDetails) {
  const { data } = await api.post('/booking', bookingDetails);
  return data.data;
}

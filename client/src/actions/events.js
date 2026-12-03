import { api } from './api';

export async function getEvents() {
  const { data } = await api.get('/event');
  return data.data ?? [];
}

export async function getEvent(eventId) {
  const { data } = await api.get(`/event/${encodeURIComponent(eventId)}`);
  return Array.isArray(data.data) ? data.data[0] : data.data;
}

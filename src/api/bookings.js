import apiClient from './client';

export async function createBooking(payload) {
  const { data } = await apiClient.post('/api/bookings', payload);
  return data.booking;
}

export async function getMyBookings(status) {
  const { data } = await apiClient.get('/api/bookings/my', { params: { status } });
  return data;
}

export async function cancelBooking(id) {
  const { data } = await apiClient.post(`/api/bookings/${id}/cancel`);
  return data.booking;
}

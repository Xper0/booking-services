import apiClient from './client';

export async function getCategories() {
  const { data } = await apiClient.get('/api/categories');
  return data;
}

export async function getServices(params) {
  const { data } = await apiClient.get('/api/services', { params });
  return data;
}

export async function getService(id) {
  const { data } = await apiClient.get(`/api/services/${id}`);
  return data;
}

export async function getServiceSlots(id, date) {
  const { data } = await apiClient.get(`/api/services/${id}/slots`, { params: { date } });
  return data;
}

export async function getServiceReviews(id, cursor) {
  const { data } = await apiClient.get(`/api/services/${id}/reviews`, {
    params: { cursor: cursor || undefined },
  });
  return data;
}

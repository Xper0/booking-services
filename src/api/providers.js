import apiClient from './client';
import { getServiceReviews } from './services';

export async function getProvider(id) {
  const { data } = await apiClient.get(`/api/providers/${id}`);
  return data;
}

export async function getProviderReviews(services) {
  const responses = await Promise.all(services.map((service) => getServiceReviews(service.id)));
  return responses.flatMap((response, index) => response.items.map((review) => ({
    ...review,
    serviceTitle: services[index].title,
  })));
}

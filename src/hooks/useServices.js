import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { getCategories, getService, getServiceReviews, getServices, getServiceSlots } from '../api/services';

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: getCategories, staleTime: 10 * 60_000 });
}

export function useServices(filters) {
  return useInfiniteQuery({
    queryKey: ['services', filters],
    queryFn: ({ pageParam }) => getServices({ ...filters, cursor: pageParam || undefined, limit: 12 }),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.next_cursor || undefined,
  });
}

export function useService(id) {
  return useQuery({ queryKey: ['services', id], queryFn: () => getService(id), enabled: Boolean(id) });
}

export function useServiceSlots(id, date) {
  return useQuery({
    queryKey: ['slots', id, date],
    queryFn: () => getServiceSlots(id, date),
    enabled: Boolean(id && date),
  });
}

export function useServiceReviews(id) {
  return useInfiniteQuery({
    queryKey: ['reviews', id],
    queryFn: ({ pageParam }) => getServiceReviews(id, pageParam),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.next_cursor || undefined,
    enabled: Boolean(id),
  });
}

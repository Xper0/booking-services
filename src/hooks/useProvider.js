import { useQuery } from '@tanstack/react-query';
import { getProvider, getProviderReviews } from '../api/providers';

export function useProvider(id) {
  return useQuery({ queryKey: ['providers', id], queryFn: () => getProvider(id), enabled: Boolean(id) });
}

export function useProviderReviews(provider) {
  return useQuery({
    queryKey: ['providers', provider?.id, 'reviews'],
    queryFn: () => getProviderReviews(provider.services),
    enabled: Boolean(provider?.services?.length),
  });
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelBooking, createBooking, getMyBookings } from '../api/bookings';

export function useMyBookings(status) {
  return useQuery({
    queryKey: ['bookings', 'my', status],
    queryFn: () => getMyBookings(status),
    placeholderData: (previousData) => previousData,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] });
      queryClient.invalidateQueries({ queryKey: ['slots', variables.service_id] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelBooking,
    onMutate: async (bookingId) => {
      await queryClient.cancelQueries({ queryKey: ['bookings', 'my'] });
      const previous = queryClient.getQueriesData({ queryKey: ['bookings', 'my'] });
      const cachedBooking = previous
        .flatMap(([, data]) => data || [])
        .find((booking) => booking.id === bookingId);

      previous.forEach(([queryKey, data]) => {
        const status = queryKey[2];
        if (status === 'cancelled') {
          if (cachedBooking && !data?.some((booking) => booking.id === bookingId)) {
            queryClient.setQueryData(queryKey, [{ ...cachedBooking, status: 'cancelled' }, ...(data || [])]);
          }
        } else {
          queryClient.setQueryData(queryKey, (data || []).filter((booking) => booking.id !== bookingId));
        }
      });
      return { previous };
    },
    onError: (_, __, context) => {
      context?.previous?.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['bookings', 'my'] }),
  });
}

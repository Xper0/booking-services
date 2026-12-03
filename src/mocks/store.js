import { getSlotsForDate, serviceRecords, toService } from './data';

export const users = [
  { id: 'user-1', email: 'demo@bookly.ru', password: 'demo123', name: 'Гость Bookly', role: 'client' },
];

export const bookings = [];
export const bookedSlots = new Set();
const idempotencyKeys = new Map();
let bookingSequence = 1;

export function publicUser(user) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export function getUserByToken(request) {
  const authorization = request.headers.get('Authorization');
  const token = authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  return users.find((user) => token === `mock-access-${user.id}`) || null;
}

export function serializeBooking(booking) {
  const service = serviceRecords.find((item) => item.id === booking.service_id);
  return {
    id: booking.id,
    service_id: booking.service_id,
    slot_start: booking.slot_start,
    slot_end: booking.slot_end,
    status: booking.status,
    created_at: booking.created_at,
    service: toService(service),
  };
}

function localDate(offset, hour) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, 0, 0, 0);
  return date;
}

function seedBooking(userId, serviceId, start, status) {
  const service = serviceRecords.find((item) => item.id === serviceId);
  const end = new Date(start.getTime() + service.duration_min * 60_000);
  const booking = {
    id: `booking-${bookingSequence++}`,
    user_id: userId,
    service_id: serviceId,
    slot_start: start.toISOString(),
    slot_end: end.toISOString(),
    status,
    created_at: new Date().toISOString(),
  };
  bookings.push(booking);
  if (status === 'confirmed') bookedSlots.add(`${serviceId}|${booking.slot_start}`);
}

seedBooking('user-1', 'service-1', localDate(2, 10), 'confirmed');
seedBooking('user-1', 'service-7', localDate(4, 12), 'confirmed');
seedBooking('user-1', 'service-13', localDate(3, 15), 'cancelled');
seedBooking('user-1', 'service-19', localDate(-4, 11), 'completed');

export function createMockBooking(user, payload) {
  const key = `${user.id}|${payload.idempotency_key}`;
  const existingId = idempotencyKeys.get(key);
  if (existingId) return bookings.find((booking) => booking.id === existingId);

  const service = serviceRecords.find((item) => item.id === payload.service_id);
  if (!service) return { error: 'not_found', status: 404 };

  const date = new Date(payload.slot_start);
  const localDateKey = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  const slot = getSlotsForDate(service, localDateKey)
    .find((item) => item.start === payload.slot_start);
  const slotKey = `${service.id}|${payload.slot_start}`;

  if (!slot || !slot.available || bookedSlots.has(slotKey)) {
    return { error: 'slot_taken', status: 409 };
  }

  const booking = {
    id: `booking-${bookingSequence++}`,
    user_id: user.id,
    service_id: service.id,
    slot_start: payload.slot_start,
    slot_end: slot.end,
    status: 'confirmed',
    created_at: new Date().toISOString(),
  };
  bookings.push(booking);
  bookedSlots.add(slotKey);
  idempotencyKeys.set(key, booking.id);
  return booking;
}

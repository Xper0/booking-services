import { delay, http, HttpResponse } from 'msw';
import { format } from 'date-fns';
import {
  categories,
  getProviderDetails,
  getSlotsForDate,
  reviewsByService,
  serviceRecords,
  toService,
} from './data';
import {
  bookings,
  bookedSlots,
  createMockBooking,
  getUserByToken,
  publicUser,
  serializeBooking,
  users,
} from './store';

const networkDelay = () => delay(200 + Math.random() * 400);
const jsonError = (detail, status) => HttpResponse.json({ detail }, { status });

async function requireUser(request) {
  await networkDelay();
  return getUserByToken(request);
}

export const handlers = [
  http.post('/api/auth/register', async ({ request }) => {
    await networkDelay();
    const body = await request.json();
    if (users.some((user) => user.email.toLowerCase() === body.email?.toLowerCase())) {
      return jsonError('email_taken', 409);
    }
    const user = {
      id: `user-${users.length + 1}`,
      email: body.email,
      password: body.password,
      name: body.name,
      role: 'client',
    };
    users.push(user);
    return HttpResponse.json({ user: publicUser(user) }, { status: 201 });
  }),

  http.post('/api/auth/login', async ({ request }) => {
    await networkDelay();
    const body = await request.json();
    const user = users.find((item) => item.email.toLowerCase() === body.email?.toLowerCase()
      && item.password === body.password);
    if (!user) return jsonError('invalid_credentials', 401);
    return HttpResponse.json({
      access_token: `mock-access-${user.id}`,
      refresh_token: `mock-refresh-${user.id}`,
      user: publicUser(user),
    });
  }),

  http.post('/api/auth/refresh', async ({ request }) => {
    await networkDelay();
    const body = await request.json();
    const user = users.find((item) => body.refresh_token === `mock-refresh-${item.id}`);
    if (!user) return jsonError('unauthorized', 401);
    return HttpResponse.json({ access_token: `mock-access-${user.id}` });
  }),

  http.get('/api/auth/me', async ({ request }) => {
    const user = await requireUser(request);
    if (!user) return jsonError('unauthorized', 401);
    return HttpResponse.json(publicUser(user));
  }),

  http.get('/api/categories', async () => {
    await networkDelay();
    return HttpResponse.json(categories);
  }),

  http.get('/api/services', async ({ request }) => {
    await networkDelay();
    const url = new URL(request.url);
    const query = (url.searchParams.get('q') || '').trim().toLowerCase();
    const category = url.searchParams.get('category');
    const city = url.searchParams.get('city');
    const minPrice = Number(url.searchParams.get('min_price')) || 0;
    const maxPrice = Number(url.searchParams.get('max_price')) || Infinity;
    const minRating = Number(url.searchParams.get('min_rating')) || 0;
    const cursor = Math.max(0, Number(url.searchParams.get('cursor')) || 0);
    const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 12));

    const filtered = serviceRecords.filter((record) => {
      const service = toService(record);
      const categoryRecord = categories.find((item) => item.id === record.category_id);
      const matchesQuery = !query || [service.title, service.description, service.provider.name]
        .some((value) => value.toLowerCase().includes(query));
      const matchesCategory = !category || [categoryRecord.id, categoryRecord.slug, categoryRecord.name]
        .includes(category);
      return matchesQuery && matchesCategory && (!city || service.city === city)
        && service.price >= minPrice && service.price <= maxPrice && service.rating >= minRating;
    });

    const items = filtered.slice(cursor, cursor + limit).map(toService);
    const nextCursor = cursor + limit < filtered.length ? String(cursor + limit) : null;
    return HttpResponse.json({ items, next_cursor: nextCursor });
  }),

  http.get('/api/services/:id/slots', async ({ params, request }) => {
    await networkDelay();
    const service = serviceRecords.find((item) => item.id === params.id);
    if (!service) return jsonError('not_found', 404);
    const url = new URL(request.url);
    const date = url.searchParams.get('date') || format(new Date(), 'yyyy-MM-dd');
    const slots = getSlotsForDate(service, date).map((slot) => ({
      ...slot,
      available: slot.available && !bookedSlots.has(`${service.id}|${slot.start}`),
    }));
    return HttpResponse.json(slots);
  }),

  http.get('/api/services/:id/reviews', async ({ params, request }) => {
    await networkDelay();
    const service = serviceRecords.find((item) => item.id === params.id);
    if (!service) return jsonError('not_found', 404);
    const url = new URL(request.url);
    const cursor = Math.max(0, Number(url.searchParams.get('cursor')) || 0);
    const limit = 5;
    const reviews = reviewsByService[service.id];
    const items = reviews.slice(cursor, cursor + limit);
    return HttpResponse.json({
      items,
      next_cursor: cursor + limit < reviews.length ? String(cursor + limit) : null,
    });
  }),

  http.get('/api/services/:id', async ({ params }) => {
    await networkDelay();
    const service = serviceRecords.find((item) => item.id === params.id);
    if (!service) return jsonError('not_found', 404);
    return HttpResponse.json(toService(service));
  }),

  http.post('/api/bookings', async ({ request }) => {
    const user = await requireUser(request);
    if (!user) return jsonError('unauthorized', 401);
    const body = await request.json();
    const result = createMockBooking(user, body);
    if (result.error) return jsonError(result.error, result.status);
    return HttpResponse.json({ booking: serializeBooking(result) }, { status: 201 });
  }),

  http.get('/api/bookings/my', async ({ request }) => {
    const user = await requireUser(request);
    if (!user) return jsonError('unauthorized', 401);
    const status = new URL(request.url).searchParams.get('status') || 'upcoming';
    const now = Date.now();
    const filtered = bookings.filter((booking) => {
      if (booking.user_id !== user.id) return false;
      if (status === 'cancelled') return booking.status === 'cancelled';
      if (status === 'past') return booking.status === 'completed'
        || (booking.status === 'confirmed' && new Date(booking.slot_end).getTime() < now);
      return booking.status === 'confirmed' && new Date(booking.slot_start).getTime() >= now;
    });
    filtered.sort((a, b) => {
      const difference = new Date(a.slot_start) - new Date(b.slot_start);
      return status === 'upcoming' ? difference : -difference;
    });
    return HttpResponse.json(filtered.map(serializeBooking));
  }),

  http.post('/api/bookings/:id/cancel', async ({ params, request }) => {
    const user = await requireUser(request);
    if (!user) return jsonError('unauthorized', 401);
    const booking = bookings.find((item) => item.id === params.id && item.user_id === user.id);
    if (!booking) return jsonError('not_found', 404);
    if (booking.status !== 'confirmed' || new Date(booking.slot_start).getTime() <= Date.now()) {
      return jsonError('cannot_cancel', 409);
    }
    booking.status = 'cancelled';
    bookedSlots.delete(`${booking.service_id}|${booking.slot_start}`);
    return HttpResponse.json({ booking: serializeBooking(booking) });
  }),

  http.get('/api/providers/:id', async ({ params }) => {
    await networkDelay();
    const provider = getProviderDetails(params.id);
    if (!provider) return jsonError('not_found', 404);
    return HttpResponse.json(provider);
  }),
];

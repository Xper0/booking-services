import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { addDays, format, isToday, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import Rating from '../components/Rating';
import ReviewList from '../components/ReviewList';
import ServiceArtwork from '../components/ServiceArtwork';
import { EmptyState, ErrorState, InlineError } from '../components/StatePanel';
import { ServiceDetailsSkeleton } from '../components/Skeletons';
import { useService, useServiceReviews, useServiceSlots } from '../hooks/useServices';
import { useCreateBooking } from '../hooks/useBookings';
import { useAuth } from '../hooks/useAuth';
import { formatDuration, formatPrice, formatSlotDate, formatSlotTime, pluralize } from '../utils/format';
import { getErrorMessage } from '../utils/apiError';

export default function ServicePage() {
  const { id } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [step, setStep] = useState('select');
  const [createdBooking, setCreatedBooking] = useState(null);
  const idempotencyKey = useRef(null);
  const serviceQuery = useService(id);
  const slotsQuery = useServiceSlots(id, selectedDate);
  const reviewsQuery = useServiceReviews(id);
  const bookingMutation = useCreateBooking();
  const service = serviceQuery.data;
  const reviews = reviewsQuery.data?.pages.flatMap((page) => page.items) || [];
  const days = useMemo(() => Array.from({ length: 14 }, (_, index) => addDays(new Date(), index)), []);

  function chooseDate(date) {
    setSelectedDate(format(date, 'yyyy-MM-dd'));
    setSelectedSlot(null);
    setStep('select');
    bookingMutation.reset();
  }

  function chooseSlot(slot) {
    setSelectedSlot(slot);
    setStep('select');
    bookingMutation.reset();
  }

  function continueBooking() {
    idempotencyKey.current = window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    setStep('confirm');
  }

  function confirmBooking() {
    bookingMutation.mutate({
      service_id: id,
      slot_start: selectedSlot.start,
      idempotency_key: idempotencyKey.current,
    }, {
      onSuccess: (booking) => {
        setCreatedBooking(booking);
        setStep('success');
      },
      onError: (error) => {
        if (error.response?.status === 409) queryClient.invalidateQueries({ queryKey: ['slots', id, selectedDate] });
      },
    });
  }

  function chooseAnotherSlot() {
    setSelectedSlot(null);
    setStep('select');
    setCreatedBooking(null);
    bookingMutation.reset();
  }

  if (serviceQuery.isLoading) return <ServiceDetailsSkeleton />;
  if (serviceQuery.isError || !service) {
    return <div className="container-shell py-16"><ErrorState title="Не удалось открыть услугу" message={serviceQuery.error?.response?.status === 404 ? 'Возможно, услуга больше не доступна.' : 'Попробуйте обновить страницу или повторить запрос.'} onRetry={serviceQuery.refetch} /><div className="mt-6 text-center"><Link to="/" className="btn-secondary"><Icon name="arrow-left" size={17} />Вернуться в каталог</Link></div></div>;
  }

  const isConflict = bookingMutation.error?.response?.status === 409;

  return (
    <div className="container-shell py-6 sm:py-9">
      <nav className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-400" aria-label="Хлебные крошки">
        <Link to="/" className="hover:text-ink">Каталог</Link><Icon name="chevron-right" size={13} /><span>{service.category}</span><Icon name="chevron-right" size={13} /><span className="truncate text-slate-600">{service.title}</span>
      </nav>

      <div className="grid grid-cols-2 gap-3 overflow-hidden rounded-3xl lg:grid-cols-4">
        <ServiceArtwork service={service} className="col-span-2 aspect-[16/9] lg:row-span-2 lg:aspect-auto lg:min-h-[350px]" />
        <ServiceArtwork service={service} variant={1} className="aspect-[4/3] lg:aspect-auto" />
        <ServiceArtwork service={service} variant={2} className="aspect-[4/3] lg:aspect-auto" />
        <ServiceArtwork service={service} variant={3} className="hidden lg:block" />
        <div className="hidden items-center justify-center gap-2 bg-white text-sm font-bold text-slate-500 lg:flex"><Icon name="sparkles" size={18} />Фото скоро появятся</div>
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-coral-50 px-3 py-1.5 text-xs font-bold text-coral-700">{service.category}</span>
            <span className="flex items-center gap-1.5 text-slate-500"><Icon name="map-pin" size={16} />{service.city}</span>
            <Rating value={service.rating} count={service.reviews_count} />
          </div>
          <h1 className="text-balance mt-4 font-display text-2xl font-bold leading-snug sm:text-4xl">{service.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
            <span className="flex items-center gap-2"><Icon name="clock" size={17} />{formatDuration(service.duration_min)}</span>
            <span className="flex items-center gap-2"><Icon name="shield" size={17} />Подтверждение сразу</span>
          </div>

          <section className="mt-8 border-t border-slate-200 pt-7">
            <h2 className="text-xl font-extrabold">Об услуге</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{service.description}</p>
          </section>

          <Link to={`/providers/${service.provider.id}`} className="card group mt-7 flex items-center gap-4 p-4 transition hover:border-slate-300 hover:shadow-soft">
            <Avatar name={service.provider.name} size="lg" />
            <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Ваш специалист</p><h2 className="mt-1 truncate text-lg font-extrabold group-hover:text-coral-600">{service.provider.name}</h2><p className="mt-1 text-sm text-slate-500">Профиль, услуги и отзывы</p></div>
            <Icon name="arrow-right" className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-coral-500" />
          </Link>

          <section className="mt-10" id="reviews">
            <div className="flex items-end justify-between gap-4">
              <div><p className="eyebrow">Опыт клиентов</p><h2 className="mt-2 text-2xl font-extrabold">Отзывы</h2></div>
              <Rating value={service.rating} count={service.reviews_count} />
            </div>
            <div className="card mt-5 px-5 sm:px-6">
              {reviewsQuery.isError ? <div className="py-5"><InlineError message="Не удалось загрузить отзывы" onRetry={reviewsQuery.refetch} /></div> : (
                <>
                  <ReviewList reviews={reviews} isLoading={reviewsQuery.isLoading} />
                  {!reviewsQuery.isLoading && reviews.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Отзывов пока нет. Станьте первым после визита.</p>}
                  {reviewsQuery.hasNextPage && <div className="border-t border-slate-100 py-5 text-center"><button className="btn-secondary" onClick={reviewsQuery.fetchNextPage} disabled={reviewsQuery.isFetchingNextPage}>{reviewsQuery.isFetchingNextPage ? 'Загружаем…' : 'Показать ещё отзывы'}</button></div>}
                </>
              )}
            </div>
          </section>
        </div>

        <aside className="card overflow-hidden lg:sticky lg:top-24">
          {step === 'success' ? (
            <div className="animate-fade-up p-6 text-center sm:p-8">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><Icon name="check" size={30} strokeWidth={2.3} /></span>
              <p className="eyebrow mt-5 !text-emerald-600">Готово</p>
              <h2 className="mt-2 text-2xl font-extrabold">Вы записаны!</h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">Бронирование подтверждено. Все детали сохранены в личном кабинете.</p>
              <div className="mt-6 rounded-2xl bg-cream p-4 text-left">
                <p className="font-extrabold">{service.title}</p>
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Icon name="calendar" size={17} />{formatSlotDate(createdBooking.slot_start)}</p>
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Icon name="clock" size={17} />{formatSlotTime(createdBooking.slot_start)}–{formatSlotTime(createdBooking.slot_end)}</p>
              </div>
              <Link to="/account" className="btn-primary mt-6 w-full">Мои бронирования<Icon name="arrow-right" size={17} /></Link>
              <button onClick={chooseAnotherSlot} className="btn-ghost mt-2 w-full">Выбрать другое время</button>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
                <div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Онлайн-запись</p><h2 className="mt-1 text-xl font-extrabold">Выберите время</h2></div>
                <div className="text-right"><p className="text-xl font-extrabold">{formatPrice(service.price)}</p><p className="text-xs text-slate-400">за сеанс</p></div>
              </div>
              <div className="p-5 sm:p-6">
                {step === 'select' ? (
                  <>
                    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-3">
                      {days.map((day) => {
                        const value = format(day, 'yyyy-MM-dd');
                        const active = selectedDate === value;
                        return <button key={value} onClick={() => chooseDate(day)} className={`flex w-[68px] shrink-0 flex-col items-center rounded-xl border px-2 py-3 transition ${active ? 'border-ink bg-ink text-white' : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400'}`} aria-pressed={active}><span className={`text-[10px] font-bold uppercase ${active ? 'text-slate-300' : 'text-slate-400'}`}>{isToday(day) ? 'Сегодня' : format(day, 'EEEEEE', { locale: ru })}</span><span className="mt-1 text-lg font-extrabold">{format(day, 'd')}</span><span className={`text-[10px] ${active ? 'text-slate-300' : 'text-slate-400'}`}>{format(day, 'LLL', { locale: ru })}</span></button>;
                      })}
                    </div>
                    <div className="mt-4 min-h-40">
                      {slotsQuery.isLoading && <div className="grid grid-cols-3 gap-2">{Array.from({ length: 9 }, (_, index) => <div key={index} className="skeleton h-11" />)}</div>}
                      {slotsQuery.isError && <InlineError message="Не удалось получить свободное время" onRetry={slotsQuery.refetch} />}
                      {!slotsQuery.isLoading && !slotsQuery.isError && (
                        slotsQuery.data.length > 0 ? <div className="grid grid-cols-3 gap-2">{slotsQuery.data.map((slot) => {
                          const disabled = !slot.available || parseISO(slot.start) <= new Date();
                          const selected = selectedSlot?.start === slot.start;
                          return <button key={slot.start} disabled={disabled} onClick={() => chooseSlot(slot)} className={`rounded-xl border px-2 py-2.5 text-sm font-bold transition ${selected ? 'border-coral-500 bg-coral-50 text-coral-700 ring-1 ring-coral-500' : 'border-slate-200 hover:border-coral-500 hover:text-coral-600'} disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-300 disabled:line-through`} aria-pressed={selected} title={disabled ? 'Слот недоступен' : `Выбрать ${formatSlotTime(slot.start)}`}>{formatSlotTime(slot.start)}</button>;
                        })}</div> : <EmptyState compact icon="calendar" title="Нет доступных слотов" message="Попробуйте выбрать другой день." />
                      )}
                    </div>
                    <div className="mt-5 flex items-center gap-4 text-[11px] text-slate-400"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm border border-slate-300 bg-white" />Свободно</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-slate-200" />Занято</span></div>
                    {selectedSlot && <div className="mt-5 rounded-xl bg-sage/60 p-3 text-sm font-semibold text-emerald-900"><Icon name="check-circle" size={17} className="mr-2 inline" />{formatSlotDate(selectedSlot.start)}, {formatSlotTime(selectedSlot.start)}</div>}
                    {isAuthenticated ? <button className="btn-primary mt-5 w-full" disabled={!selectedSlot} onClick={continueBooking}>Продолжить<Icon name="arrow-right" size={17} /></button> : <Link to="/login" state={{ from: location.pathname }} className={`btn-primary mt-5 w-full ${!selectedSlot ? 'pointer-events-none opacity-50' : ''}`} aria-disabled={!selectedSlot}>Войти и забронировать</Link>}
                    <p className="mt-3 text-center text-[11px] leading-4 text-slate-400">Оплата специалисту после оказания услуги</p>
                  </>
                ) : (
                  <div className="animate-fade-up">
                    <button onClick={() => setStep('select')} className="mb-5 flex items-center gap-1 text-xs font-bold text-slate-400 hover:text-ink"><Icon name="arrow-left" size={15} />Изменить время</button>
                    <h3 className="text-lg font-extrabold">Проверьте детали</h3>
                    <div className="mt-5 space-y-4 rounded-2xl bg-cream p-4 text-sm">
                      <div><p className="text-xs text-slate-400">Услуга</p><p className="mt-1 font-extrabold">{service.title}</p></div>
                      <div><p className="text-xs text-slate-400">Специалист</p><p className="mt-1 font-bold">{service.provider.name}</p></div>
                      <div className="grid grid-cols-2 gap-3"><div><p className="text-xs text-slate-400">Дата</p><p className="mt-1 font-bold">{formatSlotDate(selectedSlot.start)}</p></div><div><p className="text-xs text-slate-400">Время</p><p className="mt-1 font-bold">{formatSlotTime(selectedSlot.start)}–{formatSlotTime(selectedSlot.end)}</p></div></div>
                      <div className="flex items-center justify-between border-t border-slate-200 pt-4"><span className="text-slate-500">К оплате на месте</span><span className="text-lg font-extrabold">{formatPrice(service.price)}</span></div>
                    </div>
                    {bookingMutation.isError && <div className="mt-4"><InlineError message={getErrorMessage(bookingMutation.error)} />{isConflict && <button onClick={chooseAnotherSlot} className="mt-3 w-full text-sm font-bold text-coral-600">Выбрать другое время</button>}</div>}
                    <button onClick={confirmBooking} disabled={bookingMutation.isPending || isConflict} className="btn-primary mt-5 w-full">{bookingMutation.isPending ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Подтверждаем…</> : <>Подтвердить запись<Icon name="check" size={18} /></>}</button>
                    <p className="mt-4 flex items-start gap-2 text-[11px] leading-4 text-slate-400"><Icon name="shield" size={15} className="shrink-0" />Нажимая кнопку, вы подтверждаете бронирование. Отменить его можно в личном кабинете.</p>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>
      </div>
      <p className="sr-only">{service.reviews_count} {pluralize(service.reviews_count, ['отзыв', 'отзыва', 'отзывов'])}</p>
    </div>
  );
}

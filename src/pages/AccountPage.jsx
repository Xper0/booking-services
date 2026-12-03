import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar';
import BookingCard from '../components/BookingCard';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { EmptyState, ErrorState } from '../components/StatePanel';
import { BookingSkeleton } from '../components/Skeletons';
import { useAuth } from '../hooks/useAuth';
import { useCancelBooking, useMyBookings } from '../hooks/useBookings';
import { formatSlotDate, formatSlotTime } from '../utils/format';
import { getErrorMessage } from '../utils/apiError';

const tabs = [
  { id: 'upcoming', label: 'Предстоящие', icon: 'calendar', emptyTitle: 'Нет предстоящих записей', emptyText: 'Выберите услугу в каталоге и удобное время — новая запись появится здесь.' },
  { id: 'past', label: 'Завершённые', icon: 'check-circle', emptyTitle: 'Завершённых записей пока нет', emptyText: 'После визита к специалисту бронирование переместится в эту вкладку.' },
  { id: 'cancelled', label: 'Отменённые', icon: 'x', emptyTitle: 'Нет отменённых записей', emptyText: 'Здесь появятся бронирования, которые вы отменили.' },
];

export default function AccountPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [toast, setToast] = useState(null);
  const bookingsQuery = useMyBookings(activeTab);
  const cancelMutation = useCancelBooking();
  const currentTab = tabs.find((tab) => tab.id === activeTab);
  const bookings = bookingsQuery.data || [];

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timeout);
  }, [toast]);

  function confirmCancellation() {
    cancelMutation.mutate(bookingToCancel.id, {
      onSuccess: () => {
        setBookingToCancel(null);
        setToast({ type: 'success', message: 'Бронирование отменено. Выбрать новое время можно в любой момент.' });
      },
      onError: (error) => {
        setBookingToCancel(null);
        setToast({ type: 'error', message: getErrorMessage(error, 'Не удалось отменить бронирование.') });
      },
    });
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <section className="flex flex-col gap-5 rounded-3xl bg-ink p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <Avatar name={user.name} size="lg" className="ring-4 ring-white/10" />
        <div className="flex-1"><p className="eyebrow">Личный кабинет</p><h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Здравствуйте, {user.name.split(' ')[0]}!</h1><p className="mt-2 text-sm text-slate-300">{user.email}</p></div>
        <Link to="/" className="btn bg-white text-ink hover:bg-coral-500 hover:text-white"><Icon name="search" size={18} />Найти услугу</Link>
      </section>

      <section className="mt-9">
        <div className="mb-6"><h2 className="text-2xl font-extrabold">Мои бронирования</h2><p className="mt-1 text-sm text-slate-500">Вся история ваших записей в одном месте</p></div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-slate-200" role="tablist" aria-label="Статусы бронирований">
          {tabs.map((tab) => <button key={tab.id} role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-bold transition ${activeTab === tab.id ? 'text-coral-600' : 'text-slate-400 hover:text-ink'}`}><Icon name={tab.icon} size={17} />{tab.label}{activeTab === tab.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-coral-500" />}</button>)}
        </div>

        <div className="mt-6" role="tabpanel">
          {bookingsQuery.isLoading && <div className="space-y-5">{Array.from({ length: 3 }, (_, index) => <BookingSkeleton key={index} />)}</div>}
          {bookingsQuery.isError && <ErrorState message="Не удалось загрузить ваши бронирования." onRetry={bookingsQuery.refetch} />}
          {!bookingsQuery.isLoading && !bookingsQuery.isError && bookings.length === 0 && <EmptyState icon={currentTab.icon} title={currentTab.emptyTitle} message={currentTab.emptyText} action={activeTab === 'upcoming' ? <Link to="/" className="btn-primary">Перейти в каталог<Icon name="arrow-right" size={17} /></Link> : undefined} />}
          {bookings.length > 0 && <div className="space-y-5">{bookings.map((booking) => <BookingCard key={booking.id} booking={booking} onCancel={activeTab === 'upcoming' ? setBookingToCancel : undefined} isCancelling={cancelMutation.isPending && cancelMutation.variables === booking.id} />)}</div>}
        </div>
      </section>

      <Modal isOpen={Boolean(bookingToCancel)} onClose={() => { if (!cancelMutation.isPending) setBookingToCancel(null); }} title="Отменить бронирование?">
        {bookingToCancel && <>
          <p className="text-sm leading-6 text-slate-500">Слот снова станет доступен другим клиентам. Это действие нельзя отменить.</p>
          <div className="mt-5 rounded-2xl bg-cream p-4"><p className="font-extrabold">{bookingToCancel.service.title}</p><p className="mt-2 text-sm text-slate-500">{formatSlotDate(bookingToCancel.slot_start)}, {formatSlotTime(bookingToCancel.slot_start)}</p><p className="mt-1 text-sm text-slate-500">{bookingToCancel.service.provider.name}</p></div>
          <div className="mt-6 grid grid-cols-2 gap-3"><button className="btn-secondary" disabled={cancelMutation.isPending} onClick={() => setBookingToCancel(null)}>Оставить</button><button className="btn bg-red-600 text-white hover:bg-red-700" disabled={cancelMutation.isPending} onClick={confirmCancellation}>{cancelMutation.isPending ? 'Отменяем…' : 'Да, отменить'}</button></div>
        </>}
      </Modal>

      {toast && <div className={`fixed bottom-5 left-4 right-4 z-[60] mx-auto flex max-w-lg items-start gap-3 rounded-2xl p-4 text-sm font-semibold text-white shadow-2xl sm:left-auto sm:right-6 ${toast.type === 'success' ? 'bg-emerald-700' : 'bg-red-700'}`} role="status"><Icon name={toast.type === 'success' ? 'check-circle' : 'alert'} className="shrink-0" /><span className="flex-1">{toast.message}</span><button onClick={() => setToast(null)} aria-label="Закрыть уведомление"><Icon name="x" size={18} /></button></div>}
    </div>
  );
}

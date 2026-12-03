import { Link } from 'react-router-dom';
import Icon from './Icon';
import ServiceArtwork from './ServiceArtwork';
import { formatPrice, formatSlotDate, formatSlotTime } from '../utils/format';

const statusLabels = { confirmed: 'Подтверждено', completed: 'Завершено', cancelled: 'Отменено' };
const statusStyles = { confirmed: 'bg-emerald-50 text-emerald-700', completed: 'bg-slate-100 text-slate-500', cancelled: 'bg-red-50 text-red-600' };

export default function BookingCard({ booking, onCancel, isCancelling }) {
  const service = booking.service;
  return (
    <article className="card overflow-hidden sm:flex">
      <Link to={`/services/${service.id}`} className="block shrink-0 sm:w-48"><ServiceArtwork service={service} className="aspect-[16/7] h-full sm:aspect-auto sm:min-h-52" /></Link>
      <div className="min-w-0 flex-1 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyles[booking.status] || statusStyles.confirmed}`}>{statusLabels[booking.status] || booking.status}</span>
          <span className="text-xs text-slate-400">№ {booking.id}</span>
        </div>
        <Link to={`/services/${service.id}`}><h2 className="mt-3 text-lg font-extrabold leading-snug hover:text-coral-600">{service.title}</h2></Link>
        <p className="mt-1 text-sm text-slate-500">{service.provider.name} • {service.city}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-slate-600">
          <span className="flex items-center gap-2"><Icon name="calendar" size={17} className="text-coral-500" />{formatSlotDate(booking.slot_start)}</span>
          <span className="flex items-center gap-2"><Icon name="clock" size={17} className="text-coral-500" />{formatSlotTime(booking.slot_start)}–{formatSlotTime(booking.slot_end)}</span>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="font-extrabold">{formatPrice(service.price)}</span>
          <div className="flex gap-2">
            <Link to={`/services/${service.id}`} className="btn-ghost !min-h-9 !px-3 !text-xs">Подробнее</Link>
            {onCancel && <button onClick={() => onCancel(booking)} disabled={isCancelling} className="btn !min-h-9 !px-3 !text-xs border border-red-100 bg-white text-red-600 hover:bg-red-50">{isCancelling ? 'Отменяем…' : 'Отменить'}</button>}
          </div>
        </div>
      </div>
    </article>
  );
}

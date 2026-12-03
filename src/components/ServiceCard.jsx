import { Link } from 'react-router-dom';
import Icon from './Icon';
import Rating from './Rating';
import ServiceArtwork from './ServiceArtwork';
import { formatDuration, formatPrice, pluralize } from '../utils/format';

export default function ServiceCard({ service }) {
  return (
    <article className="group card overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-card">
      <Link to={`/services/${service.id}`} className="block" aria-label={`${service.title}, ${formatPrice(service.price)}`}>
        <ServiceArtwork service={service} className="aspect-[16/10] transition duration-500 group-hover:scale-[1.02]" />
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">{service.category}</span>
            <Rating value={service.rating} />
          </div>
          <h3 className="mb-2 line-clamp-2 min-h-12 text-lg font-extrabold leading-snug transition group-hover:text-coral-600">{service.title}</h3>
          <div className="mb-4 space-y-1.5 text-sm text-slate-500">
            <p className="flex items-center gap-2"><Icon name="user" size={15} />{service.provider.name}</p>
            <p className="flex items-center gap-2"><Icon name="map-pin" size={15} />{service.city}<span className="text-slate-300">•</span><Icon name="clock" size={15} />{formatDuration(service.duration_min)}</p>
          </div>
          <div className="flex items-end justify-between border-t border-slate-100 pt-4">
            <div>
              <p className="text-lg font-extrabold">{formatPrice(service.price)}</p>
              <p className="mt-0.5 text-xs text-slate-400">{service.reviews_count} {pluralize(service.reviews_count, ['отзыв', 'отзыва', 'отзывов'])}</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-coral-50 text-coral-600 transition group-hover:bg-coral-500 group-hover:text-white">
              <Icon name="arrow-right" size={19} />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

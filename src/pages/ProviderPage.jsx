import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import Rating from '../components/Rating';
import ReviewList from '../components/ReviewList';
import ServiceCard from '../components/ServiceCard';
import { EmptyState, ErrorState, InlineError } from '../components/StatePanel';
import { PageLoader } from '../components/Skeletons';
import { useProvider, useProviderReviews } from '../hooks/useProvider';
import { pluralize } from '../utils/format';

export default function ProviderPage() {
  const { id } = useParams();
  const [visibleReviews, setVisibleReviews] = useState(5);
  const providerQuery = useProvider(id);
  const provider = providerQuery.data;
  const reviewsQuery = useProviderReviews(provider);
  const reviews = useMemo(() => (reviewsQuery.data || []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)), [reviewsQuery.data]);

  if (providerQuery.isLoading) return <PageLoader />;
  if (providerQuery.isError || !provider) {
    return <div className="container-shell py-16"><ErrorState title="Специалист не найден" message="Не удалось загрузить профиль. Возможно, ссылка устарела." onRetry={providerQuery.refetch} /><div className="mt-6 text-center"><Link to="/" className="btn-secondary">Вернуться в каталог</Link></div></div>;
  }

  return (
    <div className="container-shell py-7 sm:py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-400"><Link to="/" className="hover:text-ink">Каталог</Link><Icon name="chevron-right" size={13} /><span className="text-slate-600">Профиль специалиста</span></nav>
      <section className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-10">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[50px] border-white/[0.04]" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Avatar name={provider.name} size="xl" className="ring-4 ring-white/10" />
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Специалист Bookly</p>
            <h1 className="mt-2 font-display text-2xl font-bold sm:text-4xl">{provider.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <Rating value={provider.rating} className="[&_span]:!text-white" />
              <span className="flex items-center gap-2"><Icon name="briefcase" size={17} />{provider.services.length} {pluralize(provider.services.length, ['услуга', 'услуги', 'услуг'])}</span>
              <span className="flex items-center gap-2"><Icon name="users" size={17} />{provider.reviews_count} {pluralize(provider.reviews_count, ['отзыв', 'отзыва', 'отзывов'])}</span>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-2 text-xs font-bold text-emerald-300"><Icon name="shield" size={16} />Профиль проверен</span>
        </div>
      </section>

      <section className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div><h2 className="text-xl font-extrabold">О специалисте</h2><p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{provider.bio}</p></div>
        <div className="hidden h-16 w-px bg-slate-200 sm:block" />
        <div className="flex items-center gap-3 text-sm font-bold text-slate-500"><span className="grid h-11 w-11 place-items-center rounded-full bg-sage text-emerald-700"><Icon name="calendar" /></span>Удобная запись<br />на 14 дней вперёд</div>
      </section>

      <section className="mt-12">
        <div className="mb-6"><p className="eyebrow">Выберите своё</p><h2 className="mt-2 text-2xl font-extrabold">Услуги специалиста</h2></div>
        {provider.services.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{provider.services.map((service) => <ServiceCard key={service.id} service={service} />)}</div> : <EmptyState icon="briefcase" title="Услуг пока нет" message="Специалист скоро добавит доступные услуги." />}
      </section>

      <section className="mt-12 grid items-start gap-8 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="mb-5"><p className="eyebrow">Что говорят клиенты</p><h2 className="mt-2 text-2xl font-extrabold">Отзывы</h2></div>
          <div className="card px-5 sm:px-6">
            {reviewsQuery.isError ? <div className="py-5"><InlineError message="Не удалось загрузить отзывы" onRetry={reviewsQuery.refetch} /></div> : (
              <>
                <ReviewList reviews={reviews.slice(0, visibleReviews)} isLoading={reviewsQuery.isLoading} showService />
                {!reviewsQuery.isLoading && reviews.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Отзывов пока нет.</p>}
                {visibleReviews < reviews.length && <div className="border-t border-slate-100 py-5 text-center"><button onClick={() => setVisibleReviews((count) => count + 5)} className="btn-secondary">Показать ещё</button></div>}
              </>
            )}
          </div>
        </div>
        <aside className="card bg-sage/40 p-6 lg:sticky lg:top-24">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-emerald-700"><Icon name="sparkles" /></span>
          <h2 className="mt-5 text-lg font-extrabold">Понравился специалист?</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">Выберите услугу и свободный слот. Подтверждение придёт сразу.</p>
          <a href="#" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="btn-dark mt-5 w-full">Выбрать услугу<Icon name="arrow-up" size={17} /></a>
        </aside>
      </section>
    </div>
  );
}

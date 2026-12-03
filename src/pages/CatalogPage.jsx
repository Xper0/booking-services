import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import FilterPanel from '../components/FilterPanel';
import ServiceCard from '../components/ServiceCard';
import { EmptyState, ErrorState } from '../components/StatePanel';
import { CatalogSkeleton } from '../components/Skeletons';
import { useCategories, useServices } from '../hooks/useServices';
import { useDebouncedValue } from '../hooks/useDebouncedValue';

const initialFilters = { category: '', city: '', min_price: '', max_price: '', min_rating: '' };

export default function CatalogPage() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debouncedQuery = useDebouncedValue(query.trim());
  const categoriesQuery = useCategories();
  const params = useMemo(() => ({
    q: debouncedQuery || undefined,
    ...Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, value || undefined])),
  }), [debouncedQuery, filters]);
  const servicesQuery = useServices(params);
  const services = servicesQuery.data?.pages.flatMap((page) => Array.isArray(page.items) ? page.items : []) || [];
  const activeCount = Object.values(filters).filter(Boolean).length;
  const categories = Array.isArray(categoriesQuery.data) ? categoriesQuery.data : [];

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function resetFilters() {
    setFilters(initialFilters);
    setQuery('');
  }

  const filterPanel = (
    <FilterPanel filters={filters} categories={categories} onChange={updateFilter} onReset={resetFilters} activeCount={activeCount} />
  );

  return (
    <>
      <section className="container-shell pt-5 sm:pt-8">
        <div className="relative isolate overflow-hidden rounded-3xl bg-ink px-5 py-10 text-white sm:px-10 sm:py-14 lg:px-16">
          <div className="absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full border-[70px] border-white/[0.04]" />
          <div className="absolute -bottom-32 right-1/3 -z-10 h-72 w-72 rounded-full bg-coral-500/10 blur-2xl" />
          <div className="max-w-3xl">
            <p className="eyebrow !text-coral-500">Бронируйте без звонков</p>
            <h1 className="text-balance mt-4 font-display text-3xl font-bold leading-[1.2] sm:text-5xl">Ваше время.<br /><span className="text-coral-500">Ваши правила.</span></h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">Найдите своего специалиста и выберите удобное время — от стрижки до генеральной уборки.</p>
            <label className="relative mt-8 block max-w-2xl">
              <span className="sr-only">Поиск услуги или специалиста</span>
              <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-14 w-full rounded-2xl bg-white py-3 pl-12 pr-4 text-sm font-medium text-ink shadow-xl placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-coral-500/30 sm:pr-36" placeholder="Услуга или специалист" />
              <span className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500 sm:block">Без звонков</span>
            </label>
          </div>
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => (
              <button key={category.id} onClick={() => updateFilter('category', filters.category === category.slug ? '' : category.slug)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${filters.category === category.slug ? 'border-coral-500 bg-coral-500 text-white' : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'}`}>{category.name}</button>
            ))}
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-3 text-center sm:max-w-2xl">
          <div className="rounded-2xl bg-white px-2 py-4"><p className="font-display text-lg font-bold">10</p><p className="mt-1 text-[11px] font-semibold text-slate-400 sm:text-xs">специалистов</p></div>
          <div className="rounded-2xl bg-white px-2 py-4"><p className="font-display text-lg font-bold">4,8</p><p className="mt-1 text-[11px] font-semibold text-slate-400 sm:text-xs">средний рейтинг</p></div>
          <div className="rounded-2xl bg-white px-2 py-4"><p className="font-display text-lg font-bold">24/7</p><p className="mt-1 text-[11px] font-semibold text-slate-400 sm:text-xs">онлайн-запись</p></div>
        </div>
      </section>

      <section className="container-shell py-10 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="card sticky top-24 hidden p-5 lg:block">{filterPanel}</aside>
          <div>
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Подберём под вас</p>
                <h2 className="mt-1 text-2xl font-extrabold">{debouncedQuery ? `По запросу «${debouncedQuery}»` : 'Все услуги'}</h2>
                {!servicesQuery.isLoading && !servicesQuery.isError && <p className="mt-1 text-sm text-slate-400">Показано: {services.length}</p>}
              </div>
              <button onClick={() => setFiltersOpen(true)} className="btn-secondary !px-4 lg:hidden"><Icon name="sliders" size={18} /><span className="hidden sm:inline">Фильтры</span>{activeCount > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-coral-500 text-[11px] text-white">{activeCount}</span>}</button>
            </div>

            {servicesQuery.isLoading && <CatalogSkeleton />}
            {servicesQuery.isError && <ErrorState message="Не удалось загрузить каталог. Проверьте соединение или повторите запрос." onRetry={servicesQuery.refetch} />}
            {!servicesQuery.isLoading && !servicesQuery.isError && services.length === 0 && (
              <EmptyState title="Ничего не нашли" message="Попробуйте изменить запрос или сбросить фильтры — подходящие специалисты обязательно найдутся." action={<button className="btn-primary" onClick={resetFilters}>Сбросить фильтры</button>} />
            )}
            {services.length > 0 && (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {services.map((service) => <ServiceCard key={service.id} service={service} />)}
                  {servicesQuery.isFetchingNextPage && Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton h-96" />)}
                </div>
                {servicesQuery.hasNextPage && (
                  <div className="mt-10 text-center">
                    <button onClick={servicesQuery.fetchNextPage} disabled={servicesQuery.isFetchingNextPage} className="btn-secondary min-w-52">
                      {servicesQuery.isFetchingNextPage ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-ink" />Загружаем…</> : <>Загрузить ещё<Icon name="chevron-down" size={17} /></>}
                    </button>
                  </div>
                )}
                {!servicesQuery.hasNextPage && services.length >= 12 && <p className="mt-10 text-center text-sm text-slate-400">Вы посмотрели все подходящие услуги</p>}
              </>
            )}
          </div>
        </div>
      </section>
      <Modal isOpen={filtersOpen} onClose={() => setFiltersOpen(false)} title="Фильтры">
        {filterPanel}
        <button className="btn-primary mt-6 w-full" onClick={() => setFiltersOpen(false)}>Показать услуги</button>
      </Modal>
    </>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      <div className="skeleton aspect-[16/10] !rounded-none" />
      <div className="space-y-4 p-5">
        <div className="flex justify-between"><div className="skeleton h-5 w-20" /><div className="skeleton h-5 w-12" /></div>
        <div className="skeleton h-6 w-11/12" />
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-4 w-1/2" />
        <div className="flex justify-between border-t border-slate-100 pt-4"><div className="skeleton h-7 w-24" /><div className="skeleton h-10 w-10 !rounded-full" /></div>
      </div>
    </div>
  );
}

export function CatalogSkeleton() {
  return <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <ServiceCardSkeleton key={index} />)}</div>;
}

export function ServiceDetailsSkeleton() {
  return (
    <div className="container-shell py-8" aria-label="Загрузка услуги">
      <div className="skeleton h-5 w-64" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div><div className="skeleton aspect-[16/8] w-full" /><div className="skeleton mt-7 h-10 w-3/4" /><div className="skeleton mt-4 h-5 w-1/2" /><div className="skeleton mt-8 h-28 w-full" /></div>
        <div className="skeleton h-96 w-full" />
      </div>
    </div>
  );
}

export function ReviewSkeleton() {
  return <div className="border-b border-slate-100 py-6"><div className="flex gap-3"><div className="skeleton h-10 w-10 !rounded-full" /><div className="flex-1 space-y-3"><div className="skeleton h-4 w-40" /><div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-4/5" /></div></div></div>;
}

export function BookingSkeleton() {
  return <div className="card flex gap-5 p-5"><div className="skeleton h-24 w-28" /><div className="flex-1 space-y-3"><div className="skeleton h-6 w-2/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-9 w-40" /></div></div>;
}

export function PageLoader() {
  return <div className="container-shell flex min-h-[60vh] items-center justify-center"><div className="text-center"><span className="mx-auto block h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-coral-500" /><p className="mt-4 text-sm font-semibold text-slate-500">Загружаем ваши данные…</p></div></div>;
}

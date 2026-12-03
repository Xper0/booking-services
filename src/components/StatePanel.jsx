import Icon from './Icon';

export function ErrorState({ title = 'Что-то пошло не так', message = 'Не удалось загрузить данные. Попробуйте ещё раз.', onRetry, compact = false }) {
  return (
    <div className={`card flex flex-col items-center px-6 text-center ${compact ? 'py-8' : 'py-14'}`} role="alert">
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-coral-50 text-coral-600"><Icon name="alert" size={26} /></span>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-secondary mt-6"><Icon name="refresh" size={17} />Попробовать снова</button>}
    </div>
  );
}

export function EmptyState({ icon = 'search', title = 'Здесь пока пусто', message, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Icon name={icon} size={29} /></span>
      <h2 className="text-xl font-extrabold">{title}</h2>
      {message && <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function InlineError({ message, onRetry }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700" role="alert">
      <Icon name="alert" size={19} className="mt-0.5 shrink-0" />
      <div className="flex-1"><p>{message}</p>{onRetry && <button className="mt-2 font-bold underline" onClick={onRetry}>Повторить</button>}</div>
    </div>
  );
}

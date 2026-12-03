import Icon from './Icon';

export default function AuthShell({ eyebrow, title, subtitle, children }) {
  return (
    <div className="container-shell py-8 sm:py-12">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-ink p-10 text-white lg:flex lg:flex-col">
          <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full border-[60px] border-white/[0.04]" />
          <div className="absolute -right-20 top-20 h-56 w-56 rounded-full bg-coral-500/10 blur-2xl" />
          <p className="eyebrow relative">Всё под контролем</p>
          <h2 className="relative mt-5 font-display text-3xl font-bold leading-snug">Больше времени<br /><span className="text-coral-500">для себя.</span></h2>
          <p className="relative mt-5 text-sm leading-7 text-slate-300">Один аккаунт для всех записей. Никаких звонков и потерянных сообщений.</p>
          <div className="relative mt-10 space-y-5">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-coral-500"><Icon name="calendar" /></span><span className="text-sm font-semibold">Напомним о предстоящем визите</span></div>
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-coral-500"><Icon name="refresh" /></span><span className="text-sm font-semibold">Легко отменить бронирование</span></div>
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 text-coral-500"><Icon name="shield" /></span><span className="text-sm font-semibold">Ваши данные надёжно защищены</span></div>
          </div>
          <blockquote className="relative mt-auto pt-12 text-sm italic leading-6 text-slate-400">«Bookly — это календарь, который заботится о вас»</blockquote>
        </aside>
        <div className="p-6 sm:p-10 lg:p-12">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

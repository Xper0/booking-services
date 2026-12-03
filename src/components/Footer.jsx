import { Link } from 'react-router-dom';
import Logo from './Logo';
import Icon from './Icon';

export default function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="container-shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-6 text-slate-300">Хорошие специалисты, свободное время и никаких звонков. Bookly помогает позаботиться о себе.</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200"><Icon name="shield" size={15} />Безопасное бронирование</div>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-slate-400">Сервис</h2>
          <div className="space-y-3 text-sm">
            <Link to="/" className="block text-slate-200 hover:text-white">Каталог услуг</Link>
            <Link to="/account" className="block text-slate-200 hover:text-white">Мои бронирования</Link>
            <Link to="/register" className="block text-slate-200 hover:text-white">Создать аккаунт</Link>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-slate-400">Всегда на связи</h2>
          <a href="mailto:hello@bookly.ru" className="text-sm text-slate-200 hover:text-white">hello@bookly.ru</a>
          <p className="mt-3 text-sm leading-6 text-slate-400">Ежедневно, 09:00–21:00<br />Москва и ещё 3 города</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col gap-2 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Bookly. Время для важного.</span>
          <span>Сделано с заботой о вашем времени</span>
        </div>
      </div>
    </footer>
  );
}

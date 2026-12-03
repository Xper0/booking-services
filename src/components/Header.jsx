import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Logo from './Logo';
import Icon from './Icon';
import Avatar from './Avatar';
import { useAuth } from '../hooks/useAuth';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => setIsOpen(false), [location.pathname]);

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-cream/90 backdrop-blur-xl">
      <div className="container-shell flex h-[72px] items-center justify-between gap-5">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Основная навигация">
          <NavLink to="/" className={({ isActive }) => `rounded-lg px-4 py-2 text-sm font-bold ${isActive ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'}`}>Каталог</NavLink>
          {isAuthenticated && (
            <NavLink to="/account" className={({ isActive }) => `rounded-lg px-4 py-2 text-sm font-bold ${isActive ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'}`}>Мои бронирования</NavLink>
          )}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link to="/account" className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-white">
                <Avatar name={user.name} size="sm" />
                <span className="max-w-36 truncate text-sm font-bold">{user.name}</span>
              </Link>
              <button onClick={handleLogout} className="btn-ghost !min-h-10 !px-3" aria-label="Выйти из аккаунта" title="Выйти"><Icon name="logout" size={19} /></button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Войти</Link>
              <Link to="/register" className="btn-dark">Создать аккаунт</Link>
            </>
          )}
        </div>
        <button className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white md:hidden" onClick={() => setIsOpen((value) => !value)} aria-expanded={isOpen} aria-label={isOpen ? 'Закрыть меню' : 'Открыть меню'}>
          <Icon name={isOpen ? 'x' : 'menu'} />
        </button>
      </div>
      {isOpen && (
        <div className="animate-fade-up border-t border-slate-200 bg-white px-4 py-5 shadow-soft md:hidden">
          <nav className="container-shell !px-0" aria-label="Мобильная навигация">
            {isAuthenticated && (
              <div className="mb-4 flex items-center gap-3 rounded-xl bg-cream p-3">
                <Avatar name={user.name} />
                <div className="min-w-0"><p className="truncate font-extrabold">{user.name}</p><p className="truncate text-sm text-slate-500">{user.email}</p></div>
              </div>
            )}
            <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-3 font-bold hover:bg-cream"><Icon name="search" />Каталог услуг</Link>
            {isAuthenticated ? (
              <>
                <Link to="/account" className="flex items-center gap-3 rounded-xl px-3 py-3 font-bold hover:bg-cream"><Icon name="calendar" />Мои бронирования</Link>
                <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-bold text-coral-600 hover:bg-coral-50"><Icon name="logout" />Выйти</button>
              </>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link to="/login" className="btn-secondary">Войти</Link>
                <Link to="/register" className="btn-primary">Регистрация</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import Icon from '../components/Icon';
import PasswordField from '../components/PasswordField';
import { InlineError } from '../components/StatePanel';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/apiError';
import { USE_MOCK } from '../utils/env';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from || '/account';
  const [form, setForm] = useState({ email: location.state?.email || '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isMock = USE_MOCK;

  function validate(values) {
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Введите корректный email';
    if (values.password.length < 6) nextErrors.password = 'Пароль должен содержать не менее 6 символов';
    return nextErrors;
  }

  function update(field) {
    return (event) => {
      const next = { ...form, [field]: event.target.value };
      setForm(next);
      if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
      setServerError('');
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setIsSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate(from, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error, 'Не удалось войти. Проверьте email и пароль.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isAuthenticated) return <Navigate to={from} replace />;

  return (
    <AuthShell eyebrow="С возвращением" title="Войти в Bookly" subtitle="Ваши записи и любимые специалисты уже ждут.">
      {location.state?.registered && <div className="mb-5 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"><Icon name="check-circle" size={19} className="shrink-0" />Аккаунт создан! Теперь войдите с помощью email и пароля.</div>}
      {serverError && <div className="mb-5"><InlineError message={serverError} /></div>}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <label className="block" htmlFor="login-email"><span className="label">Email</span><span className="relative block"><Icon name="mail" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input id="login-email" className={`input !pl-11 ${errors.email ? '!border-red-400' : ''}`} type="email" inputMode="email" autoComplete="email" placeholder="you@example.ru" value={form.email} onChange={update('email')} aria-invalid={Boolean(errors.email)} /></span>{errors.email && <span className="mt-1.5 block text-xs font-semibold text-red-600">{errors.email}</span>}</label>
        <PasswordField id="login-password" value={form.password} onChange={update('password')} error={errors.password} />
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Входим…</> : <>Войти<Icon name="arrow-right" size={18} /></>}</button>
      </form>
      {isMock && <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-cream p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Демо-доступ</p><p className="mt-1 text-sm font-semibold">demo@bookly.ru <span className="text-slate-300">/</span> demo123</p></div><button className="text-xs font-bold text-coral-600 hover:underline" onClick={() => { setForm({ email: 'demo@bookly.ru', password: 'demo123' }); setErrors({}); }}>Заполнить</button></div></div>}
      <p className="mt-7 text-center text-sm text-slate-500">Ещё нет аккаунта? <Link to="/register" state={{ from }} className="font-extrabold text-coral-600 hover:underline">Зарегистрироваться</Link></p>
    </AuthShell>
  );
}

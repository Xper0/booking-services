import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/AuthShell';
import Icon from '../components/Icon';
import PasswordField from '../components/PasswordField';
import { InlineError } from '../components/StatePanel';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/apiError';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from || '/account';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(values) {
    const nextErrors = {};
    if (values.name.trim().length < 2) nextErrors.name = 'Укажите имя — не менее 2 символов';
    if (!/^\S+@\S+\.\S+$/.test(values.email)) nextErrors.email = 'Введите корректный email';
    if (values.password.length < 6) nextErrors.password = 'Пароль должен содержать не менее 6 символов';
    if (values.confirmPassword !== values.password) nextErrors.confirmPassword = 'Пароли не совпадают';
    return nextErrors;
  }

  function update(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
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
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate('/login', { state: { registered: true, email: form.email.trim(), from } });
    } catch (error) {
      setServerError(getErrorMessage(error, 'Не удалось создать аккаунт. Попробуйте ещё раз.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isAuthenticated) return <Navigate to={from} replace />;

  return (
    <AuthShell eyebrow="Добро пожаловать" title="Создать аккаунт" subtitle="Зарегистрируйтесь, чтобы бронировать услуги и управлять записями.">
      {serverError && <div className="mb-5"><InlineError message={serverError} /></div>}
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <label className="block" htmlFor="register-name"><span className="label">Как вас зовут?</span><span className="relative block"><Icon name="user" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input id="register-name" className={`input !pl-11 ${errors.name ? '!border-red-400' : ''}`} autoComplete="name" placeholder="Имя и фамилия" value={form.name} onChange={update('name')} aria-invalid={Boolean(errors.name)} /></span>{errors.name && <span className="mt-1.5 block text-xs font-semibold text-red-600">{errors.name}</span>}</label>
        <label className="block" htmlFor="register-email"><span className="label">Email</span><span className="relative block"><Icon name="mail" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input id="register-email" className={`input !pl-11 ${errors.email ? '!border-red-400' : ''}`} type="email" inputMode="email" autoComplete="email" placeholder="you@example.ru" value={form.email} onChange={update('email')} aria-invalid={Boolean(errors.email)} /></span>{errors.email && <span className="mt-1.5 block text-xs font-semibold text-red-600">{errors.email}</span>}</label>
        <PasswordField id="register-password" value={form.password} onChange={update('password')} error={errors.password} autoComplete="new-password" />
        <PasswordField id="register-confirm" label="Повторите пароль" value={form.confirmPassword} onChange={update('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" />
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">{isSubmitting ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Создаём аккаунт…</> : <>Зарегистрироваться<Icon name="arrow-right" size={18} /></>}</button>
        <p className="text-center text-[11px] leading-5 text-slate-400">Регистрируясь, вы соглашаетесь с условиями использования сервиса и обработкой персональных данных.</p>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Уже есть аккаунт? <Link to="/login" state={{ from }} className="font-extrabold text-coral-600 hover:underline">Войти</Link></p>
    </AuthShell>
  );
}

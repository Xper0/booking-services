import { useState } from 'react';
import Icon from './Icon';

export default function PasswordField({ id, label = 'Пароль', value, onChange, onBlur, error, autoComplete = 'current-password', placeholder = 'Не менее 6 символов' }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block" htmlFor={id}>
      <span className="label">{label}</span>
      <span className="relative block">
        <Icon name="lock" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input id={id} className={`input !pl-11 !pr-12 ${error ? '!border-red-400' : ''}`} type={visible ? 'text' : 'password'} value={value} onChange={onChange} onBlur={onBlur} autoComplete={autoComplete} placeholder={placeholder} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
        <button type="button" onClick={() => setVisible((current) => !current)} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}><Icon name={visible ? 'eye-off' : 'eye'} size={18} /></button>
      </span>
      {error && <span id={`${id}-error`} className="mt-1.5 block text-xs font-semibold text-red-600">{error}</span>}
    </label>
  );
}

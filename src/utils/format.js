import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export function formatPrice(value) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${hours} ч${rest ? ` ${rest} мин` : ''}`;
}

export function formatSlotDate(value) {
  return format(parseISO(value), 'd MMMM, EEEEEE', { locale: ru });
}

export function formatSlotTime(value) {
  return format(parseISO(value), 'HH:mm');
}

export function formatReviewDate(value) {
  return format(parseISO(value), 'd MMMM yyyy', { locale: ru });
}

export function pluralize(number, forms) {
  const n = Math.abs(number) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

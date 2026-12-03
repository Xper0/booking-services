const knownDetails = {
  invalid_credentials: 'Неверный email или пароль',
  email_taken: 'Пользователь с таким email уже зарегистрирован',
  slot_taken: 'Это время только что заняли. Выберите другой свободный слот.',
  cannot_cancel: 'Это бронирование уже нельзя отменить',
  not_found: 'Запрашиваемые данные не найдены',
};

export function getErrorMessage(error, fallback = 'Не удалось выполнить запрос. Попробуйте ещё раз.') {
  if (!error?.response) return 'Проверьте подключение к интернету и попробуйте ещё раз.';
  const detail = error.response.data?.detail;
  if (typeof detail === 'string') return knownDetails[detail] || detail;
  if (error.response.status === 401) return 'Нужно войти в аккаунт, чтобы продолжить.';
  if (error.response.status >= 500) return 'Сервис временно недоступен. Попробуйте позже.';
  return fallback;
}

import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

export default function ErrorPage() {
  return (
    <div className="container-shell grid min-h-[65vh] place-items-center py-14 text-center">
      <div className="max-w-lg">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-coral-50 text-coral-600"><Icon name="alert" size={38} /></span>
        <p className="eyebrow mt-7">Неожиданная ошибка</p>
        <h1 className="mt-3 text-3xl font-extrabold">Не всё идёт по плану</h1>
        <p className="mt-4 text-sm leading-6 text-slate-500">Попробуйте повторить действие. Если ошибка возникает снова, вернитесь в каталог — ваши бронирования сохранятся.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={() => window.location.reload()} className="btn-primary"><Icon name="refresh" size={17} />Обновить страницу</button><Link to="/" className="btn-secondary">Вернуться в каталог</Link></div>
      </div>
    </div>
  );
}

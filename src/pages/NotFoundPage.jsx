import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

export default function NotFoundPage() {
  return (
    <div className="container-shell grid min-h-[65vh] place-items-center py-14 text-center">
      <div>
        <div className="relative mx-auto w-fit font-display text-8xl font-bold text-ink sm:text-9xl">404<span className="absolute -right-5 -top-3 grid h-12 w-12 place-items-center rounded-full bg-coral-500 text-white"><Icon name="search" size={23} /></span></div>
        <p className="eyebrow mt-8">Страница не найдена</p>
        <h1 className="mt-3 text-3xl font-extrabold">Кажется, вы свернули не туда</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-500">Такой страницы нет или она переехала. Нужные специалисты и услуги всегда можно найти в каталоге.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/" className="btn-primary"><Icon name="home" size={18} />На главную</Link><button onClick={() => window.history.back()} className="btn-secondary"><Icon name="arrow-left" size={17} />Назад</button></div>
      </div>
    </div>
  );
}

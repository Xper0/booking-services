const cities = ['Москва', 'Санкт-Петербург', 'Казань', 'Екатеринбург'];

export default function FilterPanel({ filters, categories, onChange, onReset, activeCount }) {
  const update = (key) => (event) => onChange(key, event.target.value);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-extrabold">Фильтры{activeCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-coral-500 px-1 text-[11px] text-white">{activeCount}</span>}</h2>
        {activeCount > 0 && <button onClick={onReset} className="text-xs font-bold text-slate-400 hover:text-coral-600">Сбросить</button>}
      </div>
      <label className="block"><span className="label">Категория</span><select className="input appearance-none" value={filters.category} onChange={update('category')}><option value="">Все категории</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
      <label className="block"><span className="label">Город</span><select className="input appearance-none" value={filters.city} onChange={update('city')}><option value="">Все города</option>{cities.map((city) => <option key={city}>{city}</option>)}</select></label>
      <fieldset>
        <legend className="label">Цена, ₽</legend>
        <div className="grid grid-cols-2 gap-3">
          <input className="input !px-3" type="number" min="0" step="500" placeholder="От" aria-label="Цена от" value={filters.min_price} onChange={update('min_price')} />
          <input className="input !px-3" type="number" min="0" step="500" placeholder="До" aria-label="Цена до" value={filters.max_price} onChange={update('max_price')} />
        </div>
      </fieldset>
      <label className="block"><span className="label">Рейтинг</span><select className="input appearance-none" value={filters.min_rating} onChange={update('min_rating')}><option value="">Любой рейтинг</option><option value="4.5">От 4,5</option><option value="4.7">От 4,7</option><option value="4.8">От 4,8</option><option value="4.9">От 4,9</option></select></label>
      {activeCount > 0 && <button onClick={onReset} className="btn-secondary w-full">Сбросить всё</button>}
    </div>
  );
}

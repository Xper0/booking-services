import Icon from './Icon';

const themes = {
  'Барберы': { icon: 'scissors', className: 'from-[#D9E4F0] to-[#AFC4D8]', ink: 'text-[#35516B]' },
  'Массаж': { icon: 'heart', className: 'from-[#E9DDD3] to-[#D4BDAB]', ink: 'text-[#765D49]' },
  'Фитнес': { icon: 'activity', className: 'from-[#DCE8D7] to-[#B9CFB0]', ink: 'text-[#43653A]' },
  'Клининг': { icon: 'sparkles', className: 'from-[#D8E8EA] to-[#AFCFD3]', ink: 'text-[#37646B]' },
  'Красота': { icon: 'sun', className: 'from-[#F2DEE5] to-[#DDBAC7]', ink: 'text-[#885369]' },
  'Спа и уход': { icon: 'droplet', className: 'from-[#E4E0F0] to-[#C6BEDD]', ink: 'text-[#615482]' },
};

export default function ServiceArtwork({ service, variant = 0, className = '' }) {
  const theme = themes[service.category] || themes['Спа и уход'];
  return (
    <div className={`relative isolate overflow-hidden bg-gradient-to-br ${theme.className} ${className}`} aria-label={`Иллюстрация: ${service.category}`}>
      <span className={`absolute -right-[8%] -top-[25%] h-[90%] w-[65%] rounded-full border-[18px] border-white/25 ${variant % 2 ? 'rotate-45' : ''}`} />
      <span className="absolute -bottom-[28%] -left-[8%] h-[80%] w-[55%] rounded-full bg-white/20" />
      <span className="absolute left-5 top-4 text-[9px] font-extrabold uppercase tracking-[0.25em] text-white/75">Bookly choice</span>
      <Icon name={theme.icon} size={88} strokeWidth={1.1} className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${theme.ink} ${variant % 2 ? 'rotate-12' : '-rotate-6'}`} />
      <span className={`absolute bottom-4 right-5 font-display text-xs font-bold uppercase tracking-wider ${theme.ink}`}>{service.category}</span>
    </div>
  );
}

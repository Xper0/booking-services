import { Link } from 'react-router-dom';

export default function Logo({ light = false, onClick }) {
  return (
    <Link to="/" onClick={onClick} className="inline-flex items-center gap-2.5" aria-label="Bookly — на главную">
      <span className={`relative grid h-10 w-10 place-items-center rounded-xl ${light ? 'bg-white text-ink' : 'bg-ink text-white'}`}>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
          <path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="m8 15 2.3 2.3L16 12" stroke="#F66B4B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={`font-display text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>bookly</span>
    </Link>
  );
}

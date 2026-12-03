const colors = ['bg-[#E7E2F8] text-[#65558F]', 'bg-[#DDEBE3] text-[#35634C]', 'bg-[#FFE3DA] text-[#A84830]', 'bg-[#E1EBF7] text-[#3D6187]'];

export default function Avatar({ name, size = 'md', className = '' }) {
  const initials = name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const color = colors[(name.length + name.charCodeAt(0)) % colors.length];
  const sizes = { sm: 'h-9 w-9 text-xs', md: 'h-12 w-12 text-sm', lg: 'h-20 w-20 text-xl', xl: 'h-28 w-28 text-3xl' };
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full font-extrabold ${color} ${sizes[size]} ${className}`} aria-hidden="true">
      {initials}
    </span>
  );
}

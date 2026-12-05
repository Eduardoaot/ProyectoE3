export function Avatar({ initials, size = 'md' }: { initials: string; size?: 'md' | 'lg' }) {
  const dim = size === 'lg' ? 'h-20 w-20 text-2xl' : 'h-12 w-12 text-base';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-black font-display font-bold text-orange ring-2 ring-orange ring-offset-2 ring-offset-bg ${dim}`}
    >
      {initials}
    </span>
  );
}

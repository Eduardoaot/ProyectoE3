import { photos } from '../../content/photos';

/** Real product photo with a soft dark fade so badges stay readable. */
export function ProductArt({ slug, large = false, className = '' }: { slug: string; large?: boolean; className?: string }) {
  const photo = photos[slug];
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-line bg-surface2 ${
        large ? 'aspect-square sm:aspect-[4/3.4]' : 'aspect-[4/3]'
      } ${className}`}
    >
      {photo && (
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          style={{ objectPosition: photo.position ?? 'center' }}
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" aria-hidden="true" />
    </div>
  );
}

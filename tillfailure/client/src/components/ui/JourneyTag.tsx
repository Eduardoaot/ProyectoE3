import { journeyTags, type JourneyTag as Tag } from '../../content/site';

export function JourneyTag({ tag }: { tag: Tag }) {
  const t = journeyTags[tag];
  return (
    <span className="chip border-current/40 bg-black/40" style={{ color: t.color, borderColor: `${t.color}66` }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color }} aria-hidden="true" />
      {t.label}
    </span>
  );
}

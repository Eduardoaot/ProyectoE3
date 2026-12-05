import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, type RefObject } from 'react';

/** Orange glow that follows the cursor inside the given container. */
export function CursorGlow({ target }: { target: RefObject<HTMLElement> }) {
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 120, damping: 20 });
  const sy = useSpring(y, { stiffness: 120, damping: 20 });
  const bg = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, rgba(255,107,26,0.20), rgba(255,107,26,0.06) 35%, transparent 65%)`;

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x.set(e.clientX - r.left);
      y.set(e.clientY - r.top);
    };
    el.addEventListener('pointermove', onMove);
    return () => el.removeEventListener('pointermove', onMove);
  }, [target, x, y]);

  return <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" style={{ background: bg }} />;
}

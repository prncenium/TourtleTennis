import { useEffect, useRef, useState } from 'react';

const MARGIN = 14;

/* Anchors a zoom-lightbox panel at the screen point the user clicked,
   clamped so it never overflows the viewport. Falls back to dead-center
   if no origin is given. Pass the returned ref + style to the panel. */
export function useAnchoredZoom(origin) {
  const panelRef = useRef(null);
  const [style, setStyle] = useState(toStyle(origin));

  useEffect(() => {
    setStyle(toStyle(origin));
    if (!origin) return;

    const clamp = () => {
      const el = panelRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const halfW = rect.width / 2;
      const halfH = rect.height / 2;
      const minX = halfW + MARGIN;
      const maxX = Math.max(minX, window.innerWidth  - halfW - MARGIN);
      const minY = halfH + MARGIN;
      const maxY = Math.max(minY, window.innerHeight - halfH - MARGIN);
      const left = Math.min(Math.max(origin.x, minX), maxX);
      const top  = Math.min(Math.max(origin.y, minY), maxY);
      setStyle({ position: 'fixed', left, top, transform: 'translate(-50%, -50%)' });
    };

    const raf = requestAnimationFrame(clamp);
    return () => cancelAnimationFrame(raf);
  }, [origin?.x, origin?.y]);

  return { panelRef, style };
}

function toStyle(origin) {
  return {
    position: 'fixed',
    left: origin?.x ?? '50%',
    top: origin?.y ?? '50%',
    transform: 'translate(-50%, -50%)',
  };
}

/* Works for both mouse/touch clicks (real coordinates) and keyboard
   activation (Enter/Space — falls back to the center of the trigger element). */
export function originFromEvent(e) {
  if (typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
    return { x: e.clientX, y: e.clientY };
  }
  const rect = e.currentTarget.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

import { useEffect, useRef } from 'react';

/** A decorative, pointer-driven wash. It rests when the pointer rests. */
export function AmbientBackdrop() {
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = surface.current;
    if (!node) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let previous = 0;
    let current = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };
    const allowed = () =>
      !reduced.matches && pointer.matches && !document.hidden && !node.closest('[inert]');
    const paint = () => {
      node.style.setProperty('--wash-x', `${(current.x * 180).toFixed(3)}px`);
      node.style.setProperty('--wash-y', `${(current.y * 120).toFixed(3)}px`);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      target = { ...current };
      node.dataset.moving = 'false';
    };
    const tick = (now: number) => {
      if (!allowed()) {
        preference();
        return;
      }
      const elapsed = previous ? Math.min(now - previous, 64) : 16;
      previous = now;
      const blend = 1 - Math.exp(-elapsed / 180);
      current.x += (target.x - current.x) * blend;
      current.y += (target.y - current.y) * blend;
      paint();
      if (Math.abs(target.x - current.x) + Math.abs(target.y - current.y) < 0.002) {
        current = { ...target };
        paint();
        stop();
      } else frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || !allowed()) return;
      node.dataset.moving = 'true';
      frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      // Reconcile preferences on input too, if a browser delays its media event.
      const mode = reduced.matches || !pointer.matches ? 'static' : 'pointer';
      if (node.dataset.mode !== mode) preference();
      if (!allowed()) return;
      target = {
        x: Math.max(-1, Math.min(1, (event.clientX / innerWidth) * 2 - 1)),
        y: Math.max(-1, Math.min(1, (event.clientY / innerHeight) * 2 - 1)),
      };
      start();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.relatedTarget !== null || !allowed()) return;
      target = { x: 0, y: 0 };
      start();
    };
    const preference = () => {
      stop();
      current = { x: 0, y: 0 };
      paint();
      node.dataset.mode = reduced.matches || !pointer.matches ? 'static' : 'pointer';
    };
    const visibility = () => {
      if (document.hidden) stop();
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Tab') stop();
    };
    preference();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerout', leave, { passive: true });
    window.addEventListener('blur', stop);
    window.addEventListener('keydown', keyboard);
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', preference);
    pointer.addEventListener('change', preference);
    return () => {
      stop();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', stop);
      window.removeEventListener('keydown', keyboard);
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', preference);
      pointer.removeEventListener('change', preference);
    };
  }, []);
  return (
    <div
      ref={surface}
      className="ambient-wash"
      data-mode="static"
      data-moving="false"
      aria-hidden="true"
      data-motion-skip
    >
      <div className="ambient-tone ambient-tone-violet" />
      <div className="ambient-tone ambient-tone-cyan" />
    </div>
  );
}

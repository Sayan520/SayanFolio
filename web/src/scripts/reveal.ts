import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scramble } from './scramble';

gsap.registerPlugin(ScrollTrigger);

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Extra delay when we arrived through the page-transition veil. */
export const entryDelay = () => (document.documentElement.dataset.tx ? 0.55 : 0);

/** Decode [data-scramble-in] elements into place as they scroll into view. */
export function scrambleIn(selector = '[data-scramble-in]') {
  if (reduced) return;
  document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    const text = el.dataset.text ?? el.textContent ?? '';
    el.style.visibility = 'hidden';
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => scramble(el, text, { duration: 0.9, delay: entryDelay() }),
    });
  });
}

/** Slide [data-row] elements up in batches; fill any skill gauges inside them. */
export function rowsIn(selector = '[data-row]') {
  if (reduced) return;
  gsap.set(selector, { autoAlpha: 0, y: 24 });
  ScrollTrigger.batch(selector, {
    start: 'top 90%',
    once: true,
    onEnter: (rows) => {
      const d = entryDelay();
      gsap.to(rows, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, delay: d, ease: 'power3.out' });
      rows.forEach((row, i) => {
        const dots = row.querySelectorAll('.gauge i.on');
        if (dots.length)
          gsap.from(dots, { scale: 0, duration: 0.35, stagger: 0.05, delay: d + 0.25 + i * 0.08, ease: 'back.out(2)' });
      });
    },
  });
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced, entryDelay, scrambleIn, rowsIn } from './reveal';

gsap.registerPlugin(ScrollTrigger);

if (!reduced) {
  // Intro statement: words fade in one after another
  document.querySelectorAll<HTMLElement>('[data-reveal-words]').forEach((el) => {
    const words = (el.textContent ?? '').trim().split(/\s+/);
    el.textContent = '';
    const spans = words.map((word) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = word;
      el.append(s, ' ');
      return s;
    });
    gsap.fromTo(spans, { opacity: 0.12 }, { opacity: 1, duration: 0.5, stagger: 0.035, delay: 0.5 + entryDelay(), ease: 'none' });
  });

  // Number stats count up
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix ?? '';
    const o = { v: 0 };
    el.textContent = `0${suffix}`;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () =>
        gsap.to(o, {
          v: end,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => (el.textContent = `${Math.round(o.v)}${suffix}`),
        }),
    });
  });

  scrambleIn();
  rowsIn();
}

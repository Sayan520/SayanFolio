import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scramble } from './scramble';

gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduced) {
  // 1. Intro statement: words fade in one after another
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
    gsap.fromTo(spans, { opacity: 0.12 }, { opacity: 1, duration: 0.5, stagger: 0.035, delay: 0.5, ease: 'none' });
  });

  // 2. Headings / year stats decode into place when they scroll into view
  document.querySelectorAll<HTMLElement>('[data-scramble-in]').forEach((el) => {
    const text = el.dataset.text ?? el.textContent ?? '';
    el.style.visibility = 'hidden';
    ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () => scramble(el, text, { duration: 0.9 }),
    });
  });

  // 3. Number stats count up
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

  // 4. Rows slide up in batches; skill gauges fill dot by dot
  gsap.set('[data-row]', { autoAlpha: 0, y: 24 });
  ScrollTrigger.batch('[data-row]', {
    start: 'top 90%',
    once: true,
    onEnter: (rows) => {
      gsap.to(rows, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
      rows.forEach((row, i) => {
        const dots = row.querySelectorAll('.gauge i.on');
        if (dots.length) gsap.from(dots, { scale: 0, duration: 0.35, stagger: 0.05, delay: 0.25 + i * 0.08, ease: 'back.out(2)' });
      });
    },
  });
}

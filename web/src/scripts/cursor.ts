import gsap from 'gsap';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dot = document.getElementById('cursor');
const ring = document.getElementById('cursor-ring');
const label = document.getElementById('cursor-label');

const STAR = 'polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)';
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function palette() {
  const cs = getComputedStyle(document.documentElement);
  return [1, 2, 3, 4].map((i) => cs.getPropertyValue(`--spark-${i}`).trim() || '#6a3df0');
}

function makeEl(x: number, y: number, size: number, bg: string, star: boolean) {
  const el = document.createElement('i');
  Object.assign(el.style, {
    position: 'fixed', left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px`,
    margin: `${-size / 2}px 0 0 ${-size / 2}px`, background: bg, pointerEvents: 'none', zIndex: '98',
    borderRadius: star ? '0' : '50%', clipPath: star ? STAR : 'none',
    boxShadow: star ? 'none' : `0 0 6px ${bg}`,
  });
  document.body.append(el);
  return el;
}

/** Click magic: expanding ring, a burst of stars, and a scatter of glowing dust. */
function burst(x: number, y: number) {
  const colors = palette();

  // shockwave ring
  const wave = makeEl(x, y, 44, 'transparent', false);
  wave.style.border = `2px solid ${colors[0]}`;
  wave.style.boxShadow = `0 0 14px ${colors[0]}`;
  gsap.fromTo(wave, { scale: 0.2, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => wave.remove() });

  // stars + dust
  const count = 22;
  for (let i = 0; i < count; i++) {
    const star = i < 12;
    const size = star ? rand(10, 20) : rand(3, 6);
    const el = makeEl(x, y, size, colors[i % colors.length], star);
    const angle = (i / count) * Math.PI * 2 + rand(-0.25, 0.25);
    const dist = star ? rand(40, 95) : rand(20, 70);
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    gsap
      .timeline({ onComplete: () => el.remove() })
      .fromTo(el, { x: 0, y: 0, scale: 0, rotation: rand(-60, 60) },
        { x: tx, y: ty, scale: 1, rotation: `+=${rand(-200, 200)}`, duration: rand(0.35, 0.5), ease: 'power3.out' })
      .to(el, { y: ty + rand(14, 34), scale: 0, opacity: 0, duration: rand(0.45, 0.8), ease: 'power1.in' }, '>-0.08');
  }
}

if (dot && ring && matchMedia('(pointer: fine)').matches) {
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3' });

  // Only take over the pointer once we've actually seen it move (no stray dot in the corner).
  let live = false;
  addEventListener('mousemove', (e) => {
    if (!live) {
      live = true;
      gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
      document.body.classList.add('has-cursor', 'cursor-live');
    }
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  });
  document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-live'));
  document.addEventListener('mouseenter', () => live && document.body.classList.add('cursor-live'));

  // Hover state: ring swells over anything interactive, label shows data-cursor text.
  let hovering = false;
  const rest = () => gsap.to(ring, { scale: hovering ? 1.7 : 1, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
  document.addEventListener('mouseover', (e) => {
    const t = e.target as HTMLElement;
    hovering = !!t.closest('a, button, [data-cursor], .row, input, textarea, label');
    const tagged = t.closest<HTMLElement>('[data-cursor]');
    if (label) {
      label.textContent = tagged?.dataset.cursor ?? '';
      label.style.opacity = tagged ? '1' : '0';
    }
    gsap.to(dot, { scale: hovering ? 0.55 : 1, duration: 0.2 });
    rest();
  });

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    gsap.to(ring, { scale: 0.7, duration: 0.1, overwrite: 'auto' });
    if (!reduced) burst(e.clientX, e.clientY);
  });
  document.addEventListener('pointerup', rest);
}

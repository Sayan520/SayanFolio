import gsap from 'gsap';
import { scramble } from './scramble';
import { initPortrait } from './ascii-portrait';
import portrait from '../data/portrait.json';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const booted = document.documentElement.classList.contains('booted');

const canvas = document.getElementById('portrait') as HTMLCanvasElement | null;
const hero = canvas ? initPortrait(canvas, portrait, reduced) : null;

function reveal() {
  hero?.start();
  const els = [...document.querySelectorAll<HTMLElement>('[data-scramble]')];
  gsap.fromTo(
    '.hero-fade',
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.12, delay: reduced ? 0 : 0.8, ease: 'power2.out' },
  );
  els.forEach((el, i) => scramble(el, undefined, { delay: i * 0.18, duration: 1.0, reduced }));
}

function boot() {
  const loader = document.getElementById('loader');
  if (!loader || booted || reduced) {
    loader?.remove();
    reveal();
    return;
  }

  const lines = [...loader.querySelectorAll<HTMLElement>('.boot-line')];
  const step = 0.28;
  const tl = gsap.timeline();
  lines.forEach((l, i) => tl.set(l, { autoAlpha: 1 }, i * step));
  tl.to('.boot-bar > i', { scaleX: 1, duration: lines.length * step, ease: 'none' }, 0);
  tl.to(loader, {
    autoAlpha: 0,
    duration: 0.5,
    delay: 0.35,
    onStart: () => {
      sessionStorage.setItem('booted', '1');
      reveal();
    },
  });
  tl.add(() => loader.remove());
}

boot();

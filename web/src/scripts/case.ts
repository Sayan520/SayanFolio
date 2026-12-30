import gsap from 'gsap';
import { reduced, entryDelay, scrambleIn } from './reveal';

scrambleIn();

if (!reduced) {
  const shot = document.querySelector<HTMLElement>('[data-shot]');
  if (shot) {
    const img = shot.querySelector('img');
    gsap.set(shot, { clipPath: 'inset(0 0 100% 0)' });
    gsap.set(img, { scale: 1.15 });
    const d = 0.35 + entryDelay();
    gsap.to(shot, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, delay: d, ease: 'power3.inOut' });
    gsap.to(img, { scale: 1, duration: 1.6, delay: d, ease: 'power3.out' });
  }
}

import gsap from 'gsap';
import { scrambleIn, rowsIn } from './reveal';
import { scramble } from './scramble';
import { chime } from './sound';

scrambleIn();
rowsIn();

// Set PUBLIC_API_URL (see .env.example) when the Flask backend is deployed.
const API = (import.meta.env.PUBLIC_API_URL as string | undefined) ?? 'http://localhost:5000';

const form = document.getElementById('contactForm') as HTMLFormElement;
const status = document.getElementById('status')!;
const toast = document.getElementById('toast')!;
const face = document.getElementById('face')!;
const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
const label = button.querySelector<HTMLElement>('.lbl')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

let faceTimer = 0;
function setFace(text: string, revert = 0) {
  scramble(face, text, { duration: 0.35, reduced });
  clearTimeout(faceTimer);
  if (revert) faceTimer = window.setTimeout(() => setFace(':)'), revert);
}

let toastTimer = 0;
function notify(message: string, ok: boolean) {
  status.textContent = message;
  toast.textContent = `${ok ? '[ OK ]' : '[ ERROR ]'} ${message}`;
  gsap.killTweensOf(toast);
  gsap.fromTo(toast, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.3 });
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => gsap.to(toast, { autoAlpha: 0, duration: 0.3 }), 4000);
}

form.addEventListener('focusin', () => setFace(':|'));
form.addEventListener('focusout', (e) => {
  if (!form.contains((e as FocusEvent).relatedTarget as Node)) setFace(':)');
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;

  const fd = new FormData(form);
  const payload = Object.fromEntries(['name', 'email', 'subject', 'message'].map((k) => [k, String(fd.get(k) ?? '').trim()]));

  button.disabled = true;
  label.textContent = '[ Sending… ]';
  status.textContent = '';
  setFace(':P');

  try {
    const res = await fetch(`${API}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    let message = '';
    try {
      message = ((await res.json()) as { message?: string }).message ?? '';
    } catch {
      /* non-JSON response */
    }
    if (res.ok) {
      notify(message || 'Message sent successfully!', true);
      setFace(':D', 4000);
      chime();
      form.reset();
    } else {
      notify(message || 'Something went wrong. Please try again later.', false);
      setFace(':(', 4000);
    }
  } catch {
    notify('Server error. Please try again later.', false);
    setFace(':(', 4000);
  } finally {
    button.disabled = false;
    label.textContent = '[ Send message → ]';
  }
});

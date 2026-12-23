/**
 * Playback for the animated figures. It runs only while the figure is on screen and the tab is visible,
 * never starts by itself when the visitor prefers reduced motion, and leaves a complete still frame without JavaScript.
 *
 * Expected markup inside `root`, all optional: [data-play] and [data-replay] buttons, [data-scrub] range input,
 * [data-controls] wrapper that stays hidden until the script runs.
 */
interface Options {
  root: HTMLElement;
  /** Length of the sequence in seconds of match time. */
  duration: number;
  /** Playback speed, 1 is real time. */
  speed: number;
  /** Moment shown as the still frame, in seconds. */
  still: number;
  /** Seconds to hold on the still frame and on the last frame. */
  hold?: number;
  draw: (t: number) => void;
  /** Called when playback starts over by itself. */
  onLoop?: () => void;
}

export function createPlayer({ root, duration, speed, still, hold = 1.8, draw, onLoop }: Options) {
  const playButton = root.querySelector<HTMLButtonElement>('[data-play]');
  const scrub = root.querySelector<HTMLInputElement>('[data-scrub]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let t = still;
  let wanted = !reduced.matches;
  let visible = false;
  let raf = 0;
  let last = 0;
  let holding = hold;

  const fill = () => scrub?.style.setProperty('--p', `${(t / duration) * 100}%`);
  const render = () => {
    draw(t);
    if (scrub) scrub.value = String(t);
    fill();
  };
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (holding > 0) {
      holding -= dt;
      if (holding <= 0 && t >= duration) { t = 0; onLoop?.(); }
    } else {
      const next = t + dt * speed;
      if (t < still && next >= still) { t = still; holding = hold; }
      else if (next >= duration) { t = duration; holding = hold / 2; }
      else t = next;
      render();
    }
    raf = requestAnimationFrame(tick);
  };
  const update = () => {
    const run = wanted && visible && !document.hidden;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    root.dataset.running = String(run);
    if (playButton) {
      playButton.dataset.state = wanted ? 'playing' : 'paused';
      playButton.querySelector('[data-play-label]')!.textContent = wanted ? 'Pause' : 'Play';
    }
  };

  playButton?.addEventListener('click', () => { wanted = !wanted; holding = 0; if (wanted && t >= duration) t = 0; update(); });
  root.querySelector('[data-replay]')?.addEventListener('click', () => { t = 0; holding = 0; wanted = true; render(); update(); });
  scrub?.addEventListener('input', () => { t = Number(scrub.value); wanted = false; holding = 0; draw(t); fill(); update(); });
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', () => { if (reduced.matches) { wanted = false; update(); } });
  new IntersectionObserver(([entry]) => { visible = entry!.isIntersecting; update(); }, { threshold: 0.2 }).observe(root);

  root.querySelectorAll<HTMLElement>('[data-controls]').forEach((el) => { el.hidden = false; });
  render();
  update();
}

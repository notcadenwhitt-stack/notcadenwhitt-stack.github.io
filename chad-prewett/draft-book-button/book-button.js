// The Book Chad button in the menu: a basketball. It spins once and stops the way everyone knows a ball: seams crossing, a curve each side.
// It plays for a mouse, for keyboard focus, and once as the phone menu opens. With reduced motion the seams just appear.
document.querySelectorAll('.top .ball').forEach((b) => {
  const path = b.querySelector('path'),
    nav = b.closest('nav'),
    still = matchMedia('(prefers-reduced-motion: reduce)');

  // The four seams on a ball of radius 1: two straight round it, and a curve on each side
  const seams = [
    (t) => [0, Math.sin(t), Math.cos(t)],
    (t) => [Math.sin(t), 0, Math.cos(t)],
    (t) => side(1, t),
    (t) => side(-1, t),
  ];
  function side(s, t) {
    const y = 0.87 * Math.sin(t), z = 1.73 * Math.cos(t), r = Math.hypot(1, y, z);
    return [s / r, y / r, z / r];
  }
  const TILT = (-10 * Math.PI) / 180, C = Math.cos(TILT), S = Math.sin(TILT);
  const dots = seams.map((f) => Array.from({ length: 97 }, (_, i) => f((i / 48) * Math.PI)).map(([x, y, z]) => [C * x - S * y, S * x + C * y, z]));

  // Turn the ball by `a` round a slanted line and draw the half that faces us
  const U = 0.5, V = Math.sqrt(3) / 2;
  function draw(a) {
    const w = b.offsetWidth, h = b.offsetHeight, R = w * 0.4 + 51, c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    let d = '';
    for (const seam of dots) {
      let pen = 'M';
      for (const [x, y, z] of seam) {
        if (-V * s * x + U * s * y + c * z < 0.03) {
          pen = 'M';
          continue;
        }
        d += pen + (w / 2 + R * ((c + U * U * k) * x + U * V * k * y + V * s * z)).toFixed(1) + ' ' + (h / 2 - R * (U * V * k * x + (c + V * V * k) * y - U * s * z)).toFixed(1);
        pen = 'L';
      }
    }
    path.setAttribute('d', d);
  }

  const TURN = Math.PI * 2;
  let raf = 0;
  function spin(from, to, time) {
    cancelAnimationFrame(raf);
    if (still.matches) return draw(0);
    let t0;
    const step = (t) => {
      const q = Math.min(1, (t - (t0 ??= t)) / time);
      draw(from + (to - from) * (1 - (1 - q) ** 3));
      if (q < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  const on = () => {
    b.classList.add('go');
    spin(TURN, 0, 1000);
  };
  const off = () => {
    if (!b.classList.contains('go')) return;
    b.classList.remove('go');
    spin(0, TURN / 4, 500);
  };

  const open = () => nav.classList.contains('open');
  b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on());
  b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && !open() && !b.matches(':focus-visible') && off());
  b.addEventListener('focus', () => b.matches(':focus-visible') && !b.classList.contains('go') && on());
  b.addEventListener('blur', () => !open() && off());
  new MutationObserver(() => (open() ? !b.classList.contains('go') && setTimeout(() => open() && on(), 250) : off())).observe(nav, { attributeFilter: ['class'] });
  addEventListener('resize', () => b.classList.contains('go') && draw(0));
});

// this test page only: Menu opens in place, and on a phone the first one starts open
document.querySelectorAll('.top').forEach((top, i) => {
  const menu = top.querySelector('.menu'), nav = top.querySelector('nav');
  const set = (o) => {
    nav.classList.toggle('open', o);
    menu.setAttribute('aria-expanded', o);
    menu.setAttribute('aria-label', o ? 'Close the menu' : 'Menu');
    menu.textContent = o ? 'Close' : 'Menu';
  };
  if (!i && matchMedia('(max-width: 59.99rem)').matches) set(true);
  menu.onclick = () => set(!nav.classList.contains('open'));
});
document.addEventListener('click', (e) => e.target.closest('a[href^="#"]') && e.preventDefault());

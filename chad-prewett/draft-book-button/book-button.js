// The Book Chad button in the menu. .go is the "on" state: a mouse over it, keyboard focus, or the phone menu opening.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // 2, the ball: a basketball's seams on a real sphere, drawn flat. It rests on a panel with no seam in view
  const rad = Math.PI / 180;
  const curves = [
    (t) => [0, Math.sin(t), Math.cos(t)],
    (t) => [Math.sin(t), 0, Math.cos(t)],
    ...[1, -1].map((side) => (t) => {
      const h = (52 + 14 * Math.cos(2 * t)) * rad;
      return [side * Math.cos(h), Math.sin(h) * Math.sin(t), Math.sin(h) * Math.cos(t)];
    }),
  ];
  const turn = ([x, y, z], u, v, a) => {
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [(c + u * u * k) * x + u * v * k * y + v * s * z, u * v * k * x + (c + v * v * k) * y - u * s * z, -v * s * x + u * s * y + c * z];
  };
  // how it stops: tipped 26 degrees back and 4 to the side, so the seams stand left, right and between the two words
  const stop = (p) => {
    const [x, y, z] = turn(p, 1, 0, 26 * rad), c = Math.cos(4 * rad), s = -Math.sin(4 * rad);
    return [c * x - s * y, s * x + c * y, z];
  };
  const REST = 265 * rad, U = Math.cos(65 * rad), V = Math.sin(65 * rad);
  function ball(b) {
    const path = b.querySelector('path');
    const seams = curves.map((f) => Array.from({ length: 73 }, (_, i) => stop(f((i / 36) * Math.PI))));
    let at = REST, raf = 0;
    const draw = (a) => {
      at = a;
      const w = b.offsetWidth, h = b.offsetHeight, R = w * 0.9;
      let d = '';
      for (const seam of seams) {
        let pen = 'M';
        for (const p of seam) {
          const [x, y, z] = turn(p, U, V, a);
          if (z < 0.05) { pen = 'M'; continue; }
          d += pen + (w / 2 - 0.6 + x * R).toFixed(1) + ' ' + (h / 2 - y * R).toFixed(1);
          pen = 'L';
        }
      }
      path.setAttribute('d', d);
    };
    b.ballAt = draw;
    return (on) => {
      cancelAnimationFrame(raf);
      const from = at, to = on ? 0 : REST;
      if (still.matches) return draw(to);
      const t0 = performance.now(), time = (on ? 900 : 650) * Math.max(0.35, Math.abs(to - from) / REST);
      const step = (t) => {
        const q = Math.min(1, Math.max(0, (t - t0) / time));
        draw(from + (to - from) * (1 - (1 - q) ** 3));
        if (q < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
  }

  for (const b of document.querySelectorAll('.bk')) {
    const spin = b.classList.contains('bk-ball') && ball(b);
    if (spin) b.ballAt(REST);
    b.go = (on) => {
      if (b.classList.contains('go') === on) return;
      b.classList.toggle('go', on);
      if (spin) spin(on);
    };
    const nav = b.closest('nav'), opened = () => nav.classList.contains('open');
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && b.go(true));
    b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && !b.matches(':focus-visible') && b.go(false));
    b.addEventListener('focus', () => b.matches(':focus-visible') && b.go(true));
    b.addEventListener('blur', () => !opened() && b.go(false));
    // phone: the menu has just opened. One beat, then it plays once and stays
    new MutationObserver(() => (opened() ? setTimeout(() => opened() && b.seen !== false && b.go(true), 260) : b.go(false))).observe(nav, { attributeFilter: ['class'] });
  }

  // this test page only: every Menu button works. On a phone the first menu under each number starts open, and its button plays each time it scrolls into view
  const phone = matchMedia('(max-width: 59.99rem)');
  const look = new IntersectionObserver((es) => {
    for (const { target: b, isIntersecting: seen } of es) {
      if (!phone.matches) return;
      b.seen = seen;
      if (!seen) b.go(false);
      else if (b.closest('nav').classList.contains('open')) setTimeout(() => b.seen && b.go(true), 350);
    }
  }, { threshold: 1 });
  document.querySelectorAll('.bk').forEach((b) => { b.seen = !phone.matches; look.observe(b); });
  for (const top of document.querySelectorAll('.top')) {
    const menu = top.querySelector('.menu'), nav = top.querySelector('nav');
    top.set = (o) => {
      nav.classList.toggle('open', o);
      menu.setAttribute('aria-expanded', o);
      menu.setAttribute('aria-label', o ? 'Close the menu' : 'Menu');
      menu.textContent = o ? 'Close' : 'Menu';
    };
    if (phone.matches && top.matches('.num + .top')) top.set(true);
    menu.onclick = () => top.set(!nav.classList.contains('open'));
  }
  document.addEventListener('click', (e) => e.target.closest('a[href^="#"]') && e.preventDefault());
})();

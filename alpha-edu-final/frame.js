// Test page: shows ?u=<page> as it looks in a window ?w= by ?h= CSS pixels, scaled to fit this window.
const q = new URLSearchParams(location.search);
const w = +q.get('w') || 2300, h = +q.get('h') || 1300, u = q.get('u') || './';
const s = Math.min((innerWidth - 8) / w, (innerHeight - 8) / h);
document.body.style.margin = '0'; document.body.style.background = '#888';
const f = document.createElement('iframe');
f.src = u; f.width = w; f.height = h;
Object.assign(f.style, { border: '0', transform: `scale(${s})`, transformOrigin: '0 0', background: '#fff' });
document.body.appendChild(f);

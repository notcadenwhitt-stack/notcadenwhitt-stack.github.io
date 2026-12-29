// Runs as the first thing inside the homepage hook, before it paints, so the finished hero never
// flashes before the montage starts. The montage plays once per tab; ?hook plays it again.
(function () {
  var hook = document.currentScript.parentElement;
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  var net = navigator.connection || {};
  if (net.saveData || /2g/.test(net.effectiveType)) return;
  try {
    if (location.search.indexOf('hook') > -1) sessionStorage.removeItem('hook-seen');
    if (sessionStorage.getItem('hook-seen') || location.hash) return;
  } catch (e) { /* storage blocked: just play */ }
  hook.classList.add('is-playing');
})();

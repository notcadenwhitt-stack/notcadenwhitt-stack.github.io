// Runs as the first thing inside the money story, before any of it paints. Setting the live layout
// here keeps the plain fallback hero from flashing while the main script loads.
//
// Someone who already watched or skipped the story in this tab also starts on its last scene
// instead of sitting through it again (Caden, Dec 15). A reload or the Back button keeps the
// browser's own scroll position, and ?intro plays it from the top.
(function () {
  var story = document.currentScript.parentElement;
  // The pinned stage needs about 560px under the header, and motion has to be welcome.
  if (!matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)').matches) return;
  // On a 2G-class link or with data saving on, the scene would take a minute to arrive, so those
  // visitors get the finished still version right away.
  var net = navigator.connection || {};
  if (net.saveData || /2g/.test(net.effectiveType)) return;
  story.classList.add('is-live');
  var fresh = true;
  try {
    if (location.search.indexOf('intro') > -1) sessionStorage.removeItem('intro-seen');
    var nav = performance.getEntriesByType('navigation')[0];
    fresh = !nav || nav.type === 'navigate';
    if (!sessionStorage.getItem('intro-seen') || location.hash) return;
  } catch (e) {
    return; // Storage can be blocked. Then the story simply plays.
  }
  // Shows the last scene, finished, until the main script is ready to draw the right frame.
  document.documentElement.dataset.introSeen = '';
  if (!fresh) return;
  // The live layout's height is fixed in CSS, so the end is reachable before the rest has loaded.
  scrollTo({ top: story.offsetTop + story.offsetHeight - innerHeight, behavior: 'instant' });
})();

// Preview only: take this and its line in layout.html out at launch.
// The web host lets browsers keep a page for ten minutes, so right after an update they can show the old one.
// This asks the host when the page last changed, and loads it again, once, if this copy is older.
(async () => {
  const mine = Date.parse(document.lastModified),
    r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).catch(() => 0),
    said = r && r.ok && r.headers.get('last-modified'),
    key = 'fresh' + location.pathname;
  if (!said || Date.parse(said) - mine < 2000 || sessionStorage.getItem(key) === said) return;
  sessionStorage.setItem(key, said);
  location.reload();
})();

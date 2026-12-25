// GitHub has one not-found page for the whole address, and it's another site's. It loads this first, so a bad address in this folder gets Chad's page instead.
// The green version has its own page, so nobody ends up on the other colors.
{
  const home = '/chad-prewett/',
    green = home + 'draft-green/',
    asked = location.pathname + '/',
    page = (asked.startsWith(green) ? green : home) + '404.html';
  if (asked.startsWith(home) && location.pathname !== page) {
    document.documentElement.style.display = 'none';
    document.title = 'Page not found | Chad Prewett';
    location.replace(page);
  }
}

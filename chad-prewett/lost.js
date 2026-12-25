// GitHub has one not-found page for the whole address, and it's another site's. It loads this first, so a bad address in this folder gets Chad's page instead.
{
  const home = '/chad-prewett/',
    page = home + '404.html';
  if ((location.pathname + '/').startsWith(home) && location.pathname !== page) {
    document.documentElement.style.display = 'none';
    document.title = 'Page not found | Chad Prewett';
    location.replace(page);
  }
}

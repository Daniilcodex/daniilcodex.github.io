if (location.pathname === '/oknapro')
  history.replaceState(null, '', '/oknapro/' + location.search + location.hash);
try {
  if (localStorage.getItem('oknapro-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {}

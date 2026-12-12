if (location.pathname === '/logoped') {
  history.replaceState(null, '', '/logoped/' + location.search + location.hash);
}
try {
  if (localStorage.getItem('speech-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {}

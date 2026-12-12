if (location.pathname === '/barber')
  history.replaceState(null, '', '/barber/' + location.search + location.hash);

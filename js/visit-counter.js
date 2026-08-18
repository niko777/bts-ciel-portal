(function () {
  const el = document.getElementById('visit-count');
  if (!el) return;

  fetch('https://abacus.jasoncameron.dev/hit/btsciel-paulcornu-lisieux/index-visits')
    .then((res) => res.json())
    .then((data) => {
      el.textContent = data.value.toLocaleString('fr-FR');
    })
    .catch(() => {
      el.textContent = '—';
    });
})();

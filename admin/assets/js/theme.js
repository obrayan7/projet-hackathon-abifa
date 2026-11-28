// Sélecteur de thème clair/sombre : le choix est mémorisé, sinon la préférence système est utilisée.
// Aucune dépendance : ce script peut être chargé dans le <head> de toutes les pages.
(function () {
  var KEY = 'skillup-theme';
  var root = document.documentElement;
  if (!root || !root.dataset) return;

  var mq = window.matchMedia || (typeof matchMedia === 'function' ? matchMedia : null);
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* stockage indisponible */ }
  var theme = saved === 'dark' || saved === 'light' ? saved : (mq && mq.matches ? 'dark' : 'light');

  var ICON = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>',
    moon: '<path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8z"/>'
  };
  function iconFor(t) {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (t === 'dark' ? ICON.sun : ICON.moon) + '</svg>';
  }
  var label = function (t) { return t === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'; };
  function apply(t) { root.dataset.theme = t; }
  apply(theme);

  // Le bouton affiche l'icône de la destination (soleil en mode sombre, lune en mode clair).
  window.themeToggleHTML = function (side) {
    var c = 'theme-toggle' + (side === true || side === 'side' ? ' side' : '');
    return '<button type="button" class="' + c + '" data-theme-toggle aria-label="' + label(theme) + '" title="' + label(theme) + '">' + iconFor(theme) + '</button>';
  };
  function sync() {
    if (!document.querySelectorAll) return;
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-label', label(theme));
      b.title = label(theme);
      b.innerHTML = iconFor(theme);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-theme-toggle]');
    if (!b) return;
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, theme); } catch (err) { /* on continue sans persistance */ }
    apply(theme);
    sync();
  });

  // Sur écran tactile, un appui bref affiche aussi le libellé de l'onglet avant la navigation.
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'touch') return;
    var a = e.target && e.target.closest && e.target.closest('.side a[data-label]');
    if (!a || !a.classList) return;
    a.classList.add('show-tip');
    setTimeout(function () { a.classList.remove('show-tip'); }, 1000);
  });

  // Page d'accueil : le bouton est injecté dans le slot du header.
  function mount() {
    if (!document.querySelectorAll) return;
    document.querySelectorAll('[data-theme-slot]').forEach(function (s) {
      if (!s.querySelector || !s.querySelector('[data-theme-toggle]')) s.innerHTML = window.themeToggleHTML();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();

  // Plusieurs onglets ouverts : un changement ailleurs est répercuté ici aussi.
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    theme = e.newValue === 'dark' || e.newValue === 'light' ? e.newValue : (mq && mq.matches ? 'dark' : 'light');
    apply(theme);
    sync();
  });

  // Tant que l'utilisateur n'a pas choisi, on suit la préférence système.
  if (mq && mq.addEventListener) mq.addEventListener('change', function (ev) {
    var current = null;
    try { current = localStorage.getItem(KEY); } catch (e) { /* ignoré */ }
    if (current === 'dark' || current === 'light') return;
    theme = ev.matches ? 'dark' : 'light';
    apply(theme);
    sync();
  });
})();

/* Navigazione mobile (telefono, <= 768px): menu a icone in basso + pagina filtri.
   Condiviso da tutte le pagine; su desktop non compare (il CSS lo nasconde). */
(function () {
  var svg = function (inner) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + inner + '</svg>';
  };
  var ICONS = {
    home: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    map: svg('<path d="M9 4 3.5 6.2v13.3L9 17.3l6 2.2 5.5-2.2V4L15 6.2 9 4Z"/><path d="M9 4v13.3M15 6.2v13.3"/>'),
    add: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>'),
    user: (window.PMIcons && window.PMIcons.user) ||
      svg('<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.9-3.6 3.9-5.5 7.5-5.5s6.6 1.9 7.5 5.5"/>')
  };
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var ITEMS = [
    { id: 'home', href: 'index.html', label: 'Calendario eventi', pages: ['index.html', 'evento.html'] },
    { id: 'map', href: 'mappa.html', label: 'Mappa', pages: ['mappa.html'] },
    { id: 'add', href: 'contatti.html', label: 'Aggiungi evento', pages: ['contatti.html'] },
    { id: 'me', href: 'il-mio-paddock.html', label: 'Il mio Paddock', pages: ['il-mio-paddock.html'] }
  ];

  function build() {
    if (document.querySelector('.mobile-nav')) return;
    var nav = document.createElement('nav');
    nav.className = 'mobile-nav';
    nav.setAttribute('aria-label', 'Navigazione principale');
    nav.innerHTML = ITEMS.map(function (it) {
      var active = it.pages.indexOf(page) !== -1 || (it.id === 'home' && page === '');
      return '<a href="' + it.href + '" class="' + it.id + (active ? ' active' : '') + '" data-id="' + it.id + '"' +
        ' aria-label="' + it.label + '" title="' + it.label + '"' + (active ? ' aria-current="page"' : '') + '>' +
        (it.id === 'me' ? ICONS.user : ICONS[it.id]) + '</a>';
    }).join('');
    document.body.appendChild(nav);

    // Profilo: se sei dentro va al Paddock, altrimenti apre accesso/registrazione
    nav.querySelector('[data-id="me"]').addEventListener('click', function (e) {
      var sb = window.pmSupabase;
      if (!sb || !window.pmOpenAuthModal) return;          // senza login sulla pagina: link normale
      e.preventDefault();
      sb.auth.getSession().then(function (r) {
        var logged = r && r.data && r.data.session && r.data.session.user;
        if (logged) location.href = 'il-mio-paddock.html';
        else window.pmOpenAuthModal({ mode: 'login' });
      }).catch(function () { location.href = 'il-mio-paddock.html'; });
    });
  }

  /* ---- Pagina filtri (home e mappa): tre linee in alto a sinistra ---- */
  function filtersToggle() {
    return document.getElementById('mobileFiltersToggle') || document.getElementById('mapMobileToggle');
  }
  function filtersPanel() {
    return document.getElementById('youtubeLayout') || document.getElementById('filtersHalf');
  }
  function isOpen() {
    var p = filtersPanel();
    return !!p && (p.classList.contains('mobile-panels-open') || p.classList.contains('mobile-open'));
  }

  function buildFilters() {
    var menuBtn = document.getElementById('mobileMenuBtn');
    var toggle = filtersToggle();
    if (!menuBtn || !toggle) return;

    var bar = document.createElement('button');
    bar.type = 'button';
    bar.className = 'mobile-apply-bar';
    document.body.appendChild(bar);

    function counter() {
      var n = document.getElementById('totalEvents');
      return n ? n.textContent.trim() : '';
    }
    function sync() {
      var open = isOpen();
      document.body.classList.toggle('pm-filters-open', open);
      menuBtn.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var c = counter();
      bar.textContent = c ? 'Mostra ' + c + ' eventi' : 'Mostra gli eventi';
    }
    function flip() {
      toggle.click();
      if (!isOpen()) window.scrollTo(0, 0);
    }
    menuBtn.addEventListener('click', function () { flip(); window.scrollTo(0, 0); });
    bar.addEventListener('click', flip);

    var obs = new MutationObserver(sync);
    [filtersPanel(), document.getElementById('totalEvents')].forEach(function (el) {
      if (!el) return;
      obs.observe(el, el.id === 'totalEvents'
        ? { childList: true, characterData: true, subtree: true }
        : { attributes: true, attributeFilter: ['class'] });
    });
    sync();
  }

  function init() { build(); buildFilters(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

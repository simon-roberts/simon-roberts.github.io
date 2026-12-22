// Desktop behaviour: window buttons, Start menu, taskbar state and clock.
// Everything stays readable and navigable if this never runs.
(function () {
  var start = document.getElementById('start');
  var taskLinks = document.querySelectorAll('.taskbar__windows a');

  // --- Windows -------------------------------------------------------------
  function setMinimized(win, minimized) {
    win.classList.toggle('is-minimized', minimized);
    var button = win.querySelector('[data-window-action="minimize"]');
    if (button) button.setAttribute('aria-label', minimized ? 'Restore' : 'Minimize');
  }

  // Bring back a closed or minimized window before the browser scrolls to it.
  function openWindow(hash) {
    var win = hash.length > 1 && document.getElementById(hash.slice(1));
    if (!win || !win.classList.contains('window')) return;
    win.hidden = false;
    setMinimized(win, false);
  }

  document.querySelectorAll('.title-bar-controls').forEach(function (controls) {
    controls.hidden = false;
  });

  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-window-action]');
    if (button) {
      var win = button.closest('.window');
      if (button.getAttribute('data-window-action') === 'close') {
        win.hidden = true;
        start.querySelector('summary').focus({ preventScroll: true });
      } else {
        setMinimized(win, !win.classList.contains('is-minimized'));
      }
      return;
    }

    var link = event.target.closest('a[href*="#"]');
    if (link && link.pathname === location.pathname) openWindow(link.hash);
    if (!event.target.closest('.start') || event.target.closest('.start__menu a')) start.open = false;
  });

  // --- Case studies fold on phones (style.css); this opens and closes them --
  document.querySelectorAll('.case__toggle').forEach(function (toggle) {
    toggle.addEventListener('click', function () {
      var open = toggle.closest('.case').classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !start.open) return;
    start.open = false;
    start.querySelector('summary').focus();
  });

  // --- Taskbar: press the button of the window being read -------------------
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        taskLinks.forEach(function (link) {
          if (link.hash === '#' + entry.target.id) link.classList.toggle('is-active', entry.isIntersecting);
        });
      });
    }, { rootMargin: '-35% 0px -64% 0px' });
    document.querySelectorAll('main > .window[id]').forEach(function (win) { observer.observe(win); });
  }

  // --- Clock ---------------------------------------------------------------
  var clock = document.getElementById('clock');
  function tick() {
    clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  tick();
  clock.hidden = false;
  setInterval(tick, 10000);
})();


(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const views = [...document.querySelectorAll('.view')];
  const links = [...document.querySelectorAll('[data-route]')];

  const menu = document.getElementById('menu');
  const navlinks = document.getElementById('navlinks');
  const menuBackdrop = document.getElementById('menuBackdrop');
  const backtop = document.getElementById('backtop');
  const year = document.getElementById('year');

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let observer = null;
  let currentRoute = 'home';

  function setMenuOpen(open, returnFocus = false) {
    if (!menu || !navlinks || !menuBackdrop) return;

    const mobile = window.matchMedia('(max-width: 760px)').matches;

    navlinks.classList.toggle('open', open);
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);

    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute(
      'aria-label',
      open ? 'Close navigation' : 'Open navigation'
    );

    navlinks.setAttribute(
      'aria-hidden',
      String(!open && mobile)
    );

    navlinks.inert = !open && mobile;

    menuBackdrop.classList.toggle('visible', open);
    menuBackdrop.setAttribute('aria-hidden', String(!open));

    if (open) {
      const firstLink = navlinks.querySelector('a');
      if (firstLink) firstLink.focus();
    } else if (returnFocus) {
      menu.focus();
    }
  }

  function revealNow() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }

    const activeView = document.querySelector('.view.active');
    if (!activeView) return;

    const targets = [...activeView.querySelectorAll('.reveal')];

    if (
      reduceMotion.matches ||
      !('IntersectionObserver' in window)
    ) {
      targets.forEach(el => el.classList.add('show'));
      return;
    }

    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.06,
      rootMargin: '0px 0px 40px 0px'
    });

    targets.forEach(el => {
      el.classList.remove('show');
      observer.observe(el);
    });
  }

  function showRoute(route, updateHistory = true) {
    const menuWasOpen =
      menu?.getAttribute('aria-expanded') === 'true';

    const requested = route || 'home';
    const target = document.getElementById('view-' + requested);
    const safeRoute = target ? requested : 'home';

    currentRoute = safeRoute;

    views.forEach(view => {
      view.classList.toggle(
        'active',
        view.id === 'view-' + safeRoute
      );
    });

    document.querySelectorAll('.navlinks a').forEach(link => {
      const active = link.dataset.route === safeRoute;

      link.classList.toggle('active', active);

      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    if (
      updateHistory &&
      location.hash !== '#' + safeRoute
    ) {
      history.pushState(
        { route: safeRoute },
        '',
        '#' + safeRoute
      );
    }

    setMenuOpen(false, menuWasOpen);

    window.scrollTo({
      top: 0,
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });

    revealNow();
  }

  links.forEach(link => {
    link.addEventListener('click', event => {
      const route = link.dataset.route;
      if (!route) return;

      event.preventDefault();
      showRoute(route);
    });
  });

  if (menu) {
    menu.addEventListener('click', () => {
      setMenuOpen(
        menu.getAttribute('aria-expanded') !== 'true'
      );
    });
  }

  if (menuBackdrop) {
    menuBackdrop.addEventListener('click', () => {
      setMenuOpen(false, true);
    });
  }

  document.addEventListener('keydown', event => {
    if (menu?.getAttribute('aria-expanded') !== 'true') return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setMenuOpen(false, true);
      return;
    }

    if (
      event.key === 'Tab' &&
      window.matchMedia('(max-width: 760px)').matches &&
      navlinks &&
      menu
    ) {
      const focusable = [
        menu,
        ...navlinks.querySelectorAll('a[href]')
      ];

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('popstate', () => {
    showRoute(location.hash.slice(1) || 'home', false);
  });

  window.addEventListener('hashchange', () => {
    const route = location.hash.slice(1) || 'home';

    if (route !== currentRoute) {
      showRoute(route, false);
    }
  });

  window.addEventListener('resize', () => {
    if (!menu || !navlinks) return;

    if (!window.matchMedia('(max-width: 760px)').matches) {
      setMenuOpen(false);
      navlinks.removeAttribute('aria-hidden');
      navlinks.inert = false;
    } else if (
      menu.getAttribute('aria-expanded') !== 'true'
    ) {
      navlinks.setAttribute('aria-hidden', 'true');
      navlinks.inert = true;
    }
  }, { passive: true });

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (backtop) {
    window.addEventListener('scroll', () => {
      backtop.classList.toggle('show', window.scrollY > 450);
    }, { passive: true });

    backtop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? 'auto' : 'smooth'
      });
    });
  }

  if (
    navlinks &&
    window.matchMedia('(max-width: 760px)').matches
  ) {
    navlinks.setAttribute('aria-hidden', 'true');
    navlinks.inert = true;
  }

  if (menuBackdrop) {
    menuBackdrop.setAttribute('aria-hidden', 'true');
  }

  showRoute(location.hash.slice(1) || 'home', false);

})();
                                       

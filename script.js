/* Small enhancements. The portfolio stays readable without JavaScript. */
(() => {
  'use strict';
  const root = document.documentElement;
  const colorMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMedia = window.matchMedia('(max-width: 1023px)');
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const normaliseMotion = value => value === 'on' ? 'full' : value === 'off' ? 'reduced' : value;
  const validTheme = value => value === 'light' || value === 'dark';
  const validMotion = value => value === 'full' || value === 'reduced';
  const fullMotion = () => root.dataset.motion === 'full';
  const themeButtons = [...document.querySelectorAll('.theme-toggle')];
  const motionButtons = [...document.querySelectorAll('.motion-toggle')];

  let currentTheme;
  function applyTheme(value) {
    currentTheme = value;
    root.dataset.theme = value;
    themeButtons.forEach(button => {
      button.setAttribute('aria-label', `Switch to ${value === 'dark' ? 'light' : 'dark'} theme`);
      button.setAttribute('title', `Switch to ${value === 'dark' ? 'light' : 'dark'} theme`);
      const label = button.querySelector('.theme-label');
      if (label) label.textContent = value === 'dark' ? 'Dark theme' : 'Light theme';
    });
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = value === 'dark' ? '#000000' : '#FFFFFF';
  }
  function applyMotion(value) {
    root.dataset.motion = value;
    motionButtons.forEach(button => {
      button.textContent = value === 'full' ? 'Motion on' : 'Motion off';
      button.setAttribute('aria-pressed', String(value === 'reduced'));
      button.setAttribute('aria-label', value === 'full' ? 'Pause decorative animation' : 'Enable decorative animation');
    });
    if (value === 'reduced') {
      document.querySelectorAll('.reveal, .reveal-ready').forEach(el => el.classList.add('is-visible'));
      finishWordmarks();
    }
  }
  // The new theme spreads out from the icon that was pressed. Browsers without
  // view transitions, and visitors with motion off, get an instant switch.
  function revealTheme(button, change) {
    if (!document.startViewTransition || !fullMotion()) { change(); return; }
    const box = (button.querySelector('svg') || button).getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-reveal');
    const transition = document.startViewTransition(change);
    transition.ready.then(() => root.animate(
      {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]},
      {duration: 550, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)'}
    )).catch(() => {});
    transition.finished.finally(() => { if (!--reveals) root.classList.remove('theme-reveal'); });
    reveals++;
  }
  let reveals = 0;
  const storedTheme = read('maulik-theme');
  const storedMotion = normaliseMotion(read('maulik-motion'));
  applyTheme(validTheme(storedTheme) ? storedTheme : colorMedia.matches ? 'dark' : 'light');
  // The timers exist before applying the initial motion setting.
  const wordmarkTimers = new Map();
  const wordmarks = [...document.querySelectorAll('.wordmark-text[data-name]')];
  function finishWordmarks() {
    wordmarkTimers.forEach(timer => clearTimeout(timer));
    wordmarkTimers.clear();
    wordmarks.forEach(el => { el.textContent = el.dataset.name; });
  }
  applyMotion(validMotion(storedMotion) ? storedMotion : motionMedia.matches ? 'reduced' : 'full');
  themeButtons.forEach(button => button.addEventListener('click', () => {
    // currentTheme changes at once, while a reveal applies the theme a frame later.
    const value = currentTheme === 'dark' ? 'light' : 'dark';
    currentTheme = value;
    revealTheme(button, () => applyTheme(currentTheme)); save('maulik-theme', value);
  }));
  motionButtons.forEach(button => button.addEventListener('click', () => {
    const value = fullMotion() ? 'reduced' : 'full';
    applyMotion(value); save('maulik-motion', value);
  }));
  colorMedia.addEventListener('change', event => {
    if (!validTheme(read('maulik-theme'))) applyTheme(event.matches ? 'dark' : 'light');
  });
  motionMedia.addEventListener('change', event => {
    if (!validMotion(normaliseMotion(read('maulik-motion')))) applyMotion(event.matches ? 'reduced' : 'full');
  });

  // Reveal letters without changing the wordmark's final width or accessible name.
  if (fullMotion()) wordmarks.forEach(el => {
    const name = el.dataset.name;
    if (!name || el.getBoundingClientRect().width === 0) return;
    const width = el.getBoundingClientRect().width;
    el.style.minWidth = `${width}px`;
    el.setAttribute('aria-hidden', 'true');
    const link = el.closest('a');
    if (link && !link.hasAttribute('aria-label')) link.setAttribute('aria-label', name);
    let position = 1;
    el.textContent = name.slice(0, position);
    function typeNext() {
      if (!fullMotion()) { el.textContent = name; return; }
      el.textContent = name.slice(0, ++position);
      if (position < name.length) wordmarkTimers.set(el, setTimeout(typeNext, 42));
      else wordmarkTimers.delete(el);
    }
    wordmarkTimers.set(el, setTimeout(typeNext, 42));
  });

  const menu = document.querySelector('#mobile-menu');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileHeader = document.querySelector('.mobile-header');
  let menuOpen = false;
  let inertState = new Map();
  let savedBodyOverflow = '';
  let previousMenuClass = false;
  const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const menuFocusables = () => menu ? [...menu.querySelectorAll(focusableSelector)].filter(el => !el.hidden && el.getClientRects().length > 0) : [];

  function closeMenu(restoreFocus = true) {
    if (!menu || !menuToggle || !menuOpen) return;
    menuOpen = false;
    menu.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.toggle('menu-open', previousMenuClass);
    document.body.style.overflow = savedBodyOverflow;
    inertState.forEach((previous, el) => {
      if (previous === null) el.removeAttribute('inert');
      else el.setAttribute('inert', previous);
    });
    inertState.clear();
    mobileHeader?.classList.remove('header-hidden');
    if (restoreFocus && mobileMedia.matches) menuToggle.focus({preventScroll:true});
  }
  function openMenu() {
    if (!menu || !menuToggle || !mobileMedia.matches || menuOpen) return;
    menuOpen = true;
    previousMenuClass = document.body.classList.contains('menu-open');
    savedBodyOverflow = document.body.style.overflow;
    menu.hidden = false;
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    if (!menu.hasAttribute('aria-label') && !menu.hasAttribute('aria-labelledby')) menu.setAttribute('aria-label', 'Navigation menu');
    if (!menu.hasAttribute('tabindex')) menu.setAttribute('tabindex', '-1');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    mobileHeader?.classList.remove('header-hidden');
    document.body.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
    document.querySelectorAll('main, .sidebar, body > footer, .case-footer').forEach(el => {
      if (el.contains(menu) || menu.contains(el)) return;
      inertState.set(el, el.getAttribute('inert'));
      el.setAttribute('inert', '');
    });
    (menuFocusables()[0] || menu).focus({preventScroll:true});
  }
  menuToggle?.addEventListener('click', () => menuOpen ? closeMenu() : openMenu());
  menu?.querySelectorAll('[data-menu-close]').forEach(button => button.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (!menuOpen) return;
    if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return; }
    if (event.key !== 'Tab') return;
    const items = menuFocusables();
    const first = items[0], last = items[items.length - 1];
    if (!first) { event.preventDefault(); menu.focus(); return; }
    if (!menu.contains(document.activeElement) || (event.shiftKey && document.activeElement === first)) {
      event.preventDefault(); (event.shiftKey ? last : first).focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
  mobileMedia.addEventListener('change', event => {
    if (!event.matches) {
      const wasOpen = menuOpen;
      closeMenu(false);
      if (wasOpen) document.querySelector('.sidebar .wordmark, .case-header .wordmark')?.focus({preventScroll:true});
    }
    mobileHeader?.classList.remove('header-hidden');
  });

  // One scroll and focus operation per in-page navigation.
  document.querySelectorAll('a[href]').forEach(link => link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href, location.href);
    const sameDocument = url.origin === location.origin && url.pathname === location.pathname && url.search === location.search;
    if (menu?.contains(link)) closeMenu(false);
    if (!sameDocument || !url.hash) return;
    let id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const previousTabindex = target.getAttribute('tabindex');
    if (previousTabindex === null) target.setAttribute('tabindex', '-1');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start', behavior:fullMotion() ? 'smooth' : 'instant'});
    if (location.hash !== url.hash) history.pushState(null, '', url.hash);
    if (previousTabindex === null) target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
    mobileHeader?.classList.remove('header-hidden');
  }));

  const navLinks = [...document.querySelectorAll('.navigation a[href^="#"]')];
  const sections = [...document.querySelectorAll('main > section[id], .main-content > section[id]')];
  // One marker slides between the sidebar links instead of jumping.
  const sidebarNav = document.querySelector('.sidebar .navigation');
  const navMarker = sidebarNav && document.createElement('span');
  if (navMarker) {
    navMarker.className = 'nav-marker';
    navMarker.setAttribute('aria-hidden', 'true');
    sidebarNav.append(navMarker);
    sidebarNav.classList.add('has-marker');
  }
  function moveMarker() {
    const active = sidebarNav?.querySelector('[aria-current="location"]');
    if (!navMarker) return;
    navMarker.classList.toggle('is-visible', Boolean(active));
    if (active) navMarker.style.transform = `translateY(${active.offsetTop + active.offsetHeight / 2 - 8}px)`;
  }
  let lastScrollY = window.scrollY;
  let scrollScheduled = false;
  const progress = document.querySelector('.reading-progress');
  function updateScroll() {
    const y = window.scrollY;
    let current;
    sections.forEach(section => { if (section.getBoundingClientRect().top <= Math.max(120, innerHeight * .3)) current = section; });
    navLinks.forEach(link => {
      if (current && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    moveMarker();
    if (mobileHeader && mobileMedia.matches) {
      const focused = mobileHeader.contains(document.activeElement) && document.activeElement !== document.body;
      if (menuOpen || focused || y < 80 || y < lastScrollY - 3) mobileHeader.classList.remove('header-hidden');
      else if (y > lastScrollY + 6) mobileHeader.classList.add('header-hidden');
    }
    if (progress) {
      const travel = root.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${travel > 0 ? Math.min(1, Math.max(0, y / travel)) : 0})`;
    }
    lastScrollY = y;
    scrollScheduled = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(updateScroll); }
  }, {passive:true});
  window.addEventListener('resize', updateScroll);
  mobileHeader?.addEventListener('focusin', () => mobileHeader.classList.remove('header-hidden'));
  updateScroll();

  // All content is painted from the start. This class only adds a small arrival cue.
  if ('IntersectionObserver' in window && fullMotion()) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {rootMargin:'0px 0px -10% 0px', threshold:0.05});
    document.querySelectorAll('.reveal').forEach(el => {
      const section = el.closest('section');
      const first = section?.querySelector('.reveal');
      if (el === first || el.getBoundingClientRect().top < innerHeight) el.classList.add('is-visible');
      else observer.observe(el);
    });
  } else document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));

  const interestText = {
    exploring: 'A little less itinerary. A little more “what’s down that road?”',
    bikes: 'Me, my Trek Marlin 7 and a trail. A good reason to close the laptop.',
    photos: 'A small reminder to look a little closer at ordinary things.',
    cooking: 'Chhole and rice or a proper dal-tadka. Measurements are approximate. The ghee is not.',
    philosophy: 'Currently accepting questions that lead to even more questions.'
  };
  const interestButtons = [...document.querySelectorAll('[data-interest]')];
  function sketch(element) {
    if (!element || !fullMotion()) return;
    element.classList.remove('is-sketching');
    requestAnimationFrame(() => {
      if (fullMotion() && !element.hasAttribute('hidden')) element.classList.add('is-sketching');
    });
  }
  interestButtons.forEach(button => button.addEventListener('click', () => {
    interestButtons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    const note = document.querySelector('.hobby-note');
    if (note) note.textContent = interestText[button.dataset.interest] || '';
    document.querySelectorAll('.hobby-illustration').forEach(illustration => {
      const active = illustration.dataset.scene === button.dataset.interest;
      illustration.toggleAttribute('hidden', !active);
      if (active) sketch(illustration);
      else illustration.classList.remove('is-sketching');
    });
  }));
  interestButtons.forEach((button, index) => button.addEventListener('keydown', event => {
    const next = event.key === 'ArrowRight' ? (index + 1) % interestButtons.length
      : event.key === 'ArrowLeft' ? (index - 1 + interestButtons.length) % interestButtons.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? interestButtons.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault();
    interestButtons[next].focus({preventScroll:true});
    interestButtons[next].click();
  }));
  // Draw once as each illustration arrives. The static artwork works without JS.
  if ('IntersectionObserver' in window) {
    const drawingObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || entry.target.hasAttribute('hidden')) return;
        sketch(entry.target);
        drawingObserver.unobserve(entry.target);
      });
    }, {threshold:0.1});
    document.querySelectorAll('.draw-on-view').forEach(el => drawingObserver.observe(el));
  }
  // Hovering over "curiosity" draws its underline again and spins the star.
  document.querySelectorAll('.hero-word').forEach(word => word.addEventListener('pointerenter', event => {
    const underline = word.querySelector('.hero-underline');
    if (event.pointerType === 'touch' || !underline || !fullMotion()) return;
    underline.classList.remove('is-sketching');
    underline.getBoundingClientRect(); // Restarts the drawing in the same frame.
    underline.classList.add('is-sketching');
  }));
  let copyTimer;
  document.querySelectorAll('.copy-button').forEach(button => button.addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    const email = button.dataset.email || 'maulikchaudhary5@gmail.com';
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(email);
      if (status) status.textContent = 'Copied. See you in the inbox!';
    } catch {
      if (status) status.textContent = 'Select the email address to copy it or click it to say hello.';
    }
    copyTimer = setTimeout(() => { if (status) status.textContent = ''; }, 5000);
  }));
  document.querySelectorAll('.year, #year').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  let greetingTimer;
  function greet() {
    clearTimeout(greetingTimer);
    document.querySelectorAll('.avatar-button').forEach(el => el.classList.add('is-greeting'));
    const status = document.querySelector('.greeting-status');
    if (status) status.textContent = 'Hey, thanks for stopping by!';
    greetingTimer = setTimeout(() => {
      document.querySelectorAll('.avatar-button').forEach(el => el.classList.remove('is-greeting'));
      if (status) status.textContent = '';
    }, 2400);
  }
  document.querySelectorAll('.avatar-button').forEach(button => button.addEventListener('click', greet));
  let typed = '', typedAt = 0;
  document.addEventListener('keydown', event => {
    if (menuOpen || event.altKey || event.ctrlKey || event.metaKey || event.key.length !== 1) return;
    const target = event.target;
    if (target instanceof Element && (target.closest('input, textarea, select') || target.isContentEditable)) return;
    if (Date.now() - typedAt > 1800) typed = '';
    typedAt = Date.now();
    typed = (typed + event.key.toLowerCase()).slice(-5);
    if (typed === 'hello') { typed = ''; document.dispatchEvent(new Event('avatar:replay')); greet(); }
  });
})();

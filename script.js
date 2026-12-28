/* Small enhancements. The portfolio stays readable without JavaScript. */
(() => {
  'use strict';
  const root = document.documentElement;
  const colorMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const normaliseMotion = value => value === 'on' ? 'full' : value === 'off' ? 'reduced' : value;
  const validTheme = value => value === 'light' || value === 'dark';
  const validMotion = value => value === 'full' || value === 'reduced';
  const fullMotion = () => root.dataset.motion === 'full';
  const themeButton = document.querySelector('.theme-toggle');
  const motionButton = document.querySelector('.motion-toggle');

  function applyTheme(value) {
    root.dataset.theme = value;
    const label = `Switch to ${value === 'dark' ? 'light' : 'dark'} theme`;
    themeButton?.setAttribute('aria-label', label);
    themeButton?.setAttribute('title', label);
    const color = document.querySelector('meta[name="theme-color"]');
    if (color) color.content = value === 'dark' ? '#2A251E' : '#F0E6CF';
  }
  function applyMotion(value) {
    root.dataset.motion = value;
    if (!motionButton) return;
    motionButton.textContent = value === 'full' ? 'Motion on' : 'Motion off';
    motionButton.setAttribute('aria-pressed', String(value === 'reduced'));
    motionButton.setAttribute('aria-label', value === 'full' ? 'Pause decorative animation' : 'Enable decorative animation');
  }
  const storedTheme = read('maulik-theme');
  const storedMotion = normaliseMotion(read('maulik-motion'));
  applyTheme(validTheme(storedTheme) ? storedTheme : colorMedia.matches ? 'dark' : 'light');
  applyMotion(validMotion(storedMotion) ? storedMotion : motionMedia.matches ? 'reduced' : 'full');
  themeButton?.addEventListener('click', () => {
    const value = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(value); save('maulik-theme', value);
  });
  motionButton?.addEventListener('click', () => {
    const value = fullMotion() ? 'reduced' : 'full';
    applyMotion(value); save('maulik-motion', value);
  });
  colorMedia.addEventListener('change', event => {
    if (!validTheme(read('maulik-theme'))) applyTheme(event.matches ? 'dark' : 'light');
  });
  motionMedia.addEventListener('change', event => {
    if (!validMotion(normaliseMotion(read('maulik-motion')))) applyMotion(event.matches ? 'reduced' : 'full');
  });

  // Draw each doodle once as it arrives and again on hover.
  function sketch(element) {
    if (!element || !fullMotion()) return;
    element.classList.remove('is-sketching');
    element.getBoundingClientRect(); // Restarts the drawing in the same frame.
    element.classList.add('is-sketching');
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sketch(entry.target);
      observer.unobserve(entry.target);
    }), {threshold: .1});
    document.querySelectorAll('.draw-on-view').forEach(el => observer.observe(el));
  }
  document.querySelectorAll('.hero-word, .hobbies li, .project, .framed').forEach(el => el.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') sketch(el.querySelector('.draw-on-view'));
  }));

  let copyTimer;
  document.querySelector('.copy-button')?.addEventListener('click', async () => {
    const status = document.querySelector('.copy-status');
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText('maulikchaudhary5@gmail.com');
      status.textContent = 'Copied. See you in the inbox!';
    } catch {
      status.textContent = 'Select the address to copy it.';
    }
    copyTimer = setTimeout(() => { status.textContent = ''; }, 5000);
  });
  document.querySelectorAll('.year').forEach(el => { el.textContent = String(new Date().getFullYear()); });

  // Clicking the portrait or typing "hello" gets a wave back.
  const avatar = document.querySelector('.avatar-button');
  let greetingTimer;
  function greet() {
    clearTimeout(greetingTimer);
    const status = document.querySelector('.greeting-status');
    avatar.classList.add('is-greeting');
    status.textContent = 'Hey, thanks for stopping by!';
    greetingTimer = setTimeout(() => {
      avatar.classList.remove('is-greeting');
      status.textContent = '';
    }, 2400);
  }
  if (avatar) {
    avatar.addEventListener('click', greet);
    let typed = '', typedAt = 0;
    document.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.key.length !== 1) return;
      if (Date.now() - typedAt > 1800) typed = '';
      typedAt = Date.now();
      typed = (typed + event.key.toLowerCase()).slice(-5);
      if (typed === 'hello') { typed = ''; document.dispatchEvent(new Event('avatar:replay')); greet(); }
    });
  }
})();

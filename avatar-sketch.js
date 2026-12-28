/* Brings the pencil portrait in index.html to life. The drawing is complete without JavaScript. */
(() => {
  'use strict';
  const root = document.documentElement;
  const button = document.querySelector('.avatar-button');
  const portrait = button?.querySelector('.avatar-sketch');
  if (!portrait) return;
  const motionAllowed = () => root.dataset.motion === 'full';
  const paths = [...portrait.querySelectorAll('path')];
  const drawingTime = 2600;
  let animations = [], timer = 0;

  function finish() {
    clearTimeout(timer);
    animations.forEach(animation => animation.cancel());
    animations = [];
    portrait.style.visibility = '';
  }
  // Strokes follow the order of the paths: guide lines, face, hair, glasses and then clothes.
  function play(delay = 0) {
    finish();
    if (!motionAllowed() || typeof portrait.animate !== 'function') return;
    portrait.style.visibility = 'hidden';
    timer = setTimeout(() => {
      portrait.style.visibility = '';
      const gap = drawingTime / paths.length;
      animations = paths.map((path, index) => path.animate(
        [{strokeDasharray: '1 1', strokeDashoffset: 1, opacity: 0}, {opacity: path.getAttribute('opacity') || 1, offset: .1}, {strokeDasharray: '1 1', strokeDashoffset: 0}],
        {duration: 500, delay: index * gap, easing: 'ease-out', fill: 'backwards'}
      ));
    }, delay);
  }
  // On phones a tap only says hello; the portrait doesn't redraw.
  const touchOnly = window.matchMedia('(hover: none)');
  button.addEventListener('click', () => { if (!touchOnly.matches) play(80); });
  document.addEventListener('avatar:replay', () => play(0));
  // Switching to reduced motion shows every remaining stroke immediately.
  new MutationObserver(() => { if (!motionAllowed()) finish(); }).observe(root, {attributes: true, attributeFilter: ['data-motion']});
  play(300);

  // A curious portrait: the eyes follow the cursor, blink now and then and the
  // eyebrows lift when someone is about to get in touch.
  let pointer = null, scheduled = false;
  function look() {
    scheduled = false;
    const box = portrait.getBoundingClientRect();
    let x = 0, y = 0;
    if (pointer && motionAllowed()) {
      // The eyes sit at 40% of the portrait's height.
      const dx = pointer.x - (box.left + box.width / 2), dy = pointer.y - (box.top + box.height * .4);
      const distance = Math.hypot(dx, dy) || 1, pull = distance / (distance + 90);
      x = dx / distance * pull * 9;
      y = dy / distance * pull * (dy < 0 ? 2 : 4);
    }
    portrait.style.setProperty('--look-x', `${x.toFixed(1)}px`);
    portrait.style.setProperty('--look-y', `${y.toFixed(1)}px`);
  }
  const schedule = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(look); } };
  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    pointer = {x: event.clientX, y: event.clientY};
    schedule();
  }, {passive: true});
  root.addEventListener('pointerleave', () => { pointer = null; schedule(); });
  new MutationObserver(schedule).observe(root, {attributes: true, attributeFilter: ['data-motion']});
  function blink() {
    if (motionAllowed() && !document.hidden) {
      portrait.classList.add('is-blinking');
      setTimeout(() => portrait.classList.remove('is-blinking'), 130);
    }
    setTimeout(blink, 2800 + Math.random() * 4200);
  }
  setTimeout(blink, 5000);
  const raise = on => portrait.classList.toggle('is-surprised', on);
  document.querySelectorAll('a[href^="mailto:"], .copy-button').forEach(link => {
    ['pointerenter', 'focus'].forEach(type => link.addEventListener(type, () => raise(true)));
    ['pointerleave', 'blur'].forEach(type => link.addEventListener(type, () => raise(false)));
  });
})();

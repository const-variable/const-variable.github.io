/* Plays the project card drawings: on hover or keyboard focus with a mouse, and
   once on arrival on touch screens. The scenes end on the static artwork. */
(() => {
  'use strict';
  const root = document.documentElement;
  const fullMotion = () => root.dataset.motion === 'full';
  const duration = {floorplan: 3200, feed: 3000, dashboard: 1800};
  const stops = new Map();

  // The digital twin is computed per frame because four sight lines follow one shopper.
  function track(art, done) {
    const trail = art.querySelector('.il-trail');
    const person = art.querySelector('.il-person');
    const cone = art.querySelector('.il-cone');
    const rays = [...art.querySelectorAll('.il-ray')];
    const cams = [...art.querySelectorAll('.art-cam')];
    const steps = [...art.querySelectorAll('.art-step')];
    const original = trail.getAttribute('points');
    const points = original.split(' ').map(pair => pair.split(',').map(Number));
    const end = points[points.length - 1];
    const head = [Number(rays[0].getAttribute('x2')), Number(rays[0].getAttribute('y2'))];
    const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const order = [1, 0, 2, 3]; // The shopper passes cameras 2, 1, 3 and 4.
    let frame = 0, started;
    art.classList.add('is-tracking');
    function draw(now) {
      started ??= now;
      const progress = Math.min(1, (now - started) / 3000);
      let left = progress * total, segment = 0;
      while (segment < lengths.length - 1 && left > lengths[segment]) left -= lengths[segment++];
      const [a, b] = [points[segment], points[segment + 1]];
      const ratio = Math.min(1, left / lengths[segment]);
      const x = a[0] + (b[0] - a[0]) * ratio, y = a[1] + (b[1] - a[1]) * ratio;
      const dx = x - end[0], dy = y - end[1];
      const bob = progress < 1 ? -Math.abs(Math.sin(progress * 28)) * 1.6 : 0;
      trail.setAttribute('points', [...points.slice(0, segment + 1), [x, y]].map(p => p.join(',')).join(' '));
      person.setAttribute('transform', `translate(${dx} ${dy + bob})`);
      cone.setAttribute('transform', `translate(${dx} ${dy + bob})`);
      steps.forEach((step, index) => step.classList.toggle('is-passed', index <= segment));
      const seeing = order[Math.min(3, Math.floor(progress * 4))];
      rays.forEach((ray, index) => {
        ray.setAttribute('x2', head[0] + dx);
        ray.setAttribute('y2', head[1] + dy + bob);
        ray.classList.toggle('is-seeing', index === seeing);
      });
      cams.forEach((cam, index) => cam.classList.toggle('is-seeing', index === seeing));
      if (progress < 1) frame = requestAnimationFrame(draw);
      else done();
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      art.classList.remove('is-tracking');
      trail.setAttribute('points', original);
      [person, cone].forEach(el => el.removeAttribute('transform'));
      rays.forEach(ray => { ray.setAttribute('x2', head[0]); ray.setAttribute('y2', head[1]); });
      [...rays, ...cams].forEach(el => el.classList.remove('is-seeing'));
      steps.forEach(step => step.classList.remove('is-passed'));
    };
  }

  function stop(art) {
    stops.get(art)?.();
    stops.delete(art);
  }
  function play(art) {
    if (!fullMotion() || stops.has(art)) return;
    if (art.dataset.art === 'trends') {
      stops.set(art, track(art, () => stop(art)));
      return;
    }
    art.classList.add('is-playing');
    const timer = setTimeout(() => stop(art), duration[art.dataset.art]);
    stops.set(art, () => { clearTimeout(timer); art.classList.remove('is-playing'); });
  }

  const arts = [...document.querySelectorAll('[data-art]')];
  const touch = window.matchMedia('(hover: none)');
  arts.forEach(art => {
    const card = art.closest('.project-card, .featured-mini');
    card?.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') play(art); });
    card?.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) play(art); });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting || !touch.matches) return;
      observer.unobserve(entry.target);
      play(entry.target);
    }), {threshold: .7});
    arts.forEach(art => observer.observe(art));
  }
  new MutationObserver(() => { if (!fullMotion()) arts.forEach(stop); })
    .observe(root, {attributes: true, attributeFilter: ['data-motion']});
})();

/* Small life on the homepage: a dog that follows curiosity, pencil shavings that
   drift down and settle, lines you can draw on the paper and a paper plane for mail.
   Everything here is decoration, so the page is complete without it. */
(() => {
  'use strict';
  const root = document.documentElement;
  const word = document.querySelector('.hero-word');
  if (!word) return;
  const moving = () => root.dataset.motion === 'full';
  const NS = 'http://www.w3.org/2000/svg';
  const random = (min, max) => min + Math.random() * (max - min);
  const layer = document.createElement('div');
  layer.className = 'paper-life';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const pointer = {x: -999, y: -999, vx: 0, vy: 0, at: 0};

  /* Ledges are the top edges things can rest on, in page coordinates. */
  const ledge = (element, seat, limit, edge) => ({element, seat, limit, edge, crumbs: []});
  const mail = document.querySelector('.email-row a');
  const ledges = [
    // Only the end of the word is free, because the line above covers the rest.
    ledge(word, .68, 4, box => ({x: box.left + box.width * .55, y: box.top + box.height * .22, width: box.width * .42})),
    ...[...document.querySelectorAll('.project-art')].map(art => ledge(art, .8, 12, box => ({x: box.left, y: box.top + 5, width: box.width}))),
    ledge(mail, .6, 3, box => ({x: box.left + box.width * .5, y: box.top + box.height * .2, width: box.width * .5})),
    ledge(document.querySelector('.site-footer'), null, 28, box => ({x: 0, y: box.bottom - 3, width: root.clientWidth}))
  ];
  function measure() {
    ledges.forEach(item => {
      const {x, y, width} = item.edge(item.element.getBoundingClientRect());
      Object.assign(item, {x: x + scrollX, y: y + scrollY, width});
      item.crumbs.forEach(crumb => placeCrumb(item, crumb));
    });
    placeDog();
  }

  /* The dog */
  const dog = document.createElement('div');
  dog.className = 'dog';
  dog.innerHTML = `<svg viewBox="0 0 72 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
<path class="dog-tail dog-fur" d="M48 57c6-1 11-6 11-14 0-2 3-2 3.500.500 1 9-5 17-14 18"/>
<path class="dog-fur" d="M22 61c-3-12 0-22 6-27h14c7 5 10 15 8 27-9 1-19 1-28 0Z"/>
<path d="M31 60.500c1-4 0-7-1-10M41 60.500c-1-4 0-7 1-10M27.500 61v-2M44.500 61v-2"/>
<path class="doodle-accent" d="M26.500 38.500c5 3 12 3 17 0M35 41v1.500"/><circle class="doodle-accent" cx="35" cy="44.500" r="2"/>
<g class="dog-head"><path class="dog-fur" d="M22 21c0-9 6-13 13-13s13 4 13 13c0 4 1 6 0 9-2 6-7 8-13 8s-11-2-13-8c-1-3 0-5 0-9Z"/>
<path class="dog-patch" d="M37.500 19c0-5 3-7.500 6.500-7 3 2 4 5 4 9 0 3-2 5-5 5s-5.500-3-5.500-7Z"/>
<path class="dog-ear" d="M25 11c-5-2-10 1-12 7-1.500 5-1 10 2 11 4 1 7-4 8-10"/>
<path class="dog-ear dog-ear--right" d="M45 11c5-2 10 1 12 7 1.500 5 1 10-2 11-4 1-7-4-8-10"/>
<g class="dog-eyes"><circle cx="29.500" cy="20.500" r="2"/><circle cx="41" cy="20.500" r="2"/></g>
<path class="dog-lids" d="M26.500 20.500c1.500 2 4.500 2 6 0M38 20.500c1.500 2 4.500 2 6 0"/>
<path class="dog-tongue" d="M33.500 32.500c-.3 5 4 5 3.700 0"/>
<path class="dog-nose" d="M32 25.500c2-1 4.500-1 6.500 0 0 2-1.700 3.300-3.300 3.300S32 27.500 32 25.500Z"/><path d="M35.300 29v2.500c-1 2-4.500 2-5.800 0M35.300 31.500c1 2 4.500 2 5.800 0"/></g></svg>`;
  layer.append(dog);
  const dogArt = dog.firstElementChild;
  let perch = ledges[0], hopping = false, sleepTimer, scrollTimer, hoverTimer;
  const seatOf = item => ({x: item.x + item.width * item.seat - dog.offsetWidth / 2, y: item.y - dog.offsetHeight + 3});
  const inView = item => item.y > scrollY + 30 && item.y < scrollY + innerHeight - 10;
  function placeDog() {
    const seat = seatOf(perch);
    dog.style.left = `${seat.x}px`;
    dog.style.top = `${seat.y}px`;
  }
  function visit(item) {
    if (item === perch || hopping) return;
    const from = seatOf(perch), to = seatOf(item), near = inView(perch);
    perch = item;
    placeDog();
    wake();
    if (!moving()) return;
    hopping = true;
    let motion;
    if (near) {
      // A hop: up in an arc, a little stretch in the air and a squash on landing.
      const dx = from.x - to.x, dy = from.y - to.y, height = 50 + Math.abs(dx) * .12;
      const peak = Math.min(dy, 0) - height;
      const frames = Array.from({length: 13}, (_, i) => {
        const t = i / 12, base = dy * (1 - t), arc = 4 * t * (1 - t);
        return {transform: `translate(${dx * (1 - t)}px, ${base + arc * (peak - dy / 2)}px) rotate(${Math.sign(dx) * -9 * Math.sin(t * Math.PI * 2)}deg)`};
      });
      motion = dog.animate(frames, {duration: 520 + Math.min(300, Math.abs(dx) * .4), easing: 'ease-in-out'});
    } else {
      // Too far to jump, so it climbs up from behind the frame.
      dog.classList.add('is-peeking');
      motion = dogArt.animate([{transform: 'translateY(100%)'}, {transform: 'translateY(58%)', offset: .35}, {transform: 'translateY(58%)', offset: .6}, {transform: 'none'}], {duration: 1100, easing: 'ease-out'});
    }
    motion.finished.catch(() => {}).then(() => {
      hopping = false;
      dog.classList.remove('is-peeking');
      if (!moving()) return;
      if (near) {
        dogArt.animate([{transform: 'scale(1.1, .84)'}, {transform: 'scale(.97, 1.04)'}, {transform: 'none'}], {duration: 260, easing: 'ease-out'});
        [...item.crumbs].forEach(crumb => lift(item, crumb, random(-1.2, 1.2), random(-2.4, -1.2)));
      }
    });
  }
  function wake() {
    clearTimeout(sleepTimer);
    dog.classList.remove('is-asleep');
    sleepTimer = setTimeout(() => {
      dog.classList.remove('is-happy');
      dog.classList.add('is-asleep');
    }, 14000);
  }
  function lookAt(x, y) {
    const box = dog.getBoundingClientRect();
    const dx = x - box.left - box.width / 2, dy = y - box.top - box.height * .37, far = Math.hypot(dx, dy) || 1;
    const pull = Math.min(1, far / 60);
    dog.classList.toggle('is-happy', far < 150);
    dog.style.setProperty('--dog-x', `${(dx / far * 1.8 * pull).toFixed(2)}px`);
    dog.style.setProperty('--dog-y', `${(dy / far * 1.4 * pull).toFixed(2)}px`);
  }
  document.querySelectorAll('.project').forEach((card, index) => {
    const go = () => { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => visit(ledges[index + 1]), 160); };
    card.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') go(); });
    card.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) go(); });
  });
  addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      if (inView(perch)) return;
      const middle = scrollY + innerHeight * .4;
      const next = ledges.filter(item => item.seat && inView(item)).sort((a, b) => Math.abs(a.y - middle) - Math.abs(b.y - middle))[0];
      if (next) visit(next);
    }, 220);
  }, {passive: true});
  dog.addEventListener('click', () => {
    wake();
    const woof = document.createElement('span');
    woof.className = 'dog-woof';
    woof.textContent = 'woof!';
    dog.append(woof);
    setTimeout(() => woof.remove(), 1300);
    if (moving()) dogArt.animate([{transform: 'none'}, {transform: 'translateY(-9px) scale(.97, 1.04)', easing: 'ease-in'}, {transform: 'scale(1.05, .93)'}, {transform: 'none'}], {duration: 330, iterations: 2});
  });

  /* Pencil shavings */
  const canvas = document.createElement('canvas');
  canvas.className = 'shavings';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ink = canvas.getContext('2d');
  const shapes = ['M-5 1C-3-4 3-4 5 0C2-1-2 0-3 3', 'M-4-2C0-4 4-1 3 3', 'M-2 0L2 1', 'M-1 1L1-1', 'M-4 2C-4-3 1-5 4-2C5 1 1 3-1 1'];
  const outlines = shapes.map(shape => new Path2D(shape));
  let air = [], colors = ['', ''], frame = 0, last = 0;
  const newShaving = (y = -12) => ({x: random(0, innerWidth), y, vx: 0, vy: 0, fall: random(.35, .8), sway: random(0, 6.3), turn: random(0, 6.3), spin: random(-.014, .014), size: random(.8, 1.35), shape: Math.floor(random(0, shapes.length)), red: Math.random() < .16});
  function resizeCanvas() {
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    ink.lineWidth = 1.2;
    ink.lineCap = 'round';
  }
  function readColors() {
    const style = getComputedStyle(root);
    colors = [style.getPropertyValue('--muted'), style.getPropertyValue('--tint')];
  }
  function placeCrumb(item, crumb) {
    crumb.node.style.left = `${item.x + crumb.part * item.width}px`;
    crumb.node.style.top = `${item.y}px`;
  }
  function settle(item, bit) {
    const node = document.createElementNS(NS, 'svg');
    node.setAttribute('viewBox', '-6 -6 12 12');
    node.setAttribute('class', bit.red ? 'crumb crumb--red' : 'crumb');
    node.innerHTML = `<path d="${shapes[bit.shape]}" transform="rotate(${bit.turn * 57.3}) scale(${bit.size})"/>`;
    const crumb = {node, bit, part: (bit.x + scrollX - item.x) / item.width};
    placeCrumb(item, crumb);
    layer.append(node);
    item.crumbs.push(crumb);
    if (item.crumbs.length > item.limit) {
      const old = item.crumbs.shift().node;
      old.classList.add('is-leaving');
      setTimeout(() => old.remove(), 700);
    }
  }
  // A settled shaving takes off again when the cursor or the dog stirs it.
  function lift(item, crumb, vx, vy) {
    item.crumbs.splice(item.crumbs.indexOf(crumb), 1);
    crumb.node.remove();
    air.push({...crumb.bit, x: item.x + crumb.part * item.width - scrollX, y: item.y - scrollY - 4, vx, vy, spare: true});
  }
  function drift(now) {
    frame = requestAnimationFrame(drift);
    const step = Math.min(3, (now - last) / 16.7 || 1);
    last = now;
    ink.clearRect(0, 0, innerWidth, innerHeight);
    pointer.vx *= .86 ** step;
    pointer.vy *= .86 ** step;
    const gust = Math.hypot(pointer.vx, pointer.vy);
    if (gust > 1.5) ledges.forEach(item => {
      if (Math.abs(item.y - scrollY - pointer.y) > 26) return;
      [...item.crumbs].forEach(crumb => {
        if (Math.abs(item.x + crumb.part * item.width - scrollX - pointer.x) < 26) lift(item, crumb, pointer.vx * .16, -random(1, 2.2));
      });
    });
    air = air.filter(bit => {
      const dx = bit.x - pointer.x, dy = bit.y - pointer.y, far = Math.hypot(dx, dy);
      if (gust > .5 && far < 110) {
        const push = (1 - far / 110) * .09 * step;
        bit.vx += pointer.vx * push + dx / (far || 1) * push * 2;
        bit.vy += pointer.vy * push + dy / (far || 1) * push * 2;
      }
      bit.vx *= .95 ** step;
      bit.vy *= .95 ** step;
      bit.sway += .017 * step;
      const before = bit.y;
      bit.x += (bit.vx + Math.sin(bit.sway) * .45) * step;
      bit.y += (bit.vy + bit.fall) * step;
      bit.turn += (bit.spin + bit.vx * .02) * step;
      const rest = bit.y > before && ledges.find(item => {
        const y = item.y - scrollY, x = bit.x + scrollX - item.x;
        return before <= y - 2 && bit.y > y - 2 && x > 4 && x < item.width - 4;
      });
      if (rest) settle(rest, bit);
      if (rest || bit.y > innerHeight + 12 || bit.x < -60 || bit.x > innerWidth + 60) {
        if (bit.spare) return false;
        Object.assign(bit, newShaving());
      }
      ink.save();
      ink.translate(bit.x, bit.y);
      ink.rotate(bit.turn);
      ink.scale(bit.size, bit.size);
      ink.strokeStyle = colors[bit.red ? 1 : 0];
      ink.globalAlpha = .7;
      ink.stroke(outlines[bit.shape]);
      ink.restore();
      return true;
    });
  }
  function setMotion() {
    cancelAnimationFrame(frame);
    ink.clearRect(0, 0, innerWidth, innerHeight);
    air = [];
    if (!moving()) {
      ledges.forEach(item => item.crumbs.splice(0).forEach(crumb => crumb.node.remove()));
      return;
    }
    air = Array.from({length: innerWidth < 720 ? 9 : 20}, () => newShaving(random(-innerHeight * .3, innerHeight)));
    last = performance.now();
    frame = requestAnimationFrame(drift);
  }

  /* Draw on the paper: drag anywhere that isn't text, a picture or a control. */
  let line = null, points = [];
  const blank = target => target === root || target.matches('body, main, main > section, .hero > div, .projects, .hobbies, .site-header, .site-footer');
  document.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || event.button || !blank(event.target) || event.clientX >= root.clientWidth) return;
    event.preventDefault(); // Keeps the drag from selecting text.
    getSelection().removeAllRanges();
    points = [[event.pageX, event.pageY]];
    line = document.createElementNS(NS, 'svg');
    line.setAttribute('class', 'scribble');
    line.innerHTML = '<path/><path/>';
    layer.append(line);
  });
  document.addEventListener('mousedown', event => { if (line) event.preventDefault(); });
  function extend(event) {
    const [x, y] = points[points.length - 1];
    if (Math.hypot(event.pageX - x, event.pageY - y) < 4) return;
    points.push([event.pageX, event.pageY]);
    let d = `M${points[0]}`;
    for (let i = 1; i < points.length - 1; i++) d += `Q${points[i]} ${(points[i][0] + points[i + 1][0]) / 2} ${(points[i][1] + points[i + 1][1]) / 2}`;
    d += `L${points[points.length - 1]}`;
    line.childNodes.forEach(path => path.setAttribute('d', d));
  }
  function release() {
    const drawn = line;
    line = null;
    if (!drawn) return;
    setTimeout(() => {
      drawn.classList.add('is-leaving');
      setTimeout(() => drawn.remove(), 1300);
    }, 6000);
  }
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const now = performance.now(), gap = Math.max(8, now - pointer.at) / 16.7;
    if (now - pointer.at < 120) {
      pointer.vx = Math.max(-30, Math.min(30, (event.clientX - pointer.x) / gap));
      pointer.vy = Math.max(-30, Math.min(30, (event.clientY - pointer.y) / gap));
    }
    Object.assign(pointer, {x: event.clientX, y: event.clientY, at: now});
    if (line) extend(event);
    wake();
    if (moving()) lookAt(event.clientX, event.clientY);
  }, {passive: true});

  /* Writing to Maulik sends a paper plane. */
  function sendPlane(event) {
    if (!moving()) return;
    const start = event.currentTarget.getBoundingClientRect();
    const x = start.left + start.width / 2, y = start.top + start.height / 2, w = innerWidth, sky = document.createElementNS(NS, 'svg');
    sky.setAttribute('class', 'sky');
    sky.setAttribute('aria-hidden', 'true');
    sky.innerHTML = `<path class="sky-route" d="M${x} ${y}C${x + w * .12} ${y + 20} ${x + w * .2} ${y - 60} ${x + w * .17} ${y - 130}S${x + w * .02} ${y - 170} ${x + w * .07} ${y - 80}S${x + w * .4} ${y - 150} ${w + 60} ${Math.max(-60, y - 420)}"/><polyline/><path class="sky-plane" d="M16 0-14-11-7 0-14 11ZM16 0H-7"/>`;
    document.body.append(sky);
    const [route, trail, plane] = sky.children, length = route.getTotalLength(), passed = [];
    let begun;
    (function fly(now) {
      begun ??= now;
      const t = Math.min(1, Math.max(0, now - begun) / 2300), at = length * t ** 1.25;
      const here = route.getPointAtLength(at), ahead = route.getPointAtLength(at + 2), back = route.getPointAtLength(Math.max(0, at - 2));
      passed.push(`${here.x.toFixed(1)},${here.y.toFixed(1)}`);
      trail.setAttribute('points', passed.join(' '));
      plane.setAttribute('transform', `translate(${here.x} ${here.y}) rotate(${Math.atan2(ahead.y - back.y, ahead.x - back.x) * 57.3})`);
      if (here.x < innerWidth) lookAt(here.x, here.y);
      if (t < 1 && moving()) return requestAnimationFrame(fly);
      sky.classList.add('is-leaving');
      setTimeout(() => sky.remove(), 900);
    })(performance.now());
  }
  document.querySelectorAll('.copy-button, a[href^="mailto:"]').forEach(link => link.addEventListener('click', sendPlane));

  let width = innerWidth;
  addEventListener('resize', () => {
    resizeCanvas();
    // Phone toolbars change only the height, which shouldn't restart the shavings.
    if (innerWidth !== width) { width = innerWidth; setMotion(); }
  });
  new ResizeObserver(measure).observe(document.body);
  document.fonts?.ready.then(measure);
  new MutationObserver(records => {
    readColors();
    if (records.some(record => record.attributeName === 'data-motion')) setMotion();
  }).observe(root, {attributes: true, attributeFilter: ['data-theme', 'data-motion']});
  resizeCanvas();
  readColors();
  measure();
  setMotion();
  wake();
})();

/* Small life on the homepage: a dog that follows curiosity, tiny leaves that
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
    ledge(document.querySelector('.site-footer'), null, 28, box => ({x: 0, y: box.bottom - 8, width: root.clientWidth}))
  ];
  function measure() {
    ledges.forEach(item => {
      const {x, y, width} = item.edge(item.element.getBoundingClientRect());
      Object.assign(item, {x: x + scrollX, y: y + scrollY, width});
      item.crumbs.forEach(crumb => placeCrumb(item, crumb));
    });
    if (!trip) placeDog();
  }

  /* The dog */
  const dog = document.createElement('div');
  dog.className = 'dog';
  dog.innerHTML = `<svg class="dog-sitting" viewBox="0 0 72 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
<path class="dog-tail dog-fur" d="M48 57c6-1 11-6 11-14 0-2 3-2 3.5.5 1 9-5 17-14 18"/>
<path class="dog-fur" d="M22 61c-3-12 0-22 6-27h14c7 5 10 15 8 27-9 1-19 1-28 0Z"/>
<path d="M31 60.5c1-4 0-7-1-10M41 60.5c-1-4 0-7 1-10M27.5 61v-2M44.5 61v-2"/>
<path class="doodle-accent" d="M26.5 38.5c5 3 12 3 17 0M35 41v1.5"/><circle class="doodle-accent" cx="35" cy="44.5" r="2"/>
<g class="dog-head"><path class="dog-fur" d="M22 21c0-9 6-13 13-13s13 4 13 13c0 4 1 6 0 9-2 6-7 8-13 8s-11-2-13-8c-1-3 0-5 0-9Z"/>
<path class="dog-patch" d="M37.5 19c0-5 3-7.5 6.5-7 3 2 4 5 4 9 0 3-2 5-5 5s-5.5-3-5.5-7Z"/>
<path class="dog-ear" d="M25 11c-5-2-10 1-12 7-1.5 5-1 10 2 11 4 1 7-4 8-10"/>
<path class="dog-ear dog-ear--right" d="M45 11c5-2 10 1 12 7 1.5 5 1 10-2 11-4 1-7-4-8-10"/>
<g class="dog-eyes"><circle cx="29.5" cy="20.5" r="2"/><circle cx="41" cy="20.5" r="2"/></g>
<path class="dog-lids" d="M26.5 20.5c1.5 2 4.5 2 6 0M38 20.5c1.5 2 4.5 2 6 0"/>
<path class="dog-tongue" d="M33.5 32.5c-.3 5 4 5 3.7 0"/>
<path class="dog-nose" d="M32 25.5c2-1 4.5-1 6.5 0 0 2-1.7 3.3-3.3 3.3S32 27.5 32 25.5Z"/><path d="M35.3 29v2.5c-1 2-4.5 2-5.8 0M35.3 31.5c1 2 4.5 2 5.8 0"/></g></svg>
<svg class="dog-running" viewBox="0 0 72 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">
<path class="limb"/><path class="limb-fur"/><path class="limb"/><path class="limb-fur"/>
<g class="dog-trunk"><g class="run-tail"><path class="limb" d="M21 39C14 38 9 33 9 25"/><path class="limb-fur" d="M21 39C14 38 9 33 9 25"/></g></g>
<path class="limb"/><path class="limb-fur"/><path class="limb"/><path class="limb-fur"/>
<g class="dog-trunk"><path class="dog-fur" d="M17 40c0-7 7-10 15-9C40 32 46 28 53 31c6 4 5 14-1 18-6 3.5-13 1.5-18-1-3 2-6 3-9 2.5-5-.5-8-5-8-10.5Z"/>
<g class="run-head"><path class="dog-fur" d="M45 23c0-8 6-12 13-10.5 4 1 6 4 7 7.5 4 .5 7 2 7 5.5 0 4-5 6-11 6.5-9 1-16-1.5-16-9Z"/>
<path class="dog-patch" d="M56 20c0-4 2-6 5-5.5 2 1.5 3 4 3 6 0 2-1.5 3-3.5 3S56 22.5 56 20Z"/>
<path class="doodle-accent" d="M45.5 31.5c3 4 9 5 13 1"/><circle class="dog-eye" cx="60" cy="19.5" r="1.9"/>
<path class="dog-nose" d="M69 20.5c2-.5 4 .5 4 2.5-1 1.5-4 1-4-2.5Z"/><path d="M70 28c-2 1.5-5 1.5-7 0"/>
<path class="run-ear" d="M52 13c-6 0-9 6-8.5 13 1 5 6 4 8-1 1.5-4 4-8 .5-12Z"/></g></g></svg>`;
  layer.append(dog);
  const dogArt = dog.firstElementChild, runner = dog.lastElementChild;
  const trunks = runner.querySelectorAll('.dog-trunk'), runTail = runner.querySelector('.run-tail');
  const runHead = runner.querySelector('.run-head'), runEar = runner.querySelector('.run-ear');
  // Each limb is an outline with a paler line on top. Far limbs come first.
  const limbs = [...runner.children].filter(node => node.matches('path')).reduce((pairs, path, i) => (i % 2 ? pairs[pairs.length - 1].push(path) : pairs.push([path]), pairs), []);
  let perch = ledges[0], spot = perch.seat, trip = null, wanted = null, sleepTimer, scrollTimer, hoverTimer;
  const inView = item => item.y > scrollY + 30 && item.y < scrollY + innerHeight - 10;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mix = (a, b, t) => a + (b - a) * t;
  // Moves the dog so that its paws are at a point on the page.
  function placeDog(x = perch.x + perch.width * spot, y = perch.y) {
    dog.style.left = `${x - dog.offsetWidth / 2}px`;
    dog.style.top = `${y - dog.offsetHeight + 3}px`;
  }

  /* The running pose: every paw has a target and the joints bend to reach it. */
  const hips = [[45, 43], [23, 44], [50, 43], [27, 44]]; // Far front, far hind, near front, near hind.
  function pose({paws, pitch = 0, dip = 0, tail = 0, ear = 0, nod = 0}, facing) {
    const angle = pitch * Math.PI / 180, bone = 8.6;
    limbs.forEach((limb, i) => {
      // The hips turn and dip with the body around its middle.
      const hx = hips[i][0] - 36, hy = hips[i][1] - 42;
      const x = 36 + hx * Math.cos(angle) - hy * Math.sin(angle), y = 42 + dip + hx * Math.sin(angle) + hy * Math.cos(angle);
      let dx = hips[i][0] + paws[i][0] - x, dy = 58.2 + paws[i][1] - y;
      const reach = Math.hypot(dx, dy) || 1, length = Math.min(reach, bone * 1.98);
      dx *= length / reach; dy *= length / reach;
      const bend = Math.sqrt(bone * bone - length * length / 4);
      const d = `M${x} ${y}L${x + dx / 2 - dy / length * bend} ${y + dy / 2 + dx / length * bend}L${x + dx} ${y + dy}l2 0`;
      limb.forEach(path => path.setAttribute('d', d));
    });
    trunks.forEach(trunk => trunk.setAttribute('transform', `translate(0 ${dip}) rotate(${pitch} 36 42)`));
    runTail.setAttribute('transform', `rotate(${tail} 21 39)`);
    runHead.setAttribute('transform', `rotate(${nod - pitch * .5} 51 31)`);
    runEar.setAttribute('transform', `rotate(${ear} 51 15)`);
    runner.style.transform = facing < 0 ? 'scaleX(-1)' : '';
  }
  // A gallop: the hind paws push together, then the front paws reach.
  function gallop(distance, effort) {
    const phase = distance / (dog.offsetWidth * 1.35) * Math.PI * 2;
    const paws = [.45, 0, .57, .1].map(offset => {
      const at = phase + offset * Math.PI * 2;
      return [Math.cos(at) * 10 * effort, Math.min(0, Math.sin(at)) * 6.5 * effort];
    });
    return {paws, pitch: Math.sin(phase + .6) * 6 * effort, dip: Math.cos(phase * 2) * 1.2 * effort, tail: Math.sin(phase) * 12, ear: 8 + Math.sin(phase + 1.5) * 16 * effort, nod: Math.sin(phase + 2) * 4 * effort};
  }
  // In the air: push off, stretch out, then bring the front paws down and the hind paws under.
  const leap = [
    {at: 0, front: [7, -9], hind: [-9, 1]},
    {at: .3, front: [13, -7], hind: [-13, -5]},
    {at: .65, front: [13, -3], hind: [-9, -9]},
    {at: 1, front: [7, 1], hind: [3, -7]}
  ];
  function airborne(t, slope) {
    const next = Math.max(1, leap.findIndex(key => key.at >= t)), a = leap[next - 1], b = leap[next];
    const u = (t - a.at) / (b.at - a.at), ease = u * u * (3 - 2 * u);
    const [front, hind] = ['front', 'hind'].map(leg => [0, 1].map(i => mix(a[leg][i], b[leg][i], ease)));
    return {paws: [[front[0] - 2.5, front[1] + 1], [hind[0] - 2, hind[1] + 1], front, hind], pitch: slope, tail: -slope * .8, ear: 12 + slope * -.9, nod: 0};
  }

  /* A trip is run up, leap, land and run on, in page pixels. */
  function plan(item) {
    const size = dog.offsetWidth, gravity = size * 38, speed = size * 6.2;
    const range = ledge => { const pad = Math.min(size * .35, ledge.width / 4); return [ledge.x + pad, ledge.x + ledge.width - pad]; };
    const [low, high] = range(item), goal = item.x + item.width * item.seat;
    let start = perch.x + perch.width * spot, from = [start, perch.y], land, stop = goal;
    if (inView(perch)) {
      const [left, right] = range(perch);
      from[0] = clamp(clamp(goal, low, high), left, right);
      if (Math.abs(from[0] - goal) < size * 2 && Math.abs(from[0] - start) < size) from[0] = start;
      land = clamp(from[0], low, high);
      // Straight up or down looks odd, so it always leaps a little forwards.
      if (Math.abs(land - from[0]) < size * .8) {
        const side = goal - from[0] > size ? 1 : goal - from[0] < -size ? -1 : from[0] > (low + high) / 2 ? -1 : 1;
        land = clamp(from[0] + side * size * 1.1, low, high);
        if (Math.abs(land - goal) < size * 2) stop = land;
      }
    } else {
      // It was out of sight, so it leaps in from the edge the visitor came from.
      const above = perch.y < item.y, side = goal > innerWidth / 2 ? -1 : 1;
      land = stop = clamp(goal, low, high);
      from = [land - side * size * 2.4, above ? scrollY - 10 : scrollY + innerHeight + size];
      start = from[0];
    }
    const across = land - from[0], drop = item.y - from[1];
    let rise = size * .45 + Math.max(0, -drop), time;
    // Long leaps go higher, because it can't cover the distance any faster.
    do {
      time = Math.sqrt(2 * rise / gravity) + Math.sqrt(2 * (rise + drop) / gravity);
      rise += size * .1;
    } while (time < Math.abs(across) / (speed * 1.35));
    rise -= size * .1;
    return {item, start, from, land, stop, time, gravity, speed, lift: Math.sqrt(2 * gravity * rise), stage: 'ready', age: 0, facing: Math.sign(from[0] - start) || Math.sign(across) || 1};
  }
  function visit(item) {
    if (trip) { wanted = item; return; }
    if (item === perch) return;
    wake();
    if (!moving()) { perch = item; spot = item.seat; placeDog(); return; }
    trip = plan(item);
    dog.classList.add('is-running');
    pose({paws: [[0, 0], [0, 0], [0, 0], [0, 0]]}, trip.facing);
    if (trip.start === trip.from[0] && !inView(perch)) trip.stage = 'leap';
    trip.previous = performance.now();
    requestAnimationFrame(travel);
  }
  function arrive() {
    trip = null;
    dog.classList.remove('is-running');
    placeDog();
    const next = wanted;
    wanted = null;
    if (next && next !== perch && inView(next)) visit(next);
    else if (moving()) dogArt.animate([{transform: 'scale(1.06, .9)'}, {transform: 'scale(.98, 1.03)'}, {transform: 'none'}], {duration: 300, easing: 'ease-out'});
  }
  function travel(now) {
    if (!trip) return;
    if (!moving()) {
      perch = trip.item;
      spot = (trip.stop - perch.x) / perch.width;
      wanted = null;
      return arrive();
    }
    const go = trip, step = clamp((now - go.previous) / 1000, 0, .04);
    go.previous = now;
    go.age += step;
    const enter = stage => { go.stage = stage; go.age = 0; };
    const stand = [[0, 0], [0, 0], [0, 0], [0, 0]];
    let x, y, shape;
    if (go.stage === 'ready') {
      // It crouches before it moves.
      const t = Math.min(1, go.age / .2);
      x = go.start; y = perch.y;
      shape = {paws: stand, dip: Math.sin(t * Math.PI * .5) * 5, pitch: -3 * t, tail: Math.sin(go.age * 40) * 10, nod: -4 * t};
      if (t === 1) enter(Math.abs(go.from[0] - go.start) > 8 ? 'run' : 'leap');
    } else if (go.stage === 'run') {
      const length = go.from[0] - go.start, time = 1.5 * Math.abs(length) / go.speed, t = Math.min(1, go.age / time);
      x = go.start + length * t ** 1.5; y = perch.y;
      shape = gallop(Math.abs(x - go.start), Math.min(1, .5 + t));
      shape.dip += Math.max(0, t - .8) * 20; // Gathers itself for the leap.
      if (t === 1) enter('leap');
    } else if (go.stage === 'leap') {
      const t = Math.min(1, go.age / go.time), at = t * go.time, across = go.land - go.from[0];
      go.facing = Math.sign(across) || go.facing;
      x = go.from[0] + across * t;
      y = go.from[1] - go.lift * at + go.gravity * at * at / 2;
      const steep = Math.atan2(-go.lift + go.gravity * at, Math.max(go.speed * .9, Math.abs(across) / go.time)) * 57.3;
      shape = airborne(t, clamp(steep * .55, -30, 28));
      if (t === 1) {
        perch = go.item;
        x = go.land; y = perch.y;
        go.slope = shape.pitch;
        stir(perch, x, dog.offsetWidth * .9, 1);
        enter('land');
      }
    } else {
      // The front paws take the weight, the body sinks and it runs on or settles.
      const length = go.stop - go.land, time = Math.max(.3, 1.7 * Math.abs(length) / go.speed), t = Math.min(1, go.age / time);
      if (Math.abs(length) > 8) go.facing = Math.sign(length);
      x = go.land + length * (1 - (1 - t) ** 1.7); y = perch.y;
      const soak = Math.min(1, go.age / .3), sink = Math.sin(soak * Math.PI) * 5.5 * (1 - soak * .4);
      shape = Math.abs(length) > 8 ? gallop(Math.abs(x - go.land), Math.min(1, (1 - t) * 2.5)) : {paws: stand, tail: Math.sin(go.age * 40) * 12, ear: -14 * (1 - soak)};
      shape.dip = (shape.dip || 0) + sink;
      shape.pitch = (shape.pitch || 0) + go.slope * (1 - soak) ** 2;
      if (t === 1) {
        spot = (go.stop - perch.x) / perch.width;
        return arrive();
      }
    }
    if (go.stage === 'run' || go.stage === 'land') stir(perch, x, dog.offsetWidth * .2, .5);
    placeDog(x, y);
    pose(shape, go.facing);
    requestAnimationFrame(travel);
  }
  // Paws send nearby leaves up again.
  function stir(item, x, reach, force) {
    [...item.crumbs].forEach(crumb => {
      const away = item.x + crumb.part * item.width - x;
      if (Math.abs(away) < reach) lift(item, crumb, Math.sign(away) * random(.4, 1.6) * force, random(-2.6, -1.3) * force);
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
    if (trip) return;
    wake();
    const woof = document.createElement('span');
    woof.className = 'dog-woof';
    woof.textContent = 'woof!';
    dog.append(woof);
    setTimeout(() => woof.remove(), 1300);
    if (moving()) dogArt.animate([{transform: 'none'}, {transform: 'translateY(-9px) scale(.97, 1.04)', easing: 'ease-in'}, {transform: 'scale(1.05, .93)'}, {transform: 'none'}], {duration: 330, iterations: 2});
  });

  /* Leaves */
  const canvas = document.createElement('canvas');
  canvas.className = 'leaves';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ink = canvas.getContext('2d');
  // Birch, willow, maple, oak and ginkgo: an outline and its veins, stem down.
  const kinds = [
    ['M0-7C4-4 5 0 0 5C-5 0-4-4 0-7Z', 'M0-5V8M0-1L2.5-2.5M0-1L-2.5-2.5M0 2L2.3.5M0 2L-2.3.5'],
    ['M0-8C2.4-4 2.2 2 0 6C-2.2 2-2.4-4 0-8Z', 'M0-6V8'],
    ['M0-8L1.6-4.5L4-6L3.7-2.5L7-2.5L4.8.3L5.5 2.5L1 2.2L0 3L-1 2.2L-5.5 2.5L-4.8.3L-7-2.5L-3.7-2.5L-4-6L-1.6-4.5Z', 'M0-5V8M0 1L4-1.5M0 1L-4-1.5'],
    ['M0-8C2-8 2.5-6 2-5C4.5-5 4.5-2.5 3-2C5.5-1.5 5 1.5 3 1.5C3.5 3.5 1.5 5 0 5C-1.5 5-3.5 3.5-3 1.5C-5 1.5-5.5-1.5-3-2C-4.5-2.5-4.5-5-2-5C-2.5-6-2-8 0-8Z', 'M0-5.5V8'],
    ['M0 3C-2 0-5-1-7-3C-5-6-2-7-.5-6L0-4L.5-6C2-7 5-6 7-3C5-1 2 0 0 3Z', 'M0 3C0 5 1 7 1.5 8M0 1L-3-3M0 1L3-3']
  ];
  const outlines = kinds.map(([edge, veins]) => [new Path2D(edge), new Path2D(veins)]);
  const tones = ['--muted', '--tint', '--moss'];
  let air = [], colors = [], frame = 0, last = 0;
  const newLeaf = (y = -14) => ({x: random(0, innerWidth), y, vx: 0, vy: 0, fall: random(.35, .75), sway: random(0, 6.3), pace: random(.016, .028), lean: random(-.6, .6), turn: 0, roll: random(0, 6.3), size: random(.75, 1.15), kind: Math.floor(random(0, kinds.length)), tone: Math.floor(random(0, tones.length))});
  function resizeCanvas() {
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    ink.lineWidth = 1.1;
    ink.lineCap = ink.lineJoin = 'round';
  }
  function readColors() {
    const style = getComputedStyle(root);
    colors = tones.map(tone => style.getPropertyValue(tone));
  }
  function placeCrumb(item, crumb) {
    crumb.node.style.left = `${item.x + crumb.part * item.width}px`;
    crumb.node.style.top = `${item.y}px`;
  }
  // Leaves tumble, which shows as the shape getting narrower and wider.
  const flat = bit => { const wide = Math.cos(bit.roll); return Math.sign(wide || 1) * Math.max(.5, Math.abs(wide)); };
  const tilt = bit => `rotate(${bit.turn.toFixed(2)}rad) scale(${(bit.size * flat(bit)).toFixed(2)}, ${bit.size.toFixed(2)})`;
  function settle(item, falling) {
    const bit = {...falling}; // The falling one starts again from the top.
    const node = document.createElementNS(NS, 'svg');
    node.setAttribute('viewBox', '-8 -8 16 16');
    node.setAttribute('class', 'crumb');
    node.style.color = `var(${tones[bit.tone]})`;
    node.innerHTML = `<g style="transform:${tilt(bit)}"><path class="crumb-leaf" d="${kinds[bit.kind][0]}"/><path d="${kinds[bit.kind][1]}"/></g>`;
    // It lands as it fell, then tips over onto its side.
    bit.turn = (Math.sin(bit.turn) < 0 ? -1 : 1) * random(1.2, 1.9);
    bit.roll = random(-.7, .7);
    requestAnimationFrame(() => requestAnimationFrame(() => { node.firstChild.style.transform = tilt(bit); }));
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
  // A settled leaf takes off again when the cursor or the dog stirs it.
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
      bit.sway += bit.pace * step;
      const before = bit.y;
      const swing = Math.sin(bit.sway);
      bit.x += (bit.vx + swing * .8) * step;
      // It sinks fastest between swings, as a real leaf does.
      bit.y += (bit.vy + bit.fall * (.6 + .8 * Math.cos(bit.sway) ** 2)) * step;
      bit.turn = bit.lean + swing * .9 + bit.vx * .15;
      bit.roll += (.012 + Math.abs(bit.vx) * .02) * step;
      const rest = bit.y > before && ledges.find(item => {
        const y = item.y - scrollY, x = bit.x + scrollX - item.x;
        return before <= y - 2 && bit.y > y - 2 && x > 4 && x < item.width - 4;
      });
      if (rest) settle(rest, bit);
      if (rest || bit.y > innerHeight + 12 || bit.x < -60 || bit.x > innerWidth + 60) {
        if (bit.spare) return false;
        Object.assign(bit, newLeaf());
      }
      ink.save();
      ink.translate(bit.x, bit.y);
      ink.rotate(bit.turn);
      ink.scale(bit.size * flat(bit), bit.size);
      ink.strokeStyle = ink.fillStyle = colors[bit.tone];
      ink.globalAlpha = .22;
      ink.fill(outlines[bit.kind][0]);
      ink.globalAlpha = .75;
      outlines[bit.kind].forEach(path => ink.stroke(path));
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
    air = Array.from({length: innerWidth < 720 ? 8 : 18}, () => newLeaf(random(-innerHeight * .3, innerHeight)));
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
    // Phone toolbars change only the height, which shouldn't restart the leaves.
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

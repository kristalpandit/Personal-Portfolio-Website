(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const art = PixelArt;
  const board = $('.board');
  const map = $('#map');
  const reader = $('.reader');
  const pager = $('#pager');
  const hero = { x: 120, y: 82, dir: 'down', step: 0 };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = $$('.reader section');
  const aliases = { clubs: 'leadership', community: 'leadership', achievements: 'about', home: 'map' };
  const movement = {
    left: [-1, 0],
    right: [1, 0],
    up: [0, -1],
    down: [0, 1],
  };
  const keys = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    a: 'left',
    d: 'right',
    w: 'up',
    s: 'down',
  };
  let current,
    page = 0,
    dish = 0,
    nearby,
    toastTimer,
    audio;
  let sound = false;
  function say(text) {
    clearTimeout(toastTimer);
    $('#notification').textContent = text;
    toastTimer = setTimeout(() => ($('#notification').textContent = ''), 2400);
  }

  // Short square-wave UI effects, only after an explicit click on Sound.
  function beep(hz = 420, end = 520) {
    if (!sound || !audio) return;
    const wave = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime;
    wave.type = 'square';
    wave.frequency.setValueAtTime(hz, now);
    wave.frequency.setValueAtTime(end, now + 0.045);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    wave.connect(gain).connect(audio.destination);
    wave.start();
    wave.stop(now + 0.15);
  }
  $('#sound').hidden = !window.AudioContext;
  $('#sound').onclick = () => {
    audio ??= new AudioContext();
    audio.resume();
    sound = !sound;
    $('#sound').setAttribute('aria-pressed', String(sound));
    $('#sound').title = sound ? 'Turn off sound' : 'Turn on sound';
    beep(550, 880);
    say(sound ? 'Sound on' : 'Sound off');
  };

  function paint() {
    art.landscape($('#landscape'));
    art.portrait($('#portrait'));
    art.village($('#village'));
    art.walker($('#walker'), hero.dir, hero.step);
  }
  const palettes = Object.keys(art.themes);
  let theme = 0;
  $('#palette').hidden = false;
  $('#palette').onclick = () => {
    theme = (theme + 1) % palettes.length;
    art.theme(palettes[theme]);
    $('meta[name=theme-color]').content = art.themes[palettes[theme]][4];
    paint();
    say(palettes[theme] + ' palette');
    beep();
  };
  setInterval(() => {
    if (document.hidden || reducedMotion.matches) return;
    art.portrait($('#portrait'), true);
    setTimeout(() => art.portrait($('#portrait')), 170);
  }, 4300);

  // Keep all destinations accessible as normal links, independently of walking.
  function position(el, x, y) {
    el.style.left = (x / 240) * 100 + '%';
    el.style.top = (y / 160) * 100 + '%';
  }
  for (const place of art.town) {
    const link = document.createElement('a');
    link.href = '#' + place.id;
    link.className = 'destination';
    link.setAttribute('aria-label', place.name + ' — ' + $('#' + place.id).dataset.title);
    const label = document.createElement('span');
    label.textContent = place.name;
    link.append(label);
    position(link, place.x, place.y);
    board.append(link);
    place.link = link;
  }
  const starIcon =
    '<svg aria-hidden="true" viewBox="0 0 13 13"><path d="M5 0h3v2h1v2h4v3h-1v1h-2v2h1v3H8v-1H5v1H2v-3h1V8H1V7H0V4h4V2h1z"/><path fill="var(--c5)" d="M6 2h1v2h1v1h3v1h-1v1H9v3h1v1H8v-1H5v1H4V7H3V6H2V5h3V4h1z"/></svg>';
  const stars = [
    [38, 76],
    [82, 109],
    [202, 76],
    [158, 110],
    [120, 144],
  ].map(([x, y], i) => {
    const el = document.createElement('span');
    el.className = 'star';
    el.innerHTML = starIcon;
    el.style.animationDelay = -i * 0.29 + 's';
    position(el, x, y - 3);
    board.append(el);
    return { x, y, el };
  });
  function count() {
    const n = stars.filter((s) => s.el.hidden).length;
    $('#counter').innerHTML = starIcon + n + ' / ' + stars.length;
    return n;
  }

  // The paths form a connected grid around the buildings and over the river.
  function canWalk(x, y) {
    if (x < 11 || x > 229 || y < 58 || y > 151) return false;
    if (y < 66) return art.town.some((p) => p.y === 55 && Math.abs(p.x - x) < 11);
    if (y <= 87 || y >= 139) return true;
    return x <= 20 || (x >= 73 && x <= 88) || (x >= 152 && x <= 166) || x >= 220;
  }
  function updatePlayer() {
    position($('#walker'), hero.x, hero.y);
    art.walker($('#walker'), hero.dir, hero.step);
    const next = art.town.find(
      (place) => Math.abs(place.x - hero.x) < 14 && Math.abs(place.y - hero.y) < 14,
    );
    if (nearby !== next) {
      nearby?.link.classList.remove('near');
      nearby = next;
      const guide = $('#guide');
      if (nearby) {
        nearby.link.classList.add('near');
        const enter = document.createElement('a');
        enter.href = '#' + nearby.id;
        enter.textContent = 'Enter ' + nearby.name + ' ▶';
        guide.replaceChildren(enter);
      } else guide.textContent = 'Tap a building or use the arrows to walk.';
    }
    for (const star of stars) {
      if (star.el.hidden || Math.hypot(star.x - hero.x, star.y - hero.y) > 9) continue;
      star.el.hidden = true;
      beep(880, 1240);
      if (count() === stars.length) {
        $('.reward').hidden = false;
        $('.bubble').textContent = 'Five stars! Stop by the shop for your reward.';
        say('All five stars! Meet me at the shop for momo.');
      }
    }
  }
  let direction,
    timer,
    tick = 0;
  function stop() {
    if (!direction) return;
    clearInterval(timer);
    $('.pad .pressed')?.classList.remove('pressed');
    direction = null;
    hero.step = 0;
    updatePlayer();
  }
  function walk(dir) {
    if (current !== 'map' || dir === direction) return;
    stop();
    direction = dir;
    hero.dir = dir;
    const [dx, dy] = movement[dir];
    $('[data-dir="' + dir + '"]').classList.add('pressed');
    function advance() {
      for (let i = 0; i < 3; i++) {
        if (!canWalk(hero.x + dx, hero.y + dy)) break;
        hero.x += dx;
        hero.y += dy;
      }
      hero.step = Math.floor((tick++ % 6) / 3) + 1;
      updatePlayer();
    }
    advance();
    timer = setInterval(advance, 40);
  }
  for (const button of $$('.pad button')) {
    button.onpointerdown = (e) => {
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      walk(button.dataset.dir);
    };
    button.onlostpointercapture = stop;
    button.onclick = (e) => {
      if (e.detail === 0 && !e.pointerType) {
        walk(button.dataset.dir);
        stop();
      }
    };
  }
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', stop);

  function pages() {
    return current === 'map' ? [] : [...$('#' + current).children];
  }
  function turn(delta) {
    const list = pages();
    if (!list.length) return;
    page = (page + delta + list.length) % list.length;
    list.forEach((entry, i) => (entry.hidden = i !== page));
    pager.hidden = list.length < 2;
    pager.querySelector('span').textContent = page + 1 + ' / ' + list.length;
    reader.scrollTop = 0;
    if (delta) beep();
  }
  // Keep the map in the grid while reading. Its proportions size the window.
  function route() {
    stop();
    const hash = location.hash.slice(1);
    const id = aliases[hash] || hash;
    current = sections.some((s) => s.id === id) ? id : 'map';
    const onMap = current === 'map';
    page = hash === 'achievements' ? 1 : 0;
    map.inert = !onMap;
    reader.hidden = onMap;
    pager.hidden = onMap;
    $('#title').textContent = onMap ? 'Bharatpur' : $('#' + current).dataset.title;
    $('#counter').hidden = !onMap;
    $('#back').hidden = onMap;
    for (const a of $$('nav a')) {
      if (a.hash === '#' + current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    sections.forEach((section) => (section.hidden = section.id !== current));
    if (!onMap) {
      turn(0);
      if (hash === 'community') {
        $('#community').open = true;
        reader.scrollTop = $('#community').offsetTop - $('#' + current).offsetTop;
      }
    }
  }
  // Scroll newly expanded notes into view within the reader.
  reader.addEventListener(
    'toggle',
    (e) => {
      if (!e.target.open || reader.hidden) return;
      const bounds = reader.getBoundingClientRect();
      const box = e.target.getBoundingClientRect();
      if (box.bottom > bounds.bottom) reader.scrollTop += box.top - bounds.top - 10;
    },
    true,
  );
  window.addEventListener('hashchange', () => {
    route();
    beep();
    if (current !== 'map') reader.focus({ preventScroll: true });
    else document.activeElement.blur();
    window.scrollTo(0, 0);
  });
  pager.firstElementChild.onclick = () => turn(-1);
  pager.lastElementChild.onclick = () => turn(1);

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (current === 'hobbies' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      showDish(e.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (e.key === 'Escape') {
      location.hash = 'map';
      return;
    }
    if (current === 'map') {
      if (keys[e.key]) {
        e.preventDefault();
        walk(keys[e.key]);
      }
      if (e.key === 'Enter' && nearby && !e.target.closest('a,button')) location.hash = nearby.id;
    } else if (pages().length > 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      turn(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  document.addEventListener('keyup', (e) => {
    if (keys[e.key] === direction) stop();
  });

  const dishes = $$('#dishes li'),
    foodPager = $('.food .paging');
  function showDish(delta) {
    dish = (dish + delta + dishes.length) % dishes.length;
    dishes.forEach((li, i) => (li.hidden = i !== dish));
    foodPager.querySelector('span').textContent = dish + 1 + ' / ' + dishes.length;
    if (delta) beep();
  }
  foodPager.hidden = false;
  foodPager.firstElementChild.onclick = () => showDish(-1);
  foodPager.lastElementChild.onclick = () => showDish(1);
  $('#copy').hidden = false;
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('.email').textContent);
      say('Email copied!');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('.email'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      say('Email selected. Use Copy to save it.');
    }
  };

  document.body.classList.add('playing');
  $('.screen-title').hidden = false;
  map.hidden = false;
  paint();
  count();
  updatePlayer();
  showDish(0);
  route();
  window.addEventListener('resize', () => art.landscape($('#landscape')));
})();

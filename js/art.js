// All artwork uses the same small palette and integer pixel grid.
const PixelArt = (() => {
  const themes = {
    Grove: ['#10282c', '#396053', '#759f63', '#b3d587', '#dceeb4', '#f5fbd9'],
    Glacier: ['#17203a', '#385582', '#668bb4', '#97c5d3', '#cde7ed', '#f0faff'],
    Peach: ['#341e33', '#78404b', '#c16a53', '#edaf72', '#ffe1a4', '#fff5d0'],
    Lilac: ['#201934', '#514377', '#8f79b2', '#c2abd6', '#e7d7ed', '#fff0f5'],
  };
  let colors = themes.Grove;
  function theme(name) {
    colors = themes[name];
    colors.forEach((color, i) => document.documentElement.style.setProperty('--c' + i, color));
  }

  function randomSequence(seed) {
    return () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  function pixels(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    function rect(x, y, w, h, c) {
      ctx.fillStyle = colors[c];
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }
    function line(x, y, x2, y2, c) {
      const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1);
      for (let i = 0; i <= n; i++) rect(x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n, 1, 1, c);
    }
    function oval(x, y, rx, ry, c) {
      for (let i = -ry; i <= ry; i++) {
        const w = Math.round(rx * Math.sqrt(1 - (i / ry) ** 2));
        rect(x - w, y + i, w * 2 + 1, 1, c);
      }
    }
    function sprite(rows, x, y, flip = false) {
      rows.forEach((row, dy) =>
        [...row].forEach((c, dx) => {
          if (c !== '.') rect(x + (flip ? row.length - 1 - dx : dx), y + dy, 1, 1, Number(c));
        }),
      );
    }
    return { ctx, rect, oval, line, sprite };
  }

  // Distant Himalayan ridges, a riverside town and strings of flags.
  function landscape(canvas) {
    const w = (canvas.width = Math.max(224, Math.round(innerWidth / 3.5)));
    const h = (canvas.height = Math.max(145, Math.round(innerHeight / 3.5)));
    const { ctx, rect, line, oval, sprite } = pixels(canvas);
    const rand = randomSequence(98);
    const int = (n) => Math.floor(rand() * n);
    rect(0, 0, w, h, 4);
    function cloud(x, y, width) {
      for (let i = 0; i < width; i += 4) {
        const height = Math.round((3 + int(5)) * Math.sin((i / width) * Math.PI));
        rect(x + i, y - height, 6, height, 5);
      }
      rect(x - 4, y - 2, width + 12, 2, 5);
      rect(x - 10, y + 1, 11, 1, 5);
      rect(x + width - 8, y + 2, 19, 1, 5);
    }
    ctx.globalAlpha = 0.64;
    for (let i = 0; i < w + 40; i += 45 + int(32)) cloud(i - 20, 7 + int(h * 0.31), 15 + int(28));
    ctx.globalAlpha = 1;
    const sunX = Math.floor(w * 0.83),
      sunY = Math.floor(h * 0.195);
    oval(sunX, sunY, 16, 16, 5);
    for (let i = 0; i < 4; i++) rect(sunX - 21, sunY + 4 + i * 4, 42, i > 1 ? 2 : 1, 4);
    for (const [x, y] of [
      [0.094, 0.28],
      [0.13, 0.255],
      [0.89, 0.33],
      [0.92, 0.3],
    ]) {
      sprite(['11...11', '..1.1..', '...1...'], Math.round(w * x), Math.round(h * y));
    }

    // Pixel ridges with a consistent light source and broken snow lines.
    function range(peaks, face, shade, snow) {
      for (let i = 1; i < peaks.length; i++) {
        const [x1, y1] = peaks[i - 1],
          [x2, y2] = peaks[i];
        let edge = 0;
        for (let x = x1; x < x2; x++) {
          const q = (x - x1) / (x2 - x1);
          edge = Math.max(-2, Math.min(2, edge + int(3) - 1));
          const y = Math.round((y1 + (y2 - y1) * q) * h) + edge;
          rect(x, y, 1, h - y, y1 > y2 ? face : shade);
          if (snow) {
            const peak = y1 > y2 ? x2 : x1;
            const depth = Math.round(
              h * 0.15 - Math.abs(x - peak) * 0.82 + Math.sin(x * 0.55) * 3 + int(3),
            );
            if (depth > 0) {
              const lit = y1 > y2 || Math.abs(x - peak) < depth * 0.16;
              rect(x, y, 1, depth, lit ? 5 : 4);
              if (int(3) === 0) line(x, y + depth - 2, x - 3, y + depth + 4, lit ? 5 : 4);
            }
          }
        }
      }
    }
    const points = (pairs) => pairs.map(([x, y]) => [Math.round(x * w), y]);
    range(
      points([
        [0, 0.46],
        [0.055, 0.35],
        [0.1, 0.45],
        [0.157, 0.285],
        [0.23, 0.49],
        [0.32, 0.37],
        [0.55, 0.6],
        [0.72, 0.42],
        [0.79, 0.51],
        [0.88, 0.35],
        [0.92, 0.46],
        [0.969, 0.39],
        [1, 0.44],
      ]),
      3,
      2,
      true,
    );
    ctx.globalAlpha = 0.42;
    rect(0, h * 0.27, w, h * 0.48, 4);
    ctx.globalAlpha = 0.87;
    range(
      points([
        [0, 0.47],
        [0.1, 0.59],
        [0.2, 0.52],
        [0.4, 0.68],
        [0.63, 0.71],
        [0.86, 0.55],
        [0.92, 0.62],
        [1, 0.54],
      ]),
      3,
      3,
      false,
    );
    ctx.globalAlpha = 1;
    const horizon = Math.floor(h * 0.89);
    function pine(x, y, s, c) {
      rect(x, y - s, 2, s, c);
      for (let i = 0; i < s; i++) {
        const b = Math.round(i * 0.25 * (0.7 + 0.3 * ((i % 5) / 4)));
        rect(x - b, y - s + i, 2 * b + 2, 1, c);
      }
    }
    for (let x = 0; x < w; x++) {
      const y = Math.round(h * (0.81 - 0.19 * Math.pow((2 * x) / w - 1, 2)) + Math.sin(x / 13) * 3);
      rect(x, y, 1, h - y, 2);
      if (x % 2 === 0) pine(x, y + 1, 3 + int(7), 2);
    }
    rect(0, horizon, w, h - horizon, 3);
    for (let i = 0; i < w * 0.55; i++)
      rect(int(w), horizon + int(h - horizon), 2 + int(16), 1, int(2) ? 2 : 4);
    function house(x, y, b) {
      rect(x, y - 8, b, 9, 1);
      rect(x + 1, y - 7, b - 2, 7, 3);
      for (let j = 2; j < b - 2; j += 4) rect(x + j, y - 6, 2, 4, 1);
      for (let j = 0; j < 6; j++) rect(x - 2 + j, y - 9 - j, b + 4 - 2 * j, 1, 1);
      rect(x - 2, y - 8, b + 4, 1, 0);
    }
    for (let i = 0; i < w; i += 10 + int(18)) {
      pine(i, horizon - 1, 9 + int(20), 1);
      if (int(2)) house(i - 6, horizon - 1, 15 + int(9));
      rect(i - 2, horizon - 1, 32, 1, 1);
    }
    function temple(x, y) {
      rect(x - 19, y - 1, 39, 2, 0);
      for (let k = 0; k < 3; k++) {
        const width = 16 - k * 3;
        rect(x - width + 4, y - 10, width * 2 - 7, 10, 0);
        for (let j = -width + 6; j < width - 4; j += 4) rect(x + j, y - 8, 2, 7, 3);
        for (let j = 0; j <= width; j++) {
          const top = y - 10 - Math.round(7 * (1 - j / width) ** 2) - (j > width - 3 ? j - width + 3 : 0);
          for (const side of [-1, 1]) {
            rect(x + side * j, top, 1, y - 8 - top, 0);
            if (j % 3 === 1) rect(x + side * j, top + 1, 1, 2, 1);
          }
        }
        y -= 15;
      }
      rect(x - 1, y - 5, 3, 4, 0);
      rect(x, y - 11, 1, 9, 0);
      rect(x - 2, y - 7, 5, 1, 0);
    }
    const tx = Math.round(w * 0.09);
    temple(tx, horizon + 2);
    for (let i = 0; i < w; i++) {
      const side = (Math.abs(i - w / 2) * 2) / w;
      const y = Math.floor(h - 2 - side ** 3 * h * 0.095 + Math.sin(i * 0.21));
      rect(i, y, 1, h - y + 1, 0);
      if (i % 5 === 0 && side > 0.72 && Math.abs(i - tx) > 17)
        pine(i, y, 5 + Math.round((side - 0.72) * h * 0.85 * rand()), 0);
    }
    const post = Math.round(w * 0.932);
    rect(post, horizon - 37, 2, 49, 0);
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 8; j++) rect(post + 2, horizon - 37 + i * 8 + j, 2 + j, 1, 0);
    for (let i = 0; i < 45; i++) {
      const y = Math.round(horizon - 25 + Math.sin((i / 44) * Math.PI) * 5 + i / 4);
      rect(post - i, y, 1, 1, 0);
      if (i % 5 < 3) rect(post - i, y + 1, 1, 4, i % 10 < 3 ? 1 : 3);
    }
  }

  function portrait(canvas, blink = false) {
    const { rect, sprite, line, oval } = pixels(canvas);
    rect(0, 0, 48, 48, 3);
    for (let i = 0; i < 48; i += 2) for (let j = i % 4 ? 0 : 1; j < 48; j += 2) rect(i, j, 1, 1, 4);
    rect(0, 1, 48, 1, 4);
    // White shirt, dark jacket and tie.
    for (let i = 0; i < 14; i++) {
      const w = Math.min(19, 7 + i * 2);
      rect(24 - w, 34 + i, w * 2, 1, 0);
      rect(26 - w, 36 + i, w * 2 - 4, 1, 1);
      if (i < 12) rect(17 + i * 0.5, 36 + i, 14 - i, 1, 5);
    }
    sprite(
      [
        '1000..............0001',
        '10000............00001',
        '100000..........000001',
        '1100000..0000..0000011',
        '11100000.0220.00000111',
        '111100000.00.000001111',
        '1111100000220000011111',
        '1111000000220000001111',
        '1110001000220001000111',
        '1111011002222001101111',
        '1111101002222001011111',
        '1111110002222000111111',
      ],
      13,
      36,
    );
    // Face and hair are individually drawn at native resolution.
    sprite(
      [
        '.........00000000........',
        '......00000000000000.....',
        '....00000000000000000....',
        '...00000111000000110000..',
        '..000011000000111000000..',
        '..0000000000000000000000.',
        '.00000000000000000000000.',
        '.000000000000000000000000',
        '0000000000030000000000000',
        '0000000000333000003000000',
        '0000003303333330033300000',
        '0000033333344443333330000',
        '0000333444444444444333000',
        '.000334444444444444433000',
        '.000334444444444444443000',
        '.000330000044444000003000',
        '..0030044444444444440030.',
        '0000334444444444444443000',
        '0330334000444444400043030',
        '0300334500444444400543000',
        '0330334500443444400543030',
        '.00033444443344444444300.',
        '...03344444334444444430..',
        '...03334444444444444330..',
        '...03334441001104444330..',
        '....033441111111144330...',
        '....033344455554444330...',
        '.....0333444444444330....',
        '......03334444444330.....',
        '.......003333333300......',
        '.........00000000........',
      ],
      12,
      5,
    );
    if (blink) {
      for (const x of [19, 29]) {
        rect(x, 23, 3, 3, 4);
        rect(x, 25, 3, 1, 0);
      }
    }
    sprite(['..5..', '..5..', '55555', '..5..', '..5..'], 4, 11);
    sprite(['.5.', '555', '.5.'], 40, 29);
  }

  // Town coordinates also define the door triggers and the clickable signs.
  const town = [
    { id: 'about', name: 'Home', x: 40, y: 55 },
    { id: 'leadership', name: 'School', x: 120, y: 55 },
    { id: 'research', name: 'Lab', x: 200, y: 55 },
    { id: 'hobbies', name: 'Shop', x: 44, y: 136 },
    { id: 'contact', name: 'Post', x: 196, y: 136 },
  ];

  function village(canvas) {
    const { rect, line, oval, sprite } = pixels(canvas);
    const rand = randomSequence(358);
    const int = (n) => Math.floor(rand() * n);
    rect(0, 0, 240, 160, 3);
    for (let i = 0; i < 530; i++) {
      const x = int(240),
        y = int(160);
      if (i % 5) {
        rect(x, y, 1 + int(3), 1, 2);
        rect(x + 2, y - 2, 1, 1, 2);
      } else sprite(['.4.', '454', '.1.'], x, y);
    }
    function road(x, y, w, h) {
      rect(x, y, w, h, 4);
      for (let i = 0; i < (w * h) / 50; i++)
        rect(x + int(w), y + int(h), int(3) + 1, 1, int(4) === 1 ? 5 : 3);
      for (let i = 0; i < w; i += 3 + int(6)) {
        rect(x + i, y - 1, 2, 1, 4);
        rect(x + i, y + h - 1, 3, 1, 3);
      }
    }
    road(7, 69, 226, 13);
    for (const { x, y } of town) road(x - 7, y, 14, y === 55 ? 16 : 13);
    for (const x of [8, 76, 151, 217]) road(x, 78, 14, 70);
    road(9, 140, 221, 10);
    function tree(x, y) {
      oval(x, y, 7, 2, 2);
      rect(x - 2, y - 6, 5, 7, 0);
      rect(x - 1, y - 4, 2, 4, 2);
      sprite(
        [
          '......000......',
          '....0011100....',
          '...013333310...',
          '..01334333210..',
          '..03343323210..',
          '.0133323332110.',
          '.0323233222220.',
          '013322232221110',
          '032332223211210',
          '012223222112110',
          '.0122211211110.',
          '..00111111100..',
          '....0000000....',
        ],
        x - 7,
        y - 16,
      );
    }
    for (let j = -1; j < 2; j++) for (let i = 0; i < 20; i++) tree(i * 13 + (j % 2) * 5, 8 + j * 9);
    for (const x of [1, 239]) for (let j = 0; j < 17; j++) tree(x - 1 + int(4), 13 + j * 10);
    for (let i = 0; i < 22; i++) tree(i * 12, 169 + int(5));
    for (const x of [75, 163]) {
      tree(x, 32);
      tree(x + 7, 42);
      tree(x - 6, 46);
      tree(x, 56);
    }
    function fence(x, y, n) {
      rect(x, y - 5, n * 6 + 2, 5, 1);
      rect(x, y - 4, n * 6 + 2, 2, 3);
      rect(x, y - 1, n * 6 + 2, 1, 2);
      for (let i = 0; i <= n; i++) {
        rect(x + i * 6, y - 7, 3, 9, 1);
        rect(x + i * 6 + 1, y - 6, 1, 6, 4);
      }
    }
    fence(56, 62, 5);
    fence(150, 62, 5);
    fence(93, 96, 3);
    fence(129, 96, 3);
    // Narayani river and footbridge.
    for (let y = 99; y < 160; y++) {
      const x = 120 + Math.round(Math.sin(y * 0.16) * 5);
      const w = Math.min(19, (y - 97) * 2);
      rect(x - w - 3, y, 2 * w + 6, 1, 1);
      rect(x - w - 2, y, 2 * w + 4, 1, 2);
      rect(x - w, y, 2 * w, 1, 1);
      rect(x - w + int(3), y, 2, 1, 3);
      rect(x + w - int(4), y, 2, 1, 3);
      if (y % 3 === 0) rect(x - w + 3 + int(w), y, 4 + int(6), 1, 2);
      if (y % 7 === 1) rect(x + int(w / 2), y, 5, 1, 4);
    }
    for (const x of [97, 143]) {
      tree(x, 109);
      tree(x - 4, 125);
    }
    rect(92, 135, 55, 18, 0);
    for (let x = 93; x < 146; x += 4) {
      rect(x, 136, 3, 16, 3);
      rect(x + 1, 138, 2, 12, 2);
      rect(x + 2, 138, 1, 8, 3);
    }
    for (const y of [135, 150]) {
      rect(91, y, 57, 3, 1);
      rect(91, y, 57, 1, 4);
      for (let x = 91; x <= 145; x += 9) {
        rect(x, y - 2, 4, 6, 0);
        rect(x + 1, y - 1, 2, 4, 2);
        rect(x + 1, y - 1, 2, 1, 4);
      }
    }
    function pane(x, y) {
      rect(x, y, 7, 9, 0);
      rect(x + 1, y + 1, 5, 6, 2);
      rect(x + 1, y + 1, 2, 2, 5);
      rect(x + 4, y + 1, 2, 2, 5);
      rect(x + 3, y + 1, 1, 7, 1);
      rect(x + 1, y + 3, 5, 1, 1);
      rect(x - 1, y + 8, 9, 1, 1);
    }
    function house({ x, y, id }) {
      const school = id === 'leadership',
        shop = id === 'hobbies',
        lab = id === 'research';
      const w = school ? 25 : shop ? 19 : 16;
      rect(x - w - 1, y - 3, w * 2 + 6, 5, 2);
      rect(x - w, y - 22, 2 * w + 1, 23, 0);
      rect(x - w + 1, y - 21, w * 2 - 1, 20, 5);
      rect(x - w + 1, y - 4, w * 2 - 1, 3, 3);
      rect(x - w + 1, y - 18, w * 2 - 1, 3, 2);
      rect(x - w + 1, y - 16, 2, 15, 3);
      rect(x + w - 3, y - 16, 3, 15, 2);
      for (let i = 0; i < 10; i++) rect(x - w + 2 + int(2 * w - 6), y - 14 + int(11), 2, 1, 3);
      for (const side of [-1, 1]) {
        pane(x + side * (w - 6) - 3, y - 13);
        if (school) pane(x + side * 10 - 3, y - 13);
      }
      rect(x - 5, y - 14, 11, 15, 0);
      rect(x - 4, y - 13, 9, 13, 1);
      rect(x - 3, y - 12, 7, 5, 3);
      rect(x - 2, y - 12, 3, 3, 5);
      rect(x + 2, y - 5, 1, 2, 4);
      rect(x - 6, y + 1, 13, 2, 2);
      rect(x - 5, y + 1, 11, 1, 5);
      if (lab) {
        rect(x + 8, y - 37, 2, 13, 0);
        rect(x + 6, y - 38, 6, 3, 1);
        rect(x - w - 2, y - 31, w * 2 + 5, 14, 0);
        rect(x - w - 1, y - 30, w * 2 + 3, 12, 2);
        for (let i = -w + 1; i < w; i += 6) {
          rect(x + i, y - 28, 5, 8, 1);
          rect(x + i, y - 28, 2, 6, 3);
        }
        rect(x - w - 2, y - 20, w * 2 + 5, 2, 4);
        sprite(
          [
            '0000000000000',
            '0555555555550',
            '0555000005550',
            '0555505055550',
            '0555505055550',
            '0555022205550',
            '0550222320550',
            '0502222222050',
            '0500000000050',
            '0555555555550',
            '0000000000000',
          ],
          x - 6,
          y - 28,
        );
      } else {
        rect(x - w + 4, y - 35, 6, 11, 0);
        rect(x - w + 5, y - 34, 4, 10, 2);
        rect(x - w + 3, y - 36, 8, 3, 0);
        rect(x - w + 4, y - 35, 6, 1, 3);
        for (let j = 0; j < 14; j++) {
          const dx = Math.floor(j * 0.55);
          const width = w - 4 + dx;
          rect(x - width, y - 32 + j, width * 2 + 1, 1, 0);
          if (j > 0) {
            rect(x - width + 1, y - 32 + j, width * 2 - 1, 1, j % 4 ? 2 : 1);
            if (j % 4 === 1) for (let a = -width + 2; a < width; a += 4) rect(x + a, y - 32 + j, 2, 1, 3);
          }
        }
        rect(x - w - 3, y - 19, 2 * w + 7, 3, 0);
        rect(x - w - 2, y - 18, 2 * w + 5, 1, 1);
        if (school || id === 'about') {
          for (let i = 0; i < 12; i++) {
            rect(x - i, y - 34 + i, 2 * i + 1, 2, 0);
            if (i > 2) rect(x - i + 2, y - 33 + i, 2 * i - 3, 2, 4);
          }
          rect(x - 11, y - 21, 23, 1, 0);
          if (school) {
            oval(x, y - 24, 5, 5, 0);
            oval(x, y - 24, 4, 4, 5);
            rect(x, y - 27, 1, 4, 0);
            rect(x, y - 24, 3, 1, 0);
          } else pane(x - 3, y - 29);
        }
        if (shop) {
          for (let k = 0; k < 11; k++) {
            const c = k % 2 ? 5 : 1;
            rect(x - 22 + k * 4, y - 20, 4, 9, 0);
            rect(x - 22 + k * 4, y - 19, 4, 6, c);
            rect(x - 21 + k * 4, y - 13, 2, 1, c);
          }
          for (const side of [-1, 1]) {
            rect(x + side * 12 - 5, y - 6, 11, 7, 0);
            rect(x + side * 12 - 4, y - 5, 9, 4, 2);
            for (let j = -3; j < 5; j += 3) oval(x + side * 12 + j, y - 6, 1, 1, 4);
          }
        }
        if (id === 'contact') {
          sprite(
            [
              '000000000000000',
              '055555555555550',
              '005555555555500',
              '050055555550050',
              '055500555005550',
              '055555000555550',
              '055555555555550',
              '055555555555550',
              '000000000000000',
            ],
            x - 7,
            y - 29,
          );
          rect(x + 19, y - 9, 2, 10, 0);
          rect(x + 16, y - 12, 8, 7, 0);
          rect(x + 17, y - 11, 6, 4, 3);
          rect(x + 18, y - 10, 4, 1, 0);
        }
      }
    }
    town.forEach(house);
    for (const x of [15, 64, 97, 145, 173, 224]) {
      if (x !== 97 && x !== 145) tree(x, 58 + int(5));
      else tree(x, 56);
    }
    tree(29, 100);
    tree(61, 106);
    tree(179, 106);
    tree(210, 100);
    for (const [x, y] of [
      [23, 80],
      [61, 78],
      [89, 71],
      [154, 82],
      [174, 73],
      [215, 70],
      [82, 118],
      [172, 144],
    ]) {
      rect(x, y, 3, 1, 3);
      rect(x + 3, y - 2, 1, 1, 3);
    }
  }

  function walker(canvas, dir, step) {
    const { rect, sprite, oval } = pixels(canvas);
    oval(9, 19, 7, 1, 2);
    const side = dir === 'left' || dir === 'right';
    const back = dir === 'up';
    const head = [
      '....0000000....',
      '..00010000000..',
      '.0011000011000.',
      '.0000000000000.',
      '000000000000000',
      '000003000300000',
      '000333303333000',
      '.0344444444430.',
      '.0340044400430.',
      '.0340044400430.',
      '..03444444430..',
      '...003333300...',
    ];
    if (back)
      head.splice(
        5,
        6,
        '000000000000000',
        '000000000000000',
        '.0000000000000.',
        '.0000000000000.',
        '.0300000000030.',
        '..00000000000..',
      );
    if (side)
      head.splice(
        5,
        6,
        '000000000000330',
        '000000000033440',
        '.0000000344440.',
        '.0000300344000.',
        '.0000330344000.',
        '..000003444430.',
      );
    sprite(head, 2, 0, dir === 'left');
    sprite(
      back
        ? [
            '..000000000..',
            '.00222222200.',
            '0002111112000',
            '0302222222030',
            '0002111112000',
            '..000000000..',
          ]
        : [
            '..000000000..',
            '.00114541100.',
            '0010142410100',
            '0300142410030',
            '0001102011000',
            '..000000000..',
          ],
      3,
      12,
    );
    rect(5, 18, 4, step === 1 ? 1 : 2, 0);
    rect(10, 18, 4, step === 2 ? 1 : 2, 0);
  }
  return { themes, theme, town, landscape, village, portrait, walker };
})();

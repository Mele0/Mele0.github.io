/*
 * London, looking across the Thames. A small stage composed for each viewport,
 * painted on integer coordinates. The clock face reads local London time.
 */
(() => {
  'use strict';
  const canvas = document.getElementById('london');
  const display = canvas.getContext('2d', { alpha: false });
  const tau = Math.PI * 2,
    { round, floor, sin, cos, max, min, abs, sqrt } = Math;
  const ink = '#101322';
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const time = document.getElementById('time');
  let W, H, bank, narrow, small, night, ben, wheel, radius, sun, clockY, clockSize, deck;
  let g, random, bg, city, crossing, foreground, skyLights, water, windows, clouds;
  let active = false,
    paused = false,
    stamp = null,
    elapsed = 0,
    frame = -1,
    request = 0;
  let minute = '';
  function seed(n) {
    let a = n;
    random = (m) => {
      a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
      return floor((a * m) / 4294967296);
    };
  }
  function rect(x, y, w, h, c) {
    if (w < 0.5 || h < 0.5) return;
    g.fillStyle = c;
    g.fillRect(round(x), round(y), round(w), round(h));
  }
  function dot(x, y, c) {
    rect(x, y, 1, 1, c);
  }
  function line(x, y, x1, y1, c, width = 1) {
    const n = max(1, round(abs(x1 - x)), round(abs(y1 - y)));
    for (let i = 0; i <= n; i++) rect(x + ((x1 - x) * i) / n, y + ((y1 - y) * i) / n, width, width, c);
  }
  function ball(x, y, r, c) {
    r = round(r);
    for (let j = -r; j <= r; j++) {
      const n = floor(sqrt((r + 0.32) ** 2 - j * j));
      rect(x - n, y + j, 2 * n + 1, 1, c);
    }
  }
  function roof(x, y, w, h, c) {
    for (let i = 0; i < h; i++) {
      const d = floor((((w - 1) / 2) * i) / h);
      rect(x - d, y - h + i, 1 + d * 2, 1, c);
    }
  }
  function ring(x, y, r, c, aspect = 1) {
    const n = round(tau * r * 1.7);
    for (let i = 0; i < n; i++) dot(x + cos((tau * i) / n) * r * aspect, y + sin((tau * i) / n) * r, c);
  }
  function mix(a, b, t) {
    const channel = (i) => parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t;
    return 'rgb(' + [1, 3, 5].map((i) => round(channel(i))).join(',') + ')';
  }
  function glow(x, y, r, c, opacity) {
    const halo = g.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, c);
    halo.addColorStop(1, c + '00');
    g.globalAlpha = opacity;
    rect(x - r, y - r, 2 * r, 2 * r, halo);
    g.globalAlpha = 1;
  }
  function layer(paint) {
    const s = document.createElement('canvas');
    s.width = W;
    s.height = H;
    g = s.getContext('2d');
    g.imageSmoothingEnabled = false;
    paint();
    g = display;
    return s;
  }

  function sky() {
    seed(318);
    const colours = night
      ? ['#09112c', '#182452', '#293974', '#534e8b', '#9573a3', '#e1a399']
      : ['#203563', '#344d83', '#655e9c', '#c881a0', '#fc9978', '#ffd796'];
    const stops = [0, 0.23, 0.47, 0.65, 0.79, 0.96];
    const yEnd = bank;
    // Alternating pixel bands soften the boundary between neighbouring colours.
    for (let y = 0; y < bank; y += 3) {
      const f = min(0.96, y / yEnd);
      let i = 0;
      while (i < 4 && f > stops[i + 1]) i++;
      const c = mix(colours[i], colours[i + 1], (f - stops[i]) / (stops[i + 1] - stops[i]));
      rect(0, y, W, 3, c);
      if (y) for (let x = 0; x < W; x += 2) dot(x + (y % 2), y - 1, c);
    }
    const [sx, sy] = sun;
    if (night) {
      glow(sx, sy, 44, '#efebfc', 0.17);
      const r = small ? 8 : 11;
      for (let x = -r; x <= r; x++)
        for (let y = -r; y <= r; y++) {
          if (x * x + y * y < (r + 0.35) ** 2 && (x - 4) ** 2 + (y + 4) ** 2 > (r - 0.3) ** 2)
            dot(sx + x, sy + y, '#fff2c8');
        }
    } else {
      const r = small ? 10 : 13;
      glow(sx, sy, small ? 68 : 104, '#ffb556', 0.57);
      glow(sx, sy, 44, '#ffcf74', 0.74);
      glow(sx, sy, 23, '#fff2b0', 0.7);
      ball(sx, sy, r, '#ffe6a1');
      ball(sx, sy, r - 1, '#fff6c8');
      rect(sx - r - 4, sy + r - 4, 2 * r + 8, 1, '#ffce87');
      rect(sx - r - 9, sy + r - 2, r + 12, 1, '#ffbc81');
    }
    skyLights = [];
    for (let i = 0; i < W * (night ? 0.57 : 0.18); i++) {
      const x = random(W),
        y = random(round(bank * (night ? 0.63 : 0.42)));
      if (abs(x - W / 2) < min(116, W * 0.41) && y > bank * 0.12 && y < bank * (small ? 0.53 : 0.44))
        continue;
      skyLights.push({ x, y, phase: random(100), size: random(17) === 0 });
    }
    clouds = [];
    for (let i = 0; i < 16; i++) {
      const y = round(bank * (0.35 + 0.46 * (i / 16))),
        w = random(45) + 16;
      const x = (random(W) + round((i * W) / 4)) % W;
      const lumps = Array.from({ length: 3 + random(4) }, () => [
        random(w),
        2 + random(round(w * 0.45)),
        random(5),
      ]);
      clouds.push({ x, y, w, lumps });
    }
  }
  function atmosphere(t) {
    for (const s of skyLights) {
      const brightness = 0.5 + 0.5 * cos(s.phase + t * 0.85);
      const c = brightness > 0.88 ? '#fffad3' : brightness > 0.58 ? '#ced6ed' : '#768ac1';
      dot(s.x, s.y, c);
      if (s.size && brightness > 0.68) {
        rect(s.x - 1, s.y, 3, 1, '#a5bbe2');
        rect(s.x, s.y - 1, 1, 3, '#a5bbe2');
        dot(s.x, s.y, '#ffedbe');
      }
    }
    const top = night ? '#343566' : '#a478a1',
      middle = night ? '#49407b' : '#d68492';
    const base = night ? '#75538a' : '#ffb686',
      edge = night ? '#8a6592' : '#ffd596';
    clouds.forEach(({ x, y, w, lumps }, i) => {
      const u = round(((x + 80 + t * (0.55 + (i % 3) * 0.27)) % (W + 160)) - 80);
      const d = abs(u + w * 0.5 - W * 0.5);
      const fade = y < bank * (small ? 0.56 : 0.51) ? min(1, max(0, (d - min(W * 0.39, 134)) / 25)) : 1;
      if (!fade) return;
      const colour = i < 6 ? top : middle;
      g.globalAlpha = fade * (i < 5 ? 0.45 : 0.76);
      rect(u, y, w, 1, base);
      rect(u + round(w * 0.2), y + 1, w * 0.92, 1, edge);
      for (const [a, b, h] of lumps) {
        rect(u + a, y - h, b, h, colour);
        rect(u + a - 2, y - 1, b + 3, 1, base);
      }
      g.globalAlpha = 1;
    });
    // A small flock over the water. Wing positions change on whole frames.
    const feather = night ? '#272143' : '#543450';
    for (let i = 0; i < 4; i++) {
      const x = round((t * 4.2 + W * 0.31 + i * 10) % (W + 65)) - 6;
      const y = round(sun[1] - 19 + abs(i - 2) * 4 + sin(0.35 * t + i) * 2);
      const wing = round(1.3 * sin(3.9 * t + i * 2));
      dot(x, y, feather);
      line(x - 1, y - 1, x - 3, y - wing - 1, feather);
      line(x + 1, y - 1, x + 3, y - wing - 1, feather);
    }
  }

  function distantCity() {
    seed(932);
    for (let layer = 0; layer < 3; layer++) {
      const c = night ? ['#554982', '#393366', '#28274b'][layer] : ['#aa6880', '#76577e', '#51446b'][layer];
      for (let x = -4; x < W; ) {
        const w = random(10) + 4,
          h = bank - 18 + layer * 4 - random(10) - round(sin(x * 0.076) * 2);
        rect(x, h, w, bank - h, c);
        if (random(3)) rect(x + 1, h - 2, w / 2, 2, c);
        if (!random(3)) rect(x + 2, h - random(6), 1, 6, c);
        if (layer === 2)
          for (let u = 1; u < w - 1; u += 3)
            for (let v = 2; v < bank - h - 1; v += 3)
              if (random(4) === 1) rect(x + u, h + v, 1, 1, random(4) ? '#b17a89' : '#ffc682');
        x += w;
      }
    }
    const shade = night ? '#29254e' : '#625079',
      side = night ? '#40356a' : '#805e81';
    const glint = night ? '#73679c' : '#d98785';
    // Shard, sloped glass faces and a split spire.
    const shard = round(W * (small ? 0.6 : 0.648)),
      height = small ? 49 : round(H * 0.37);
    for (let k = 0; k < height; k++) {
      const w = floor((k * 9) / height),
        y = bank - height + k;
      if (k > 4) rect(shard - w, y, w + 1, 1, side);
      rect(shard + 1, y, max(1, w * 0.8), 1, shade);
      if (k > 3 && k % 4 === 0) rect(shard - w, y, w, 1, glint);
      if (w > 3 && k % 6 === 1) dot(shard + 3, y, '#fdb67c');
    }
    line(shard - 1, bank - height + 4, shard - 8, bank - 5, glint);
    rect(shard - 1, bank - height + 10, 1, height - 12, shade);
    // St Paul's dome with lantern and cross.
    const dx = round(W * (small ? 0.502 : 0.526)),
      dy = bank - (small ? 27 : 33),
      r = small ? 7 : 9;
    ball(dx, dy, r, shade);
    rect(dx - r, dy, r * 2 + 1, bank - dy, shade);
    for (let x = -r + 2; x < r; x += 3) rect(dx + x, dy + 1, 1, 7, side);
    rect(dx - r - 2, dy - 1, r * 2 + 5, 2, side);
    rect(dx - 2, dy - r - 5, 5, 7, shade);
    roof(dx, dy - r - 4, 6, 3, shade);
    rect(dx, dy - r - 11, 1, 5, shade);
    rect(dx - 1, dy - r - 10, 3, 1, shade);
    rect(dx - 1, dy - r - 4, 1, 2, glint);
    rect(dx - r - 5, dy + 7, r * 2 + 11, 3, shade);
    if (!small) {
      // A suggestion of the City beyond the dome.
      const centre = round(W * 0.59);
      for (let i = 0; i < 35; i++) {
        const w = round(6 * sqrt(1 - ((i - 24) / 25) ** 2));
        rect(centre - w, bank - 44 + i, 2 * w, 1, shade);
        if (i % 3 === 0) rect(centre - w + 1, bank - 44 + i, w, 1, side);
      }
      for (let j = 0; j < 4; j++) {
        const x = centre - 8 - j * 4;
        rect(x, bank - 44 + j * 4, 5, 43 - j * 4, side);
        rect(x, bank - 43 + j * 4, 4, 43 - j * 4, shade);
      }
    }
    for (let i = 0; i < W; i += 9) {
      const y = bank - 12 - random(7);
      rect(i, y, 12, bank - y, '#383357');
      for (let j = 2; j < 9; j += 3) if (random(2)) rect(i + j, y + 3, 1, 2, '#efaa78');
    }
  }

  function parliament() {
    seed(437);
    const shadow = night ? '#151732' : '#27213f',
      mid = night ? '#282449' : '#493457',
      stone = night ? '#655074' : '#976078',
      lit = night ? '#ffc372' : '#ffc478';
    const end = ben + (small ? 13 : 29),
      top = bank - (small ? 21 : 28);
    rect(0, top, end, bank - top, shadow);
    for (let x = 0; x < end; x += 4) {
      rect(x, top - 5, 1, 7, mid);
      rect(x + 1, top - 2, 2, 3, shadow);
      for (let i = 0; i < 3; i++)
        rect(x + 1, top + 3 + i * 6, 2, 4, random(6) === 0 ? lit : random(3) ? mid : stone);
    }
    for (let x = end - 8; x > -8; x -= small ? 20 : 26) {
      const y = top - 9 - random(5);
      rect(x, y, 9, top + 13 - y, shadow);
      rect(x + 7, y, 2, top + 12 - y, mid);
      rect(x - 1, y, 11, 1, stone);
      for (let k = 0; k < 3; k++) {
        const X = x + 4 * k;
        rect(X, y - 4, 1, 5, shadow);
        roof(X, y - 4, 3, 4, shadow);
        rect(X, y - 12, 1, 8, shadow);
      }
      for (let j = 2; j < 7; j += 2) rect(x + j, y + 3, 1, 6, random(2) ? mid : stone);
      rect(x, y + 11, 9, 1, mid);
    }
    if (!small) {
      const v = round(ben * 0.31),
        y = top - 21;
      rect(v - 10, y, 22, top - y + 4, shadow);
      rect(v + 7, y, 5, 26, mid);
      rect(v - 11, y + 2, 24, 2, mid);
      rect(v - 11, y + 18, 24, 2, mid);
      for (let i = -1; i <= 1; i++) {
        const x = v + i * 10;
        rect(x - 1, y - 5, 3, 27, shadow);
        roof(x, y - 5, 5, 7, shadow);
        rect(x, y - 16, 1, 10, shadow);
      }
      for (let j = 0; j < 8; j++) rect(v - 8 + 2 * j, y + 7, 1, 7, random(4) ? stone : lit);
      rect(v, y - 24, 1, 20, shadow);
      rect(v + 1, y - 24, 7, 4, '#a54e68');
      rect(v + 4, y - 23, 6, 3, '#bc5a68');
    }
    rect(0, bank - 8, end + 6, 10, ink);
    for (let i = 0; i < end; i += 7) {
      ball(i, bank - 8 - random(3), 4 + random(3), ink);
      if (i % 3 === 0) rect(i, bank - 6, 1, 2, lit);
    }
  }
  function tower() {
    const x = ben,
      w = small ? 7 : 9;
    const dark = '#211d39',
      side = night ? '#3e2e50' : '#603854',
      gold = night ? '#b87a54' : '#d38a5d',
      sand = '#f8b969',
      shadow = '#392544',
      front = night ? '#704452' : '#96535a',
      slate = night ? '#161c38' : '#302743';
    const base = bank - 5,
      y = bank - (small ? 51 : round(min(78, H * 0.377)));
    clockY = y;
    clockSize = w - 2;
    rect(x - w - 3, y - w - 2, 2 * w + 5, base - y + w + 3, dark);
    rect(x - w, y - w, 2 * w + 1, base - y + w, front);
    rect(x - w - 2, y - w, 3, base - y + w, side);
    rect(x + w - 2, y - w, 3, base - y + w, gold);
    for (let i = -w + 2; i < w; i += 3) {
      rect(x + i, y + w + 1, 2, base - y - w, shadow);
      rect(x + i + 1, y + w + 3, 1, base - y - w - 4, side);
      for (let j = y + w + 6; j < base - 4; j += 8) rect(x + i, j, 1, 3, night ? sand : gold);
    }
    for (const pos of [-w - 2, -w, w - 1, w + 1]) {
      rect(x + pos, y - w, 1, base - y + w, pos > 0 ? sand : gold);
      rect(x + pos, y - w - 6, 1, 6, front);
    }
    for (const level of [y + w + 1, y + w + 5, y + 2 * w + 6, base - 8]) {
      rect(x - w - 3, level, 2 * w + 6, 2, dark);
      rect(x - w - 1, level, 2 * w + 3, 1, gold);
    }
    // Dial and gilded surrounds.
    rect(x - w, y - w, 2 * w + 1, 2 * w + 1, gold);
    rect(x - w + 1, y - w + 1, 2 * w - 1, 2 * w - 1, front);
    for (const sign of [-1, 1]) for (const v of [-1, 1]) dot(x + sign * (w - 2), y + v * (w - 2), sand);
    ball(x, y, w - 1, dark);
    ball(x, y, w - 2, '#ffce71');
    ball(x, y, w - 3, '#fff0aa');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * tau;
      dot(x + cos(a) * (w - 2.2), y + sin(a) * (w - 2.2), shadow);
    }
    const top = y - w - 3;
    rect(x - w - 3, top, 2 * w + 6, 3, dark);
    rect(x - w, top + 1, 2 * w + 2, 1, sand);
    rect(x - w + 1, top - 7, 2 * w - 1, 7, dark);
    for (let j = -w + 2; j <= w - 2; j += 2) rect(x + j, top - 6, 1, 5, j % 3 ? gold : sand);
    rect(x - w - 1, top - 8, 2 * w + 3, 2, shadow);
    rect(x - w, top - 8, 2 * w + 1, 1, gold);
    for (const sign of [-1, 1]) {
      const u = x + sign * w;
      rect(u - 1, top - 10, 3, 11, side);
      rect(u, top - 15, 1, 12, slate);
      dot(u, top - 16, sand);
    }
    for (let k = 0; k < 11; k++) {
      const r = 3 + floor(((w - 3) * k) / 11);
      rect(x - r, top - 19 + k, 2 * r + 1, 1, slate);
      rect(x + r - 2, top - 19 + k, 2, 1, side);
      dot(x + r, top - 19 + k, gold);
    }
    rect(x - 4, top - 20, 9, 2, shadow);
    rect(x - 2, top - 25, 5, 6, dark);
    rect(x - 1, top - 24, 1, 4, sand);
    rect(x + 1, top - 24, 1, 4, sand);
    rect(x - 3, top - 26, 7, 2, gold);
    roof(x, top - 26, 8, 9, slate);
    rect(x, top - 40, 1, 10, dark);
    rect(x - 1, top - 38, 3, 1, gold);
    dot(x, top - 41, sand);
    glow(x, y, 16, '#ffb749', night ? 0.22 : 0.11);
  }
  function hands() {
    const [h, m] = minute.split(':').map(Number);
    for (const [a, r] of [
      [((h + m / 60) * tau) / 12, clockSize * 0.53],
      [(m * tau) / 60, clockSize * 0.84],
    ])
      line(ben, clockY, ben + r * sin(a), clockY - r * cos(a), '#4a2d42');
    dot(ben, clockY, ink);
  }

  function eye(t) {
    const [x, y] = wheel,
      r = radius,
      squeeze = 0.91;
    const frame = night ? '#7486b3' : '#664263',
      lit = night ? '#ffd69b' : '#ffb58b';
    const phase = (t * tau) / 180;
    for (let i = 0; i < 32; i++) {
      const a = (tau * i) / 32 + phase;
      const u = cos(a),
        v = sin(a);
      if (i % 2 === 0) line(x, y, x + u * (r - 1) * squeeze, y + v * (r - 1), night ? '#525487' : '#ad7287');
    }
    ring(x, y, r, frame, squeeze);
    ring(x, y, r - 2, frame, squeeze);
    for (let i = 0; i < 32; i++) {
      const a = (tau * i) / 32 + phase;
      const u = x + cos(a) * (r + 1) * squeeze,
        v = y + sin(a) * (r + 1);
      rect(u - 1, v - 1, 3, 3, '#302543');
      rect(u - 1, v, 2, 1, lit);
      if (night) dot(u + 1, v, lit);
    }
    line(x - 1, y, x - r * 0.41, bank - 6, '#312647', 3);
    line(x, y, x + r * 0.38, bank - 6, '#312647', 3);
    line(x, y, x + r * 0.36, bank - 6, frame);
    line(x - 1, y, x - r * 0.39, bank - 6, frame);
    ball(x, y, 3, '#332448');
    ball(x, y, 2, frame);
    dot(x, y, lit);
  }
  function street() {
    seed(542);
    const start = ben + (small ? 13 : 18);
    deck = bank - (small ? 13 : 16);
    const width = small ? 35 : 50;
    // The shallow green arches of Westminster Bridge.
    for (let x = start; x < W + width; x += width) {
      for (let j = 0; j < width; j++) {
        const f = (2 * j) / width - 1;
        const h = round((bank - deck - 6) * (1 - sqrt(1 - f * f)));
        rect(x + j, deck, 1, h + 6, '#17192e');
        dot(x + j, deck + 4 + h, night ? '#31506a' : '#416170');
        if (!(j % 4)) rect(x + j, deck + 2, 1, h + 1, '#38445e');
      }
      rect(x - 3, deck, 7, bank - deck, '#1c1c34');
      rect(x - 2, deck + 4, 2, bank - deck - 4, '#423550');
      rect(x - 4, bank - 3, 9, 3, '#15162c');
      rect(x - 4, deck + 1, 9, 2, '#645068');
    }
    rect(start, deck, W - start, 3, '#1c1c35');
    rect(start, deck + 2, W - start, 1, '#456373');
    for (let x = start; x < W; x += 3) rect(x, deck - 2, 1, 2, '#37304e');
    rect(start, deck - 2, W - start, 1, '#413252');
    for (let x = start; x < W + 1; x += width) {
      rect(x, deck - 9, 1, 10, '#231d36');
      rect(x - 1, deck - 4, 3, 4, '#29223e');
      rect(x - 2, deck - 8, 5, 1, '#231d36');
      rect(x - 1, deck - 10, 3, 2, '#ffecaf');
      dot(x - 2, deck - 9, '#ffb469');
      dot(x + 2, deck - 9, '#ffb469');
      glow(x, deck - 9, 5, '#ffb566', 0.32);
    }
    rect(0, deck, start, bank - deck, ink);
    for (let x = 0; x < start; x += 4) rect(x, deck + 1, 2, 2, random(3) ? '#64425a' : '#ffc17b');
  }
  function bus(x) {
    const y = deck - 11;
    rect(x, y + 1, 22, 9, '#511e3c');
    rect(x + 1, y, 19, 1, '#622344');
    rect(x + 1, y + 1, 20, 8, '#e23b48');
    rect(x + 1, y + 1, 18, 1, '#ff8564');
    for (let i = 0; i < 5; i++) {
      rect(x + 2 + i * 4, y + 2, 3, 2, '#322445');
      rect(x + 2 + i * 4, y + 2, 2, 1, '#ffd191');
      rect(x + 2 + i * 4, y + 6, 3, 2, '#322445');
      dot(x + 3 + i * 4, y + 6, '#fbad7c');
    }
    rect(x + 3, y + 5, 12, 1, '#ffb889');
    rect(x + 20, y + 8, 2, 1, '#ffef9a');
    for (const i of [4, 17]) {
      ball(x + i, y + 9, 1, ink);
      dot(x + i, y + 9, '#795b71');
    }
  }
  function river() {
    seed(682);
    const depth = H - bank;
    const c = night ? ['#664971', '#303361', '#1c2346', ink] : ['#aa617d', '#634b7c', '#2d2b56', ink];
    for (let i = 0; i < depth; i++) {
      const d = min(2.999, (3 * i) / (depth - 2)),
        b = floor(d);
      rect(0, bank + i, W, 1, mix(c[b], c[b + 1], d - b));
    }
    water = [];
    for (let i = 0; i < W * 1.08; i++) {
      const d = random(depth - 4);
      water.push([random(W), bank + d, 2 + random(7), random(8), random(99)]);
    }
    windows = [];
    for (let i = 0; i < 9; i++) {
      const x = round((W * i) / 8) + random(9);
      for (let k = 0; k < 8; k++)
        windows.push([x + random(8) - 4, bank + random(depth - 8), random(5) + 1, random(9)]);
    }
  }
  function ripples(t) {
    const light = night ? '#715c89' : '#d48286';
    for (const [x, y, w, sign, n] of water) {
      const offset = sin(n + t * 0.8);
      g.globalAlpha = sign < 3 ? 0.5 : 0.26;
      rect(x + offset * 3, y, w + offset * 2, 1, sign < 3 ? ink : light);
    }
    for (const [x, y, w, n] of windows) {
      const a = sin(n + t * 1.2);
      g.globalAlpha = 0.16 + 0.18 * a + 0.08;
      rect(x + a * 4, y, w, 1, '#ffc471');
    }
    // A ribbon of reflected sunlight, broken up by the current.
    for (let j = 0; j < H - bank - 4; j++) {
      const x = sun[0] + sin(j * 3.47 + t * 0.91) * (4 + j * 0.34);
      const w = 2 + sin(j * 7.7 + t * 0.96) * 4 + 9 * (1 - j / (H - bank));
      g.globalAlpha = 0.86 * (1 - j / (H - bank));
      rect(x - w * 0.5, bank + j, w, 1, night ? '#a8bcef' : j % 3 ? '#ffc376' : '#ffeea0');
      if (j % 2) rect(x - w * 1.4, bank + j, 3, 1, night ? '#919ddd' : '#ffa377');
    }
    g.globalAlpha = 1;
  }
  function boat(t) {
    const x = round(W - ((W * 0.37 + t * 3.8) % (W + 50))),
      y = bank + 10 + round(sin(t * 1.7));
    rect(x + 5, y + 5, 25, 1, '#7f618b');
    rect(x + 19, y + 6, 16 + sin(t) * 4, 1, '#94769b');
    for (let j = 0; j < 4; j++) rect(x + j, y + j, 27 - 2 * j, 1, ink);
    rect(x + 3, y, 23, 1, '#de805f');
    rect(x + 5, y - 4, 18, 4, '#e6b083');
    rect(x + 9, y - 7, 7, 3, '#af7781');
    rect(x + 8, y - 7, 9, 1, '#282341');
    rect(x + 11, y - 10, 1, 4, ink);
    dot(x + 11, y - 11, '#ffdfa0');
    for (let j = 0; j < 5; j++) rect(x + 7 + j * 3, y - 3, 2, 2, j === 3 ? '#fff39c' : '#483559');
    rect(x + 10, y - 5, 4, 1, '#fff09f');
    rect(x + 4, y - 4, 19, 1, '#493951');
    for (let k = 0; k < 4; k++) rect(x + 10 + k * 3, y + 5 + k, 4, 1, k % 2 ? '#aa6782' : '#675179');
  }
  function embankment() {
    seed(145);
    // Plane trees, wrought iron, and a river lamp at each edge of the panorama.
    for (const side of [-1, 1]) {
      const root = side < 0 ? 0 : W - 1,
        scale = small ? 0.52 : 1;
      const X = (d) => root - side * round(d * scale);
      for (let d = 0; d < 40; d++) {
        const y = bank - 18 + round(0.52 * d);
        rect(X(d), y, 1, bank + 16 - y, ink);
      }
      for (let i = 0; i < 25; i++) {
        const d = random(39);
        const y = bank - 22 + round(0.46 * d) - random(8);
        ball(X(d), y, random(6) + 3, '#211d37');
        ball(X(d), y + 5, random(6) + 4, ink);
        rect(X(d), y + 6, 4, bank + 8 - y, ink);
      }
      const end = small ? 34 : 66;
      for (let i = 0; i <= end; i++) {
        const y = H - round(21 * (1 - i / end));
        rect(X(i), y, 2, H - y, ink);
      }
      const x = X(small ? 26 : narrow ? 31 : 44),
        y = bank + (small ? 13 : 17),
        h = small ? 31 : 41;
      rect(x - 1, y - h, 3, h + 8, ink);
      rect(x - 2, y - 8, 5, 14, ink);
      rect(x - 3, y - 1, 7, 4, ink);
      rect(x - 2, y - h + 1, 5, 2, ink);
      const top = y - h - 7;
      rect(x - 3, top, 7, 8, ink);
      rect(x - 2, top + 1, 5, 5, '#ffaf62');
      rect(x - 1, top + 1, 3, 4, '#fff1ac');
      rect(x - 4, top - 1, 9, 1, ink);
      roof(x, top, 7, 4, ink);
      rect(x, top - 6, 1, 3, ink);
      glow(x, top + 3, 12, '#ff9b50', 0.37);
      dot(x, top + 3, '#fff7ca');
      for (let i = 0; i < end; i += 7) {
        const yy = H - round(20 * (1 - i / end));
        rect(X(i), yy - 6, 2, 8, ink);
      }
      line(X(0), H - 26, X(end), H - 6, ink, 2);
    }
  }

  function paint(t) {
    g = display;
    g.drawImage(bg, 0, 0);
    atmosphere(t);
    g.drawImage(city, 0, 0);
    hands();
    eye(t);
    ripples(t);
    boat(t);
    bus(round((t * 8 + W * (small ? 0.26 : 0.315) + 25) % (W + 34)) - 25);
    g.drawImage(crossing, 0, 0);
    g.drawImage(foreground, 0, 0);
  }
  function layout() {
    const a = canvas.clientWidth / canvas.clientHeight;
    if (!a || !Number.isFinite(a)) return;
    H = round(max(174, min(248, 192 + (2.2 - a) * 38)));
    W = max(160, round(a * H));
    canvas.width = W;
    canvas.height = H;
    display.imageSmoothingEnabled = false;
    narrow = W < 345;
    small = W < 284;
    night = document.documentElement.dataset.sky === 'night';
    bank = H - (small ? 34 : 32);
    ben = round(W * (small ? 0.18 : narrow ? 0.15 : 0.19));
    radius = round(min(42, W * (small ? 0.137 : 0.097)));
    wheel = [round(W * (small ? 0.799 : 0.805)), bank - radius - 7];
    sun = [round(W * (small ? 0.385 : 0.394)), bank - (night ? (small ? 73 : 57) : small ? 39 : 37)];
    bg = layer(() => {
      sky();
      river();
    });
    city = layer(() => {
      distantCity();
      parliament();
      tower();
    });
    crossing = layer(street);
    foreground = layer(embankment);
    paint(elapsed);
  }
  function tick(now) {
    if (stamp !== null) elapsed += min(0.1, (now - stamp) / 1000);
    stamp = now;
    const f = floor(elapsed * 15);
    if (frame !== f) {
      paint(elapsed);
      frame = f;
    }
    request = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(request);
    stamp = null;
    if (active && !paused && !document.hidden) request = requestAnimationFrame(tick);
  }
  function readClock() {
    const local = clock.format(new Date());
    if (minute !== local) {
      minute = local;
      time.textContent = local;
      time.dateTime = local;
      if (bg && active && !paused && !document.hidden) paint(elapsed);
    }
  }
  readClock();
  layout();
  setInterval(readClock, 15000);
  const sizes = new ResizeObserver(layout);
  sizes.observe(canvas);
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    run();
  }).observe(canvas);
  document.addEventListener('visibilitychange', run);
  window.London = {
    redraw: layout,
    pause(value) {
      paused = value;
      run();
    },
  };
})();

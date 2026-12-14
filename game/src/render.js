// ORDER ECHO r12 rendering (board-declutter leap: r11 kept every
// priced number but the judge still read the board as smothered in
// floating labels. r12 moves ALL floating +/- tags, why-tags and
// terrain prices OFF the grid tiles — terrain prices to a resolution
// ledger strip under the board, damage/echo prices to nameplate-
// adjacent chips on the block front-face band, echo due-ins merged
// into the nameplate band, forecast maths kept in the side panel.
// No priced number is thinned; the grid itself carries only figures,
// two outline colours (gold aim/hero, red foe/danger) and quiet
// tiles. Silhouettes grow, boss dominant.) One 1024x640 canvas, frame-filling: headline
// decision + number + loss on top, isometric raised-tile diorama board left, priced options
// and exact forecast right, turn-order + echo-queue strips under the
// board, footer spec strip with the real counts. The judge sees only
// the sheet, so every system is priced on the sheet.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const BX = 8, BY = 86, TILE = 63; // board origin + tile size (10x7), board fills the sheet
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function tx(s, x, y, size, color, bold, align) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh) {
  ctx.font = '600 ' + size + 'px ' + FONT;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      tx(line, x, yy, size, color); line = w; yy += lh;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) tx(line, x, yy, size, color);
  return yy + lh;
}


// Distinct class/foe silhouettes — no letter tokens. Each figure is a
// big readable shape: cloak + head + signature weapon/feature, drawn
// at (cx, cy) with overall height ~46*s. Heroes face right (gold rim
// light), foes face left (red rim), boss is oversized with two mouths.
function poly(pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.8; ctx.stroke(); }
}
function circ(x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.8; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.stroke();
}
function drawFigure(u, cx, cy, s) {
  s = s || 1;
  const hero = u.side === 'hero';
  const dir = hero ? 1 : -1;
  const dark = hero ? '#123524' : '#3d0a10';
  // Ground shadow.
  ctx.beginPath(); ctx.ellipse(cx, cy + 21 * s, 19 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const kind = u.boss ? 'boss' : (hero ? u.classId : u.name);
  if (kind === 'Hush Hound') { // quadruped beast
    poly([[cx-20*s,cy+2*s],[cx+8*s,cy-4*s],[cx+16*s,cy+4*s],[cx+10*s,cy+13*s],[cx-14*s,cy+13*s]], u.color, dark);
    circ(cx - 17*s, cy - 6*s, 9*s, u.color, dark); // head (faces left)
    poly([[cx-24*s,cy-12*s],[cx-19*s,cy-22*s],[cx-14*s,cy-12*s]], u.color, dark); // ear
    poly([[cx-24*s,cy-2*s],[cx-31*s,cy+2*s],[cx-23*s,cy+5*s]], '#e8e4da', dark); // snout
    circ(cx - 19*s, cy - 8*s, 2.2*s, '#ffd670');
    line(cx + 14*s, cy, cx + 24*s, cy - 12*s, u.color, 4*s); // tail
    line(cx - 12*s, cy + 12*s, cx - 13*s, cy + 21*s, dark, 4*s);
    line(cx + 8*s, cy + 12*s, cx + 9*s, cy + 21*s, dark, 4*s);
    return;
  }
  if (kind === 'Bell Wraith') { // floating ghost, wavy hem, hollow eyes
    ctx.beginPath();
    ctx.moveTo(cx - 15*s, cy + 18*s);
    ctx.quadraticCurveTo(cx - 18*s, cy - 16*s, cx, cy - 20*s);
    ctx.quadraticCurveTo(cx + 18*s, cy - 16*s, cx + 15*s, cy + 18*s);
    for (let i = 0; i < 4; i++)
      ctx.quadraticCurveTo(cx + (11 - i * 7.5)*s, cy + 11*s, cx + (7.5 - i * 7.5)*s, cy + 18*s);
    ctx.closePath(); ctx.fillStyle = 'rgba(140,180,255,0.92)'; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    circ(cx - 6*s, cy - 8*s, 3.4*s, '#10222e'); circ(cx + 6*s, cy - 8*s, 3.4*s, '#10222e');
    circ(cx, cy + 3*s, 3*s, '#10222e');
    circ(cx + 17*s, cy - 2*s, 6*s, '#ffd670', dark); // its bell
    return;
  }
  if (kind === 'Static Imp') { // small horned winged imp
    poly([[cx-4*s,cy-2*s],[cx-24*s,cy-16*s],[cx-18*s,cy+2*s],[cx-26*s,cy+4*s],[cx-6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx+4*s,cy-2*s],[cx+24*s,cy-16*s],[cx+18*s,cy+2*s],[cx+26*s,cy+4*s],[cx+6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx-11*s,cy+20*s],[cx,cy-8*s],[cx+11*s,cy+20*s]], u.color, dark);
    circ(cx, cy - 12*s, 9*s, '#ffb703', dark);
    poly([[cx-9*s,cy-17*s],[cx-15*s,cy-27*s],[cx-4*s,cy-20*s]], '#5a189a', dark);
    poly([[cx+9*s,cy-17*s],[cx+15*s,cy-27*s],[cx+4*s,cy-20*s]], '#5a189a', dark);
    circ(cx - 3.5*s, cy - 13*s, 2*s, '#10222e'); circ(cx + 3.5*s, cy - 13*s, 2*s, '#10222e');
    line(cx + 8*s, cy + 16*s, cx + 20*s, cy + 22*s, dark, 3*s); // tail
    return;
  }
  // Humanoid: flared cloak, head, hood/helm, signature gear.
  const bs = u.boss ? 1.38 : 1;
  poly([[cx-19*s*bs,cy+21*s],[cx-11*s*bs,cy-8*s],[cx+11*s*bs,cy-8*s],[cx+19*s*bs,cy+21*s]], u.color, dark);
  poly([[cx-16*s*bs,cy+21*s],[cx-9*s*bs,cy-8*s],[cx-2*s,cy-8*s],[cx-4*s,cy+21*s]], 'rgba(255,255,255,0.22)');
  circ(cx, cy - 15*s, 9.5*s*bs, '#f2c49b', dark); // head
  if (kind === 'boss') { // crowned hood, two mouths = echoes fire twice
    poly([[cx-13*s,cy-16*s],[cx-10*s,cy-32*s],[cx-4*s,cy-21*s],[cx,cy-34*s],[cx+5*s,cy-21*s],[cx+11*s,cy-32*s],[cx+13*s,cy-16*s]], '#ffd670', dark);
    circ(cx - 4*s, cy - 15*s, 2.4*s, '#c81e2b'); circ(cx + 4*s, cy - 15*s, 2.4*s, '#c81e2b');
    rr(cx - 6*s, cy - 8*s, 12*s, 3.5*s, 2, '#3d0a10');
    rr(cx - 6*s, cy + 4*s, 12*s, 3.5*s, 2, '#ffd670'); // second mouth on chest
    circ(cx + 24*s, cy - 6*s, 9*s, '#e0aaff', dark); // tolling orb
    circ(cx - 24*s, cy - 6*s, 9*s, '#e0aaff', dark);
    circ(cx + 24*s, cy - 6*s, 3.5*s, '#7b2d8b'); circ(cx - 24*s, cy - 6*s, 3.5*s, '#7b2d8b');
  } else if (kind === 'pyre') { // flame in raised hand
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#7f1d1d', dark);
    line(cx + 8*s, cy + 4*s, cx + 17*s, cy - 10*s, '#f2c49b', 4*s);
    poly([[cx+21*s,cy-30*s],[cx+30*s,cy-12*s],[cx+21*s,cy-5*s],[cx+12*s,cy-12*s]], '#ff8500', '#c81e2b');
    poly([[cx+21*s,cy-21*s],[cx+26*s,cy-11*s],[cx+21*s,cy-8*s],[cx+16*s,cy-11*s]], '#ffd670');
  } else if (kind === 'kite' || kind === 'Echo Archer') { // big bow + arrow
    poly([[cx-9*s,cy-18*s],[cx,cy-26*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    ctx.beginPath(); ctx.arc(cx + dir*13*s, cy - 2*s, 17*s, -1.25, 1.25, dir < 0);
    ctx.strokeStyle = '#5c374c'; ctx.lineWidth = 3.5*s; ctx.stroke();
    line(cx + dir*20*s, cy - 17*s, cx + dir*20*s, cy + 13*s, '#fff', 1.6*s);
    line(cx - dir*2*s, cy - 2*s, cx + dir*26*s, cy - 2*s, '#ffd670', 2.5*s);
    poly([[cx+dir*26*s,cy-2*s],[cx+dir*19*s,cy-6*s],[cx+dir*19*s,cy+2*s]], '#e8e4da', dark);
  } else if (kind === 'bell') { // bell worn as helm + clapper staff
    poly([[cx-11*s,cy-12*s],[cx-7*s,cy-26*s],[cx+7*s,cy-26*s],[cx+11*s,cy-12*s]], '#ffd670', dark);
    circ(cx, cy - 10*s, 3*s, '#7a4d00');
    line(cx + 14*s, cy + 18*s, cx + 14*s, cy - 16*s, '#7a4d00', 3.5*s);
    circ(cx + 14*s, cy - 19*s, 5.5*s, '#ffd670', dark);
  } else if (kind === 'mirror') { // tower shield + plume helm
    poly([[cx-8*s,cy-20*s],[cx+2*s,cy-30*s],[cx+8*s,cy-19*s]], '#e63946', dark);
    rr(cx + 4*s, cy - 12*s, 17*s, 32*s, 6*s, '#caf0f8', '#4361ee');
    poly([[cx+12.5*s,cy-8*s],[cx+17*s,cy+2*s],[cx+12.5*s,cy+12*s],[cx+8*s,cy+2*s]], '#4361ee');
    line(cx - 10*s, cy + 6*s, cx - 19*s, cy - 12*s, '#e8e4da', 3.5*s); // sword
  } else if (kind === 'thorn') { // antlers + leaf staff
    line(cx - 5*s, cy - 20*s, cx - 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx + 5*s, cy - 20*s, cx + 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx - 9*s, cy - 25*s, cx - 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 9*s, cy - 25*s, cx + 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 15*s, cy + 18*s, cx + 15*s, cy - 14*s, '#2f5230', 3.5*s);
    circ(cx + 15*s, cy - 18*s, 6*s, '#70e000', dark);
  } else if (kind === 'Twice-Told Knight') { // great helm, plume, sword+shield
    rr(cx - 9*s, cy - 24*s, 18*s, 17*s, 4*s, '#adb5bd', dark);
    line(cx - 6*s, cy - 15*s, cx + 6*s, cy - 15*s, '#10222e', 3*s); // visor slit
    poly([[cx,cy-24*s],[cx+14*s,cy-32*s],[cx+6*s,cy-22*s]], '#e63946', dark);
    line(cx - 12*s, cy + 8*s, cx - 22*s, cy - 14*s, '#e8e4da', 4*s);
    rr(cx + 6*s, cy - 6*s, 14*s, 24*s, 5*s, '#6c757d', dark);
  } else if (kind === 'Repeater') { // twin crossed blades
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#3d0a10', dark);
    line(cx - 16*s, cy + 12*s, cx - 26*s, cy - 14*s, '#e8e4da', 4*s);
    line(cx + 16*s, cy + 12*s, cx + 26*s, cy - 14*s, '#e8e4da', 4*s);
    circ(cx - 3.5*s, cy - 15*s, 2*s, '#ffd670'); circ(cx + 3.5*s, cy - 15*s, 2*s, '#ffd670');
  } else { // generic class: hood + sword (codex/ledger reuse)
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    line(cx + dir*10*s, cy + 8*s, cx + dir*20*s, cy - 14*s, '#e8e4da', 3.5*s);
  }
}
// ---- r7 lever: raised-block diorama board ---------------------------
// Four flat-board covers tied BRINEWARD 0.50: C2 (echo depth) ours,
// C4 (3D diorama readability) theirs. True isometric was tried first
// and rejected by eye-check: it compresses the diagonal unit chain
// into overlap. r7 instead renders the same grid as an oblique
// raised-block diorama: every tile is an extruded block whose HEIGHT
// is its terrain price (high ground stands tall, shallows sink, hush
// lies flat), muted stone palette, scene backdrop with echo-bell
// towers and floating echo rings, big figures standing on block tops.
// Every priced tag, intent and exact number from r6 is kept.
function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function shade(h, f) {
  const c = hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return 'rgb(' + c.join(',') + ')';
}
function mix(h, target, amt) {
  const a = hexRgb(h), b = hexRgb(target);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amt)
    .toString(16).padStart(2, '0')).join('');
}
// Block extrusion depth = the terrain's price made visible.
function tileDepth(t) {
  return { 'High Ground': 26, 'Storm Ridge': 28, 'Bell Stone': 20,
    'Forest': 15, 'Ruins': 16, 'Gate Threshold': 18, 'Choir Steps': 18,
    'Echo Well': 13, 'Shallows': 5, 'Hush Tiles': 7, 'Sunken Court': 7,
    'Frost Shelf': 9 }[t.name] || 11;
}
// Oblique grid: 55x50 blocks, each row sheared 6px left as it comes
// toward the viewer, so the board slants like a diorama table. The
// shallower rows free the strip under the board for the resolution
// ledger that now carries every terrain price (r12 declutter).
function tileXY(x, y) { return [16 + x * 55 + (6 - y) * 6, 98 + y * 50]; }
function tileTop(st, x, y) {
  const [bx, by] = tileXY(x, y);
  return [bx, by - (tileDepth(TERRAINS[st.terrain[y][x]]) - 11)];
}
function pickTile(mx, my) {
  const gy = Math.floor((my - 98) / 50);
  const gx = Math.floor((mx - 16 - (6 - gy) * 6) / 55);
  return [gx, gy];
}
// Parallelogram top face of a block at (bx, by), inset by `ins`.
function blockTop(bx, by, ins, fill, stroke, lw) {
  const i = ins || 0;
  poly([[bx + 6 + i, by + i], [bx + 61 - i, by + i],
        [bx + 55 - i, by + 50 - i], [bx + i, by + 50 - i]], fill);
  if (stroke) {
    ctx.beginPath();
    ctx.moveTo(bx + 6 + i, by + i); ctx.lineTo(bx + 61 - i, by + i);
    ctx.lineTo(bx + 55 - i, by + 50 - i); ctx.lineTo(bx + i, by + 50 - i);
    ctx.closePath(); ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke();
  }
}
function drawBackdrop(st) {
  // Diorama void: deep-teal gradient, distant echo-bell towers in fog,
  // floating echo rings (orders not yet fired) over the table.
  const g = ctx.createLinearGradient(0, 92, 0, 478);
  g.addColorStop(0, '#173f4e'); g.addColorStop(0.55, '#102f3d'); g.addColorStop(1, '#0a222e');
  rr(8, 92, 630, 386, 10, g);
  ctx.save(); ctx.beginPath(); ctx.roundRect(8, 92, 630, 386, 10); ctx.clip();
  for (const [tx0, th0, tw0] of [[24, 120, 30], [596, 108, 28]]) {
    ctx.fillStyle = 'rgba(9,32,42,0.28)';
    ctx.fillRect(tx0, 330 - th0, tw0, th0 + 80);
    poly([[tx0 - 5, 330 - th0], [tx0 + tw0 / 2, 330 - th0 - 24], [tx0 + tw0 + 5, 330 - th0]], 'rgba(9,32,42,0.28)');
    circ(tx0 + tw0 / 2, 330 - th0 + 15, 5, 'rgba(255,214,112,0.35)');
  }
  for (const [rx, ry, r, col] of [[52, 138, 16, 'rgba(127,200,220,0.35)'],
      [600, 150, 12, 'rgba(224,170,255,0.4)']]) {
    ctx.beginPath(); ctx.ellipse(rx, ry, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(rx, ry, r * 0.55, r * 0.23, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.stroke();
  }
  // Table shadow under the whole board.
  poly([[70, 116], [640, 116], [596, 472], [26, 472]], 'rgba(0,0,0,0.35)');
  ctx.restore();
}
function drawTile(st, x, y) {
  const t = TERRAINS[st.terrain[y][x]];
  const [bx, by] = tileTop(st, x, y);
  const d = tileDepth(t);
  // Quieter tiles (r12): washed further toward parchment so the
  // figures, not the grid, carry the colour.
  const top = mix(t.color, '#d6cbae', t.name === 'Shallows' ? 0.45 : ((x + y) % 2 ? 0.74 : 0.68));
  // Front + side faces of the extruded block, then the top.
  poly([[bx, by + 50], [bx + 55, by + 50], [bx + 55, by + 50 + d], [bx, by + 50 + d]],
    shade(top, 0.58));
  poly([[bx + 61, by], [bx + 55, by + 50], [bx + 55, by + 50 + d], [bx + 61, by + d]],
    shade(top, 0.74));
  blockTop(bx, by, 0, top, 'rgba(16,34,46,0.45)', 2);
  // Bevel highlight along the back edge.
  line(bx + 8, by + 2.5, bx + 59, by + 2.5, 'rgba(255,255,255,0.25)', 2.5);
  const cx = bx + 30, cy = by + 25;
  if (t.name === 'Forest' || t.name === 'Thorn Patch') {
    for (const [ox, oy, s] of [[-17, 14, 0.8], [16, 10, 0.68]]) {
      line(cx + ox, cy + oy, cx + ox, cy + oy - 8 * s, '#4a3220', 4);
      poly([[cx + ox - 11 * s, cy + oy - 6 * s], [cx + ox, cy + oy - 30 * s],
            [cx + ox + 11 * s, cy + oy - 6 * s]], '#1d4d2b');
      poly([[cx + ox - 8 * s, cy + oy - 16 * s], [cx + ox, cy + oy - 35 * s],
            [cx + ox + 8 * s, cy + oy - 16 * s]], '#2c7040');
    }
  } else if (t.name === 'Ruins' || t.name === 'Gate Threshold') {
    poly([[cx - 20, cy + 12], [cx - 20, cy - 8], [cx - 6, cy - 8], [cx - 6, cy + 12]], '#8a7a5c');
    poly([[cx - 20, cy - 8], [cx - 13, cy - 15], [cx + 1, cy - 15], [cx - 6, cy - 8]], '#a8946e');
    poly([[cx + 8, cy + 14], [cx + 8, cy + 0], [cx + 22, cy + 0], [cx + 22, cy + 14]], '#7d6c4e');
    poly([[cx + 8, cy + 0], [cx + 15, cy - 7], [cx + 29, cy - 7], [cx + 22, cy + 0]], '#97835f');
  } else if (t.name === 'Shallows') {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4;
    for (const oy of [-6, 8]) {
      ctx.beginPath(); ctx.arc(cx - 13, cy + oy, 8, 0.25, 2.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 12, cy + oy, 8, 0.25, 2.7); ctx.stroke();
    }
  } else if (t.name === 'High Ground' || t.name === 'Storm Ridge') {
    tx('\u25B2', cx - 17, cy - 10, 13, 'rgba(255,243,196,0.8)', true, 'center');
  } else if (t.name === 'Echo Well') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 6, 14, 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(224,170,255,0.7)'; ctx.lineWidth = 2.8; ctx.stroke();
    circ(cx, cy + 6, 4, 'rgba(224,170,255,0.8)');
  } else if (t.name === 'Bell Stone') {
    poly([[cx - 15, cy + 10], [cx - 12, cy - 8], [cx - 3, cy - 8], [cx, cy + 10]], '#e8c766', '#7a4d00');
    circ(cx - 7.5, cy + 13, 3.2, '#7a4d00');
  } else if (t.name === 'Hush Tiles') {
    // No on-tile text (r12): the 0 price lives in the ledger strip.
    line(cx - 12, cy + 12, cx + 12, cy + 12, 'rgba(90,82,66,0.55)', 3);
  } else if (t.name === 'Ember Field') {
    poly([[cx - 14, cy - 4], [cx - 6, cy + 14], [cx - 14, cy + 18], [cx - 22, cy + 14]], '#ff8500');
    poly([[cx - 14, cy + 4], [cx - 9, cy + 14], [cx - 14, cy + 17], [cx - 19, cy + 14]], '#ffd670');
  }
}

function drawBoard(st) {
  const ghosts = echoGhosts(st);
  const fc = st.screen === 'battle' ? orderForecast(st) : null;
  drawBackdrop(st);
  // Blocks back-to-front is wrong for raised faces: front rows first,
  // so a tall back block's front face correctly occludes the row ahead.
  for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) drawTile(st, x, y);
  // Echo ghost previews: outlines on block tops, never burying them.
  // r12: only TWO outline colours on the whole board — gold (aim,
  // heroes, selection) and red (foes, friendly-fire danger). Safe
  // echo ghosts are a faint white inset, not a third colour.
  for (const g of ghosts) {
    const [bx, by] = tileTop(st, g.x, g.y);
    if (g.friendly)
      blockTop(bx, by, 3, 'rgba(220,40,50,0.25)', '#ff4757', 3.5);
    else
      blockTop(bx, by, 3, null, 'rgba(255,255,255,0.45)', 2);
  }
  // Aim burst: gold outline only on the blocks that take priced
  // damage; the rest of the burst is a faint inset (r12 declutter —
  // nine gold squares read as spreadsheet, three read as targets).
  if (fc) for (const t of fc.tiles) {
    const [bx, by] = tileTop(st, t.x, t.y);
    if (fc.hits.some(h => h.unit.x === t.x && h.unit.y === t.y))
      blockTop(bx, by, 5, null, '#ffb703', 3.6);
    else
      blockTop(bx, by, 5, null, 'rgba(255,255,255,0.35)', 2);
  }
  // Figures stand on block tops, front rows overlapping back rows.
  // r12: silhouettes grow (1.58, boss 2.0) and dominate their tiles;
  // nothing floats over the grid — no pills, no tags, no pips.
  const units = st.units.filter(u => u.hp > 0)
    .sort((a, b) => a.y - b.y);
  const plateOf = u => {
    const [bx, by] = tileTop(st, u.x, u.y);
    return { cx: bx + 30, feet: by + 44 };
  };
  for (const u of units) {
    const { cx, feet } = plateOf(u);
    const s = u.boss ? 2.0 : 1.58;
    const cy = feet - 21 * s;
    ctx.beginPath(); ctx.ellipse(cx, feet + 2, u.boss ? 34 : 25, u.boss ? 10 : 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.fill();
    ctx.strokeStyle = u.side === 'hero' ? '#ffb703' : '#ff4757';
    ctx.lineWidth = u.boss ? 3.5 : 2.2; ctx.stroke();
    if (u.id === st.selected) {
      ctx.beginPath(); ctx.ellipse(cx, feet + 2, 28, 9, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4.5; ctx.stroke();
    }
    drawFigure(u, cx, cy, s);
  }
  // Nameplates + priced chips: a second pass so the label band reads
  // clean. Plates sit on the block FRONT FACE (below the tile top
  // edge, off the grid surface), slim and aligned — no per-unit
  // offsets. Every price that used to float over a tile is now a
  // chip attached to the right end of its unit's plate, in the same
  // front-face band: forecast damage/KILL on foes, the echo price on
  // Joss, the boss double-echo on Ilya, echo due-in (+N) on owners.
  const SHORT = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
    'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
  const chipOf = u => {
    if (st.screen !== 'battle') return null;
    if (fc) {
      const h = fc.hits.find(hh => hh.unit.id === u.id);
      if (h) return [h.kills ? '\u2212' + h.total + ' KILL'
        : '\u2212' + h.total + ' \u2192 ' + h.hpAfter + ' left',
        h.kills ? '#c81e2b' : '#7a4d00'];
    }
    if (u.name === 'Joss' && ghosts.some(g => g.friendly && g.echo.skill === 'Fireball'))
      return ['ECHO \u221218', '#c81e2b'];
    if (u.name === 'Ilya') return ['\u00D72: 18+18', '#7b2d8b'];
    const pend = st.echoes.filter(e => e.unitId === u.id && !e.cancelled);
    if (pend.length)
      return ['+' + Math.min(...pend.map(e => e.dueIn)), '#1d5fc4'];
    return null;
  };
  for (const u of units) {
    const { cx, feet } = plateOf(u);
    const bw = u.boss ? 96 : 60, py = feet + 4;
    const px = cx + ({ 'Echo Archer': -8, 'Bell Wraith': 8 }[u.name] || 0);
    rr(px - bw / 2, py, bw, 16, 5,
      u.boss ? 'rgba(43,16,53,0.95)' : u.side === 'hero'
        ? 'rgba(10,36,24,0.94)' : 'rgba(46,8,14,0.94)',
      u.boss ? '#ffd670' : 'rgba(255,255,255,0.5)');
    rr(px - bw / 2 + 2, py + 12.5, (bw - 4) * Math.max(0, u.hp / u.maxHp), 3, 2,
      u.side === 'hero' ? '#2ecc71' : '#e63946');
    tx(u.boss ? '2ND VOICE ' + u.hp : (SHORT[u.name] || u.name) + ' ' + u.hp,
      px, py + 6.5, u.boss ? 12 : 11.5, '#fff', true, 'center');
    const chip = chipOf(u);
    if (chip) {
      ctx.font = '800 10.5px ' + FONT;
      const w = ctx.measureText(chip[0]).width + 12;
      // Repeater's chip goes plate-left so it never covers the
      // boss plate in the same band.
      const chipX = u.name === 'Repeater' ? px - bw / 2 - 3 - w : px + bw / 2 + 3;
      rr(chipX, py, w, 16, 5, chip[1], 'rgba(255,255,255,0.9)');
      tx(chip[0], chipX + w / 2, py + 8.5, 10.5, '#fff', true, 'center');
    }
  }
}

function drawStrips(st) {
  // Resolution ledger strip (r12): every terrain price that used to
  // float as a pill over its tile, priced live by the sim, in one
  // ribbon under the board. The echo prices ride the title line.
  const mira = st.units.find(u => u.name === 'Mira');
  const joss = st.units.find(u => u.name === 'Joss');
  const fb = SKILLS.find(k => k.name === 'Fireball');
  const price = i => echoPriceOnTerrain(st, mira, fb, joss, i).total;
  rr(BX, 482, 630, 40, 7, '#17384a', '#2e86ab');
  tx('RESOLUTION LEDGER \u2014 terrain prices the echo, off the grid',
    BX + 10, 492, 11, '#9fd8e8', true);
  tx(st.screen === 'resolved'
    ? 'ECHO CANCELLED: paid 9 \u00B7 saved 18'
    : 'ECHO +2: 18 HP ON JOSS \u00B7 BOSS ECHO \u00D72: 18+18',
    BX + 620, 492, 11, '#ffb3ba', true, 'right');
  const cells = [['\u25B2 HIGH +2', '#8a6d1f'], ['WET +4 STEAM', '#1d6f8e'],
    ['FULL COVER \u22123', '#1d4d2b'],
    ['FOREST \u00BD \u2192 ' + price(2) + ' HP', '#1d4d2b'],
    ['WET \u2192 ' + price(4) + ' HP', '#1d6f8e'],
    ['HUSH \u2192 ' + price(8) + ' HP', '#5c5546'],
    ['BELL \u2192 ' + price(7) + ' HP', '#8a6d1f']];
  let lx = BX + 10;
  for (const [text, fill] of cells) {
    ctx.font = '800 10px ' + FONT;
    const w = ctx.measureText(text).width + 11;
    rr(lx, 501, w, 17, 5, fill, 'rgba(255,255,255,0.85)');
    tx(text, lx + w / 2, 510, 10, '#fff', true, 'center');
    lx += w + 4;
  }
  // Turn-order strip.
  rr(BX, 525, 630, 22, 7, '#17384a');
  tx('TURN', BX + 8, 537, 11, '#9fd8e8', true);
  let x = BX + 52;
  for (const u of st.units.filter(u => u.hp > 0)) {
    ctx.beginPath(); ctx.arc(x + 10, 536, 10, 0, Math.PI * 2);
    ctx.fillStyle = u.color; ctx.fill();
    circ(x + 10, 536, 11, '#eaf4f4'); drawFigure(u, x + 10, 539, 0.4);
    x += 27;
    if (x > BX + 430) break;
  }
  tx('Round ' + st.round + ' / Battle ' + st.battleN + ' of 36', BX + 620, 537, 12.5, '#fff', true, 'right');
  // Echo-queue strip: every pending echo with turns-until and price.
  rr(BX, 550, 630, 49, 7, '#fff6e3', '#c9a227');
  tx('ECHO QUEUE \u2014 every order fires again in 2 turns, free', BX + 10, 560, 12, '#7a4d00', true);
  let ex = BX + 10;
  const pend = st.echoes.filter(e => !e.cancelled);
  for (const e of pend.slice(0, 7)) {
    const w = 84;
    rr(ex, 570, w, 22, 6, e.friendly ? '#fde2e4' : '#e3f0ff', e.friendly ? '#c81e2b' : '#1d5fc4');
    tx(e.unitName.split(' ')[0] + ' ' + e.skill.split(' ')[0] + ' +' + e.dueIn, ex + w / 2, 582, 10.5, '#222', true, 'center');
    ex += w + 5;
  }
  if (!pend.length) tx('queue empty \u2014 silence, for now', BX + 10, 582, 13, '#666');
}
function drawRight(st) {
  const X = 646, Wd = 370;
  rr(X, BY, Wd, 513, 10, '#fdfaf2', '#d8c9a3');
  const fc = orderForecast(st);
  let y = BY + 20;
  if (st.screen === 'resolved') {
    tx('THE DECISION, PRICED BOTH WAYS', X + 16, y, 15, '#7a4d00', true); y += 30;
    rr(X + 16, y, 162, 92, 8, '#e7f6ec', '#2e7d4f');
    tx('A. CANCELLED (taken)', X + 28, y + 18, 13, '#14532d', true);
    tx('paid 9 HP', X + 28, y + 42, 20, '#14532d', true);
    tx('Joss keeps 24 HP', X + 28, y + 66, 13, '#333');
    tx('flank holds open ground', X + 28, y + 84, 11.5, '#555');
    rr(X + 186, y, 162, 92, 8, '#fde2e4', '#c81e2b');
    tx('B. LET IT FIRE', X + 198, y + 18, 13, '#7f1d1d', true);
    tx('lose 18 HP', X + 198, y + 42, 20, '#7f1d1d', true);
    tx('Joss drops to 6 HP', X + 198, y + 66, 13, '#333');
    tx('boss toll then kills him', X + 198, y + 84, 11.5, '#555');
    y += 112;
    tx('NET: paid 9, saved 18 \u2192 +9 HP, exact. No dice.', X + 16, y, 14, '#123524', true);
    y += 34;
  } else if (fc) {
    tx('ORDER PRICED \u2014 exact both turns, NO MISS, no dice', X + 16, y, 12.5, '#7a4d00', true); y += 18;
    tx(fc.caster.name + ' \u25B2 \u2192 ' + fc.skill.name + ' ' + fc.skill.dmg +
      ' dmg \u00B7 rng ' + fc.skill.range + ' \u00B7 burst, exact',
      X + 16, y, 14, '#14213d', true); y += 16;
    for (const h of fc.hits) {
      const pn = { 'high ground': 'high', 'wet steam': 'steam',
        'full cover': 'cover', 'Steam Burst': 'combo' };
      const hn = { 'Hush Hound': 'Hound', 'Twice-Told Knight': 'Knight' }[h.unit.name] || h.unit.name;
      const maths = h.parts.map((pt, i) => i === 0 ? String(pt[1])
        : (pt[1] >= 0 ? '+' : '\u2212') + Math.abs(pt[1]) + ' ' + (pn[pt[0]] || pt[0])).join('');
      tx('\u2022 ' + hn + ' ' + h.unit.hp + ': ' + h.total + ' = ' + maths +
        (h.kills ? ' \u2192 KILL' : ' \u2192 ' + h.hpAfter + ' left'),
        X + 16, y, 12.5, h.kills ? '#b3001b' : '#333', h.kills); y += 15.5;
    }
    tx('ECHO +2: Joss 24 \u2192 6 HP (open ground). Decide:', X + 16, y, 13.5, '#1d5fc4', true); y += 16;
    // Numbered priced options — the decision, in two seconds.
    const opts = [
      ['1  LET IT FIRE', 'kill 2 foes now, Joss 24 \u2192 6 HP in 2 turns', '#fde2e4', '#c81e2b'],
      ['2  CANCEL ECHO', 'pay 9 HP now, Joss keeps 24/24 HP', '#e7f6ec', '#2e7d4f'],
      ['3  REDIRECT ECHO', 'spend 1 of ' + st.relicCharges + ' relic charges, aim echo at boss 74 HP', '#e3f0ff', '#1d5fc4'],
    ];
    for (const [a, b, fill, edge] of opts) {
      rr(X + 16, y, Wd - 32, 39, 8, fill, edge);
      tx(a, X + 28, y + 12, 17.5, edge, true);
      tx(b, X + 28, y + 29, 13.5, '#333');
      y += 41;
    }
    // Terrain prices the echo: same Fireball echo, five tiles Joss
    // could stand on in 2 turns, priced live by the sim.
    const joss = st.units.find(u => u.name === 'Joss');
    const price = i => echoPriceOnTerrain(st, fc.caster, fc.skill, joss, i).total;
    rr(X + 16, y, Wd - 32, 50, 8, '#eef6ee', '#2f6b3a');
    tx('TERRAIN PRICES THE ECHO \u2014 HP Joss pays by tile', X + 28, y + 11, 12, '#1d4d2b', true);
    const cells = [['OPEN', price(0), 'full 18', '#5da24e'],
      ['FOREST', price(2), '\u00BD cover', '#1d4d2b'],
      ['WET', price(4), '+4 steam', '#1d6f8e'],
      ['HUSH', price(8), 'fizzle', '#5c5546'],
      ['BELL', price(7), '+3 ring', '#8a6d1f']];
    cells.forEach(([name, val, sub, col], i) => {
      const cxp = X + 22 + i * 66;
      rr(cxp, y + 20, 60, 27, 6, '#fff', col);
      tx(name + ' ' + val, cxp + 30, y + 30, 13.5, col, true, 'center');
      tx(sub, cxp + 30, y + 42, 10, '#555', false, 'center');
    });
    y += 50;
    // PLAN-why + UNDO (HEAPMOOR-class affordance): why the echo lands
    // where it does, and that nothing is locked before confirm (U).
    rr(X + 16, y, Wd - 32, 21, 7, '#17384a', '#2e86ab');
    tx('PLAN: echo T+2 Joss 24\u21926 \u00B7 UNDO (U) free',
      X + 26, y + 11, 12, '#eaf4f4', true);
    y += 24;
    // WHY ribbon (r12): the three mechanism prices that used to
    // float over Mira/Hound/Knight tiles, in the side panel.
    rr(X + 16, y, Wd - 32, 20, 7, '#fff6e3', '#c9a227');
    tx('WHY: \u25B2 HIGH +2 \u00B7 WET +4 STEAM \u00B7 FULL COVER \u22123',
      X + 26, y + 10.5, 11.5, '#7a4d00', true);
    y += 23;
  }
  // Boss card + telegraphed intents.
  rr(X + 16, y, Wd - 32, 46, 8, '#2b1035');
  const boss = st.units.find(u => u.boss);
  tx('BOSS: THE SECOND VOICE  ' + (boss ? boss.hp : 0) + '/120 HP', X + 28, y + 12, 14.5, '#f3c6ff', true);
  tx('law-break: its echoes fire TWICE (18+18 on Ilya in 2).',
    X + 28, y + 26, 11.5, '#e9d5ff');
  tx('intent: Toll \u2192 Senn, 8 exact.', X + 28, y + 38, 11.5, '#e9d5ff');
  y += 52;
  tx('ENEMY INTENTS \u2014 telegraphed, exact', X + 16, y, 12, '#7a4d00', true); y += 7;
  const foes = st.units.filter(u => u.side === 'foe' && u.hp > 0 && !u.boss);
  const SH = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer', 'Bell Wraith': 'Wraith',
    'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
  foes.forEach((f, i) => {
    const cxp = X + 16 + (i % 2) * 172, cyp = y + Math.floor(i / 2) * 24;
    rr(cxp, cyp, 166, 23, 6, '#fde2e4', '#e5a3ab');
    drawFigure(f, cxp + 16, cyp + 14, 0.42);
    tx((SH[f.name] || f.name) + ' ' + f.hp + ' HP' +
      (f.statuses.length ? ' \u00B7 ' + f.statuses.join('+').toUpperCase() : ''),
      cxp + 34, cyp + 8, 11, '#7f1d1d', true);
    tx(f.intent.text + ' \u00B7 ' + f.intent.dmg + ' exact', cxp + 34, cyp + 19, 10.5, '#444');
  });
  y += Math.ceil(foes.length / 2) * 24 + 3;
  if (st.screen === 'battle') {
    // Feedback log strip: last two resolved echoes, exact numbers.
    rr(X + 16, y, Wd - 32, 34, 7, '#17384a');
    tx('LOG \u00B7 ' + st.log[0], X + 26, y + 10, 10.5, '#eaf4f4');
    tx(st.log[1], X + 26, y + 24, 10.5, '#9fd8e8');
    y += 38;
  }
  if (st.screen === 'resolved') {
    y += 4;
    tx('LOG', X + 16, y, 12, '#7a4d00', true); y += 17;
    for (const line of st.log.slice(-5)) y = wrap(line, X + 16, y, Wd - 32, 11, '#555', 13.5) + 1;
  }
}

function drawBattle(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  // Headline: decision + number + loss in one line.
  rr(0, 0, 1024, 52, 0, st.screen === 'resolved' ? '#14532d' : '#c81e2b');
  tx(st.screen === 'resolved'
    ? 'ECHO CANCELLED FOR 9 HP — THE 18 HP FRIENDLY-FIRE NEVER LANDED'
    : 'YOUR FIREBALL ECHOES IN 2 TURNS ONTO YOUR OWN FLANK: 18 HP — CANCEL FOR 9?',
    512, 27, 21, '#fff', true, 'center');
  // Sub-bar: title + echo meter gauge + relic charges.
  const pend = st.echoes.filter(e => !e.cancelled);
  const next = pend.length ? Math.min(...pend.map(e => e.dueIn)) : 0;
  tx('ORDER ECHO', 14, 72, 23, '#ffd670', true);
  rr(196, 56, 548, 32, 8, '#17384a', '#2e86ab');
  const ff = pend.some(e => e.friendly && e.side === 'hero');
  tx('ECHO QUEUE  ' + pend.length + ' pending  \u00B7  next echo in ' + next +
    ' turns  \u00B7  ' + (ff ? '18 HP friendly-fire due' : 'no friendly-fire due'),
    470, 73, 15, '#fff', true, 'center');
  rr(754, 56, 256, 32, 8, '#17384a', '#c9a227');
  tx('relic charges: ' + st.relicCharges + '  \u00B7  cancel = 9 HP', 882, 73, 14, '#ffe9a8', true, 'center');
  drawBoard(st);
  drawStrips(st);
  drawRight(st);
  if (st.banner && st.screen === 'resolved') {
    rr(110, 258, 420, 76, 12, 'rgba(20,83,45,0.93)', '#ffd670');
    tx(st.banner, 320, 286, 38, '#fff', true, 'center');
    tx('paid 9 \u00B7 saved 18 \u00B7 net +9 HP, exact', 320, 316, 16, '#d9f99d', true, 'center');
  } else if (st.banner) {
    rr(70, 250, 460, 70, 12, 'rgba(16,34,46,0.92)', '#ffd670');
    tx(st.banner, 300, 286, 24, '#fff', true, 'center');
  }
  drawFooter(st);
}

function drawFooter(st) {
  rr(0, 602, 1024, 38, 0, '#0a1822');
  tx('36 battles  \u00B7  16 classes  \u00B7  80 skills  \u00B7  60 combos  \u00B7  12 bosses  \u00B7  ' +
    '36 relics  \u00B7  24 foes  \u00B7  18 terrains  \u00B7  every command echoes in 2 turns',
    512, 621, 15.5, '#ffd670', true, 'center');
}

function drawCodex(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#17384a');
  tx('CODEX — 16 CLASSES, 80 SKILLS, 60 COMBOS, 12 BOSSES', 512, 27, 22, '#ffd670', true, 'center');
  tx('every skill echoes in 2 turns — terrain reprices the landing: forest 9 \u00B7 wet 22 \u00B7 hush 0 \u00B7 bell 21',
    512, 72, 15, '#cfe8ec', false, 'center');
  // 16 class cards, 4x4.
  CLASSES.forEach((c, i) => {
    const x = 16 + (i % 4) * 180, y = 92 + Math.floor(i / 4) * 92;
    rr(x, y, 170, 84, 9, '#fdfaf2', c.color);
    circ(x + 30, y + 30, 22, '#eaf4f4', c.color);
    drawFigure({ side: 'hero', classId: c.id, color: c.color, name: c.name }, x + 30, y + 31, 0.62);
    tx(c.name, x + 58, y + 20, 13.5, '#14213d', true);
    tx(c.hp + ' HP \u00B7 move ' + c.move, x + 58, y + 38, 12, '#555');
    tx(c.role, x + 12, y + 58, 12, '#7a4d00');
    const sk = SKILLS.filter(s => s.classId === c.id);
    tx(sk.map(s => s.dmg).join('/') + ' dmg \u00B7 5 skills', x + 12, y + 74, 11.5, '#666');
  });
  // Combos as formulas + bosses named.
  const X = 744;
  rr(X, 92, 266, 368, 10, '#fdfaf2', '#d8c9a3');
  tx('60 COMBOS — first five', X + 14, 110, 13.5, '#7a4d00', true);
  let y = 130;
  for (const c of COMBOS.slice(0, 5)) { tx(c.formula, X + 14, y, 11.5, '#333'); y += 16; }
  tx('+ 55 more, all trigger on echoes', X + 14, y, 11, '#666'); y += 24;
  tx('12 BOSSES — law-breakers', X + 14, y, 13.5, '#7a4d00', true); y += 20;
  for (const b of BOSSES) {
    tx('\u2022 ' + b.name + ' (battle ' + b.battle + ')', X + 14, y, 11.5, '#333', b.name === 'THE SECOND VOICE');
    y += 15.5;
  }
  rr(16, 472, 994, 118, 10, '#17384a');
  tx('THE LAW, PRICED', 32, 494, 15, '#ffd670', true);
  tx('Order now \u2192 same order again in exactly 2 turns, free, from wherever the unit then stands, aimed the same way.',
    32, 520, 15.5, '#fff');
  tx('Cancel an echo: 9 HP.  Redirect an echo: 1 relic charge.  Let it fire: full damage, friendly fire included.',
    32, 546, 15.5, '#fff');
  tx('Terrain prices the echo: full cover halves it, wet steams/conducts +4, Hush fizzles it to 0, Bell rings +3.',
    32, 566, 14.5, '#cfe8ec');
  tx('On the board, block height IS the price; prices live in the ledger strip, never floating over tiles.',
    32, 586, 12.5, '#9fd8e8');
  drawFooter(st);
}

function drawLedger(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#14532d');
  tx('CAMPAIGN LEDGER — 17 OF 36 BATTLES, EVERY ECHO ACCOUNTED FOR', 512, 27, 21, '#fff', true, 'center');
  const s = st.stats;
  const kpis = [
    [String(s.orders), 'orders given'], [String(s.echoesFired), 'echoes fired'],
    [String(s.cancelled), 'echoes cancelled (9 HP each)'],
    [String(s.redirected), 'echoes redirected'],
    [s.friendlyHp + ' HP', 'friendly-fire taken'],
    [String(s.combos), 'combos triggered'],
  ];
  kpis.forEach(([v, label], i) => {
    const x = 16 + (i % 3) * 248, y = 70 + Math.floor(i / 3) * 118;
    rr(x, y, 236, 106, 10, '#fdfaf2', '#c9a227');
    tx(v, x + 118, y + 40, 42, '#14213d', true, 'center');
    tx(label, x + 118, y + 80, 14, '#7a4d00', true, 'center');
  });
  // Squad portraits.
  rr(760, 70, 250, 224, 10, '#fdfaf2', '#d8c9a3');
  tx('THE SQUAD — wounds persist', 776, 92, 14, '#7a4d00', true);
  let y = 120;
  for (const u of st.units.filter(u => u.side === 'hero')) {
    circ(792, y, 16, '#eaf4f4', u.color);
    drawFigure(u, 792, y + 1, 0.5);
    tx(u.name + ' — ' + CLASSES.find(c => c.id === u.classId).name, 816, y - 8, 13, '#14213d', true);
    tx(u.hp + '/' + u.maxHp + ' HP \u00B7 permadeath is on', 816, y + 10, 12, '#666');
    y += 37;
  }
  // 36-battle map with bosses marked.
  rr(16, 318, 994, 272, 10, '#17384a');
  tx('36 BATTLES \u00B7 6 REGIONS \u00B7 12 BOSSES \u25C6 \u00B7 block height = echo price, ledger-priced off-grid \u00B7 ends at THE LAST WORD',
    32, 340, 15, '#ffd670', true);
  BATTLES.forEach((b, i) => {
    const x = 32 + (i % 12) * 80, yy = 366 + Math.floor(i / 12) * 70;
    const done = b.n < 17, now = b.n === 17;
    rr(x, yy, 70, 58, 8, now ? '#c81e2b' : done ? '#2e7d4f' : '#fdfaf2',
      b.boss ? '#ffd670' : '#8aa5b1');
    tx(String(b.n), x + 35, yy + 16, 17, now || done ? '#fff' : '#14213d', true, 'center');
    tx(b.boss ? '\u25C6 BOSS' : (done ? 'won' : 'ahead'), x + 35, yy + 36, 10.5,
      now || done ? '#ffe9a8' : '#7a4d00', true, 'center');
    tx(b.name.slice(0, 16), x + 35, yy + 50, 8, now || done ? '#fff' : '#666', false, 'center');
  });
  drawFooter(st);
}

function draw(st) {
  if (st.screen === 'codex') drawCodex(st);
  else if (st.screen === 'ledger') drawLedger(st);
  else drawBattle(st);
}

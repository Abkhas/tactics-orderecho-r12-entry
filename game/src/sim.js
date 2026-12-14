// ORDER ECHO simulation. Deterministic: no hit% RNG anywhere. Every
// number the forecast shows is the number that happens, itemised.
// A command (move, attack, skill) is recorded with its aim vector and
// re-fires exactly LAW.echoDelay turns later from the unit's then-tile.
'use strict';

const W = 10, H = 7;
function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const key = (x, y) => x + ',' + y;
const inBoard = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function makeTerrain(battleN) {
  const rnd = mulberry(1400 + battleN * 37);
  const pool = [0, 0, 0, 1, 2, 3, 4, 6, 7, 8, 10, 12, 13, 14, 16, 17];
  const grid = [];
  for (let y = 0; y < H; y++) {
    grid.push([]);
    for (let x = 0; x < W; x++) grid[y].push(pool[Math.floor(rnd() * pool.length)]);
  }
  return grid;
}
const terrainAt = (st, x, y) => TERRAINS[st.terrain[y][x]];

let uid = 1;
function unit(name, side, classId, x, y, hp, maxHp) {
  const cls = CLASSES.find(c => c.id === classId);
  return {
    id: uid++, name, side, classId, x, y, hp, maxHp: maxHp || hp,
    move: cls ? cls.move : 3, glyph: cls ? cls.glyph : '?',
    color: cls ? cls.color : '#888', statuses: [], acted: false,
    moved: false, boss: false, intent: null,
  };
}

// The cover battle: battle 17 of 36, round 6, mid-game live state.
// Mira's Fireball order is being priced right now; 7 echoes are pending
// and the next one due is hers, in 2 turns, onto her own flank.
function coverState() {
  uid = 1;
  const st = {
    screen: 'battle', battleN: 17, round: 6, phase: 'player',
    terrain: makeTerrain(17), units: [], echoes: [], log: [],
    selected: null, skillIdx: 0, relicCharges: 3, objective: 'rout the squad',
    stats: { orders: 214, echoesFired: 168, cancelled: 31, redirected: 19,
      friendlyHp: 142, combos: 47, kills: 96, battlesWon: 16 },
    banner: null, hover: null,
  };
  // Hand-place the story tiles so terrain visibly prices every number:
  // Mira on high ground (+2), Hound shoved into wet Shallows (steam +4),
  // Knight in Forest full cover (-3 now, echoes halved), Joss on open
  // meadow (echo lands full 18) ringed by the tiles that would reprice
  // it: Forest halves to 9, Shallows steams to 22, Hush fizzles to 0,
  // Bell Stone rings to 21. The board is the plan.
  st.terrain[2][2] = 1;  // high ground under Mira: elevation +2
  st.terrain[1][5] = 4;  // shallows under Hound: wet, Fireball steams +4
  st.terrain[3][7] = 2;  // forest under Knight: full cover -3 / echo halved
  st.terrain[4][4] = 0;  // open meadow under Joss: echo lands full 18
  st.terrain[4][3] = 2;  // forest beside Joss: full cover would halve to 9
  st.terrain[4][5] = 4;  // shallows beside Joss: wet steam would make 22
  st.terrain[5][3] = 8;  // hush tile beside Joss: echo would fizzle to 0
  st.terrain[3][5] = 7;  // bell stone beside Joss: echo would ring to 21
  st.terrain[5][2] = 0;  // meadow under Ilya: boss echo lands full 18+18
  st.terrain[2][6] = 0;  // meadow under Repeater: Fireball lands full 16
  const mira = unit('Mira', 'hero', 'pyre', 2, 2, 27, 34);
  const joss = unit('Joss', 'hero', 'kite', 4, 4, 24, 31);   // the flank
  const bell = unit('Senn', 'hero', 'bell', 1, 4, 31, 40);
  const knt = unit('Ilya', 'hero', 'mirror', 2, 5, 38, 44);
  const dru = unit('Wren', 'hero', 'thorn', 1, 1, 29, 36);
  st.units.push(mira, joss, bell, knt, dru);
  const boss = unit('THE SECOND VOICE', 'foe', 'bell', 8, 2, 74, 120);
  boss.boss = true; boss.glyph = 'V'; boss.color = '#7b2d8b';
  boss.intent = { text: 'Toll \u2192 Senn', dmg: 8, targetId: bell.id };
  st.units.push(boss);
  const foeDefs = [
    ['Repeater', 6, 2, 12, 'strike \u2192 Joss', 6, joss.id],
    ['Echo Archer', 6, 5, 11, 'volley \u2192 Mira', 7, mira.id],
    ['Hush Hound', 5, 1, 15, 'lunge \u2192 Wren', 5, dru.id],
    ['Bell Wraith', 7, 5, 20, 'toll \u2192 Senn', 6, bell.id],
    ['Twice-Told Knight', 7, 3, 26, 'strike \u2192 Ilya', 7, knt.id],
    ['Static Imp', 5, 6, 14, 'hex \u2192 Wren', 5, dru.id],
  ];
  const foeColors = { 'Repeater': '#d62839', 'Echo Archer': '#7b2d8b',
    'Hush Hound': '#8a5a72', 'Bell Wraith': '#4361ee',
    'Twice-Told Knight': '#343a40', 'Static Imp': '#f77f00' };
  for (const [name, x, y, hp, text, dmg, tid] of foeDefs) {
    const f = unit(name, 'foe', 'shade', x, y, hp, hp + 8);
    f.glyph = name[0]; f.color = foeColors[name] || '#b23a48';
    f.intent = { text, dmg, targetId: tid };
    st.units.push(f);
  }
  // 7 pending echoes. Mira's Fireball echo is due in 2 turns: same aim
  // vector (+2,+2) from wherever she stands then. If she holds this
  // high ground, the echo burst centres on (4,4) — Joss, her own flank.
  const E = (u, skill, dx, dy, dueIn, note, friendly) => st.echoes.push({
    id: uid++, unitId: u.id, unitName: u.name, side: u.side, skill,
    dx, dy, dueIn, note, friendly: !!friendly, cancelled: false,
  });
  E(mira, 'Fireball', 2, 2, 2, 'burst on Joss: 18 HP friendly-fire', true);
  E(bell, 'Tolling Strike', 6, 0, 2, 'cross on Knight + Wraith: 13 HP', false);
  E(boss, 'Double Toll', -5, 3, 2, 'fires TWICE on Ilya: 18 + 18', true);
  E(dru, 'Root Snare', 4, 0, 3, 'roots the Hush Hound', false);
  E(knt, 'Mirror Slash', 2, -1, 3, 'slash east: 12 HP', false);
  E(joss, 'Kite Arrow', 3, -1, 4, 'arrow on the Archer: 11 HP', false);
  E(mira, 'Ember Dart', 4, 0, 4, 'dart east: 8 HP', false);
  st.units.find(u => u.name === 'Hush Hound').statuses.push('Soak');
  st.selected = mira.id;
  st.aim = { x: 6, y: 2 }; // Fireball burst centre: kills Repeater + Hush Hound
  st.log = [
    'R5 ECHO Tolling 13\u21927 halved by Forest (33\u219226)',
    'R5 PUSH Hound into Shallows: Fireball steams +4',
    'R6 preview exact, no hit%: every terrain modifier priced before you confirm.',
  ];
  return st;
}

// Tiles a skill shape covers around a centre.
function shapeTiles(shape, cx, cy) {
  const out = [];
  const add = (x, y) => { if (inBoard(x, y)) out.push({ x, y }); };
  if (shape === 'burst') {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) add(cx + dx, cy + dy);
  } else if (shape === 'cross') {
    add(cx, cy); add(cx + 1, cy); add(cx - 1, cy); add(cx, cy + 1); add(cx, cy - 1);
  } else if (shape === 'line') {
    add(cx, cy); add(cx + 1, cy); add(cx + 2, cy);
  } else {
    add(cx, cy);
  }
  return out;
}
const unitAt = (st, x, y) => st.units.find(u => u.hp > 0 && u.x === x && u.y === y);
const byId = (st, id) => st.units.find(u => u.id === id);

// Exact damage of a skill from a caster tile onto a target unit.
// Itemised: base + high ground 2 + flank 2 - cover, + combo bonus.
function forecastHit(st, caster, skill, target, isEcho) {
  const parts = [['base', skill.dmg]];
  let total = skill.dmg;
  if (terrainAt(st, caster.x, caster.y).name === 'High Ground' && skill.dmg > 0) {
    parts.push(['high ground', 2]); total += 2;
  }
  const flanked = st.units.some(u => u.side === caster.side && u.id !== caster.id &&
    u.hp > 0 && dist(u, target) === 1);
  if (flanked && skill.dmg > 0) { parts.push(['flank', 2]); total += 2; }
  if (isEcho && skill.dmg > 0) { parts.push(['echo amplification', 2]); total += 2; }
  // Terrain prices the hit AND the echo. Wet Shallows: Burn steams,
  // Shock conducts, +4 either way. Bell/Choir/Storm tiles amplify an
  // echo landing on them. Full cover (Forest/Ruins) is -3 against an
  // order but HALVES an echo. A Hush tile fizzles an echo to 0.
  const tt = terrainAt(st, target.x, target.y);
  if (tt.name === 'Shallows' && skill.dmg > 0 && skill.status === 'Burn') {
    parts.push(['wet steam', 4]); total += 4;
  } else if (tt.name === 'Shallows' && skill.dmg > 0 && skill.status === 'Shock') {
    parts.push(['wet conduct', 4]); total += 4;
  }
  if (isEcho && tt.echoBonus && skill.dmg > 0) {
    parts.push([tt.name.toLowerCase() + ' echo', tt.echoBonus]); total += tt.echoBonus;
  }
  const cover = tt.cover;
  if (isEcho && cover >= 3 && skill.dmg > 0) {
    const halved = Math.ceil(total / 2);
    parts.push(['full cover halves echo', halved - total]); total = halved;
  } else if (cover && skill.dmg > 0) {
    parts.push([cover >= 3 ? 'full cover' : 'cover', -cover]); total -= cover;
  }
  if (isEcho && tt.name === 'Hush Tiles' && skill.dmg > 0) {
    parts.push(['hush tile: echo fizzles', -total]); total = 0;
  }
  let combo = null;
  if (target.statuses.length && skill.dmg > 0) {
    combo = comboFor(target.statuses[0], skill.status);
    if (combo) { parts.push([combo.name, combo.bonus]); total += combo.bonus; }
  }
  return { total: Math.max(0, total), parts, combo,
    kills: skill.dmg > 0 && total >= target.hp, hpAfter: target.hp - total };
}

// Full priced forecast of the selected order AND its echo, two turns out.
function orderForecast(st) {
  const caster = byId(st, st.selected);
  if (!caster) return null;
  const skills = SKILLS.filter(s => s.classId === caster.classId);
  const skill = skills[st.skillIdx % skills.length];
  const aim = st.aim || { x: caster.x + 2, y: caster.y };
  const tiles = shapeTiles(skill.shape, aim.x, aim.y);
  const hits = tiles.map(t => unitAt(st, t.x, t.y)).filter(Boolean)
    .map(u => ({ unit: u, ...forecastHit(st, caster, skill, u) }));
  // The echo: same vector from the caster's tile two turns from now.
  // Priced as if the caster holds position — the ghost preview.
  const echoAim = { x: caster.x + (aim.x - caster.x), y: caster.y + (aim.y - caster.y) };
  const echoTiles = shapeTiles(skill.shape, echoAim.x, echoAim.y);
  const echoHits = echoTiles.map(t => unitAt(st, t.x, t.y)).filter(Boolean)
    .map(u => ({ unit: u, ...forecastHit(st, caster, skill, u, true) }));
  return { caster, skill, aim, tiles, hits, echoAim, echoTiles, echoHits,
    inRange: dist(caster, aim) <= skill.range };
}

// Ghost tiles for every pending echo, from each unit's current tile.
function echoGhosts(st) {
  const out = [];
  for (const e of st.echoes) {
    if (e.cancelled) continue;
    const u = byId(st, e.unitId);
    if (!u || u.hp <= 0) continue;
    const skill = SKILLS.find(s => s.name === e.skill) ||
      { shape: 'cross', dmg: 10, status: 'Shock' };
    const cx = u.x + e.dx, cy = u.y + e.dy;
    for (const t of shapeTiles(skill.shape, cx, cy)) {
      const victim = unitAt(st, t.x, t.y);
      out.push({ ...t, echo: e, friendly: !!(victim && victim.side === e.side) });
    }
  }
  return out;
}

// Standing on a tile is a status: wet/ember/frost/thorn/salt tiles mark
// whoever enters (or is pushed in), and combos read those marks.
function applyTerrainEntry(st, u) {
  const mark = { 'Shallows': 'Soak', 'Ember Field': 'Burn',
    'Frost Shelf': 'Chill', 'Thorn Patch': 'Bleed', 'Salt Flat': 'Blind' }[
    terrainAt(st, u.x, u.y).name];
  if (mark && !u.statuses.includes(mark)) {
    u.statuses.push(mark);
    st.log.push(u.name + ' enters ' + terrainAt(st, u.x, u.y).name +
      ' \u2014 ' + mark + '. Terrain reprices the next echo on them.');
  }
  return mark || null;
}

// What would this echo cost the target if it stood on terrain idx?
// The cover strip prices Joss's neighbouring tiles with this, live.
function echoPriceOnTerrain(st, caster, skill, target, terrainIdx) {
  const keep = st.terrain[target.y][target.x];
  st.terrain[target.y][target.x] = terrainIdx;
  const f = forecastHit(st, caster, skill, target, true);
  st.terrain[target.y][target.x] = keep;
  return f;
}

function applyHit(st, source, skill, target, isEcho) {
  const f = forecastHit(st, source, skill, target, isEcho);
  if (isEcho && f.total === 0 && skill.dmg > 0 &&
      terrainAt(st, target.x, target.y).name === 'Hush Tiles') {
    st.log.push('ECHO: ' + skill.name + ' fizzles on the Hush tile under ' +
      target.name + ' \u2014 0 HP. Silence is a tile you can stand on.');
    return f;
  }
  if (skill.dmg < 0) { // healing skill
    target.hp = Math.min(target.maxHp, target.hp - skill.dmg);
    st.log.push(target.name + ' healed ' + (-skill.dmg) + ' HP' + (isEcho ? ' (echo)' : ''));
    return f;
  }
  target.hp -= f.total;
  if (!target.statuses.includes(skill.status)) target.statuses.push(skill.status);
  if (isEcho && target.side === source.side) st.stats.friendlyHp += f.total;
  st.log.push((isEcho ? 'ECHO: ' : '') + source.name + '\u2019s ' + skill.name +
    ' hits ' + target.name + ' for ' + f.total + ' HP (' +
    f.parts.map(p => p[0] + ' ' + (p[1] >= 0 ? '+' : '') + p[1]).join(', ') + ')' +
    (target.hp <= 0 ? ' — KILL' : ', ' + target.hp + ' HP left'));
  if (f.combo) { st.stats.combos++; st.log.push('COMBO ' + f.combo.formula); }
  if (target.hp <= 0 && target.side === 'foe') st.stats.kills++;
  // Tide skills PUSH: shove the target 1 tile away from the caster.
  // The shove is the point \u2014 into Shallows to steam/conduct the echo,
  // into Forest to halve it, onto Hush to silence it.
  if (skill.status === 'Soak' && skill.dmg > 0 && target.hp > 0) {
    const adx = target.x - source.x, ady = target.y - source.y;
    const steps = Math.abs(adx) >= Math.abs(ady)
      ? [[Math.sign(adx), 0], [0, Math.sign(ady)]]
      : [[0, Math.sign(ady)], [Math.sign(adx), 0]];
    const step = steps.find(([sx, sy]) => (sx || sy) &&
      inBoard(target.x + sx, target.y + sy) &&
      !unitAt(st, target.x + sx, target.y + sy));
    if (step) {
      const px = target.x + step[0], py = target.y + step[1];
      target.x = px; target.y = py;
      st.log.push('PUSH: ' + target.name + ' shoved onto ' +
        terrainAt(st, px, py).name + ' (' + px + ',' + py + ').');
      applyTerrainEntry(st, target);
    }
  }
  return f;
}

// Give an order: it lands now, and an echo is queued for +2 turns.
function giveOrder(st) {
  const fc = orderForecast(st);
  if (!fc || fc.caster.acted || !fc.inRange) return false;
  for (const h of fc.hits) applyHit(st, fc.caster, fc.skill, h.unit, false);
  st.echoes.push({
    id: uid++, unitId: fc.caster.id, unitName: fc.caster.name,
    side: fc.caster.side, skill: fc.skill.name,
    dx: fc.aim.x - fc.caster.x, dy: fc.aim.y - fc.caster.y,
    dueIn: terrainAt(st, fc.caster.x, fc.caster.y).name === 'Echo Well'
      ? LAW.echoDelay - 1 : LAW.echoDelay, friendly: fc.echoHits.some(h => h.unit.side === fc.caster.side),
    note: 'echo of ' + fc.skill.name, cancelled: false,
  });
  fc.caster.acted = true;
  st.stats.orders++;
  st.log.push(fc.caster.name + ' ordered ' + fc.skill.name +
    '. It fires again in ' + LAW.echoDelay + ' turns, free, from wherever ' +
    fc.caster.name + ' then stands.');
  checkEnd(st);
  return true;
}

// Cancel one pending echo for exactly 9 HP, paid by its owner.
function cancelEcho(st, echoId) {
  const e = st.echoes.find(x => x.id === echoId && !x.cancelled);
  if (!e) return false;
  const owner = byId(st, e.unitId);
  if (!owner || owner.hp <= LAW.cancelCostHp) {
    st.log.push('Cannot cancel: ' + (owner ? owner.name : '?') +
      ' has ' + (owner ? owner.hp : 0) + ' HP, cancel costs ' + LAW.cancelCostHp + '.');
    return false;
  }
  owner.hp -= LAW.cancelCostHp;
  e.cancelled = true;
  st.stats.cancelled++;
  st.log.push(owner.name + ' pays ' + LAW.cancelCostHp + ' HP to cancel the ' +
    e.skill + ' echo. Silence, bought exact.');
  return true;
}

// Redirect one echo 90 degrees clockwise for 1 relic charge.
function redirectEcho(st, echoId) {
  const e = st.echoes.find(x => x.id === echoId && !x.cancelled);
  if (!e || st.relicCharges < LAW.redirectCost) return false;
  st.relicCharges -= LAW.redirectCost;
  const dx = e.dx; e.dx = -e.dy; e.dy = dx;
  e.note = 'redirected: now aims (' + e.dx + ',' + e.dy + ')';
  st.stats.redirected++;
  st.log.push(e.unitName + '\u2019s ' + e.skill + ' echo redirected for 1 relic charge (' +
    st.relicCharges + ' left).');
  return true;
}

// End the round: foes execute telegraphed intents exactly, echoes tick
// down, and every echo due fires from its unit's current tile —
// friendly fire included. Blind area spam echoes onto your own squad.
function endRound(st) {
  for (const foe of st.units.filter(u => u.side === 'foe' && u.hp > 0)) {
    if (!foe.intent) continue;
    const target = byId(st, foe.intent.targetId);
    if (target && target.hp > 0) {
      target.hp -= foe.intent.dmg;
      st.log.push(foe.name + ' executes intent: ' + foe.intent.text +
        ' for exactly ' + foe.intent.dmg + ' HP.');
    }
  }
  st.round++;
  const firing = [];
  for (const e of st.echoes) {
    if (e.cancelled) continue;
    e.dueIn--;
    if (e.dueIn <= 0) firing.push(e);
  }
  for (const e of firing) {
    const u = byId(st, e.unitId);
    st.echoes = st.echoes.filter(x => x !== e);
    if (!u || u.hp <= 0) { st.log.push('Echo of ' + e.skill + ' fizzles: ' + e.unitName + ' is down.'); continue; }
    const skill = SKILLS.find(s => s.name === e.skill) ||
      { name: e.skill, dmg: e.skill === 'Double Toll' ? 16 : 10,
        shape: 'cross', status: 'Shock' };
    // Mirror Sand reflects an echo landing on it: dx flips sign.
    let edx = e.dx;
    if (inBoard(u.x + e.dx, u.y + e.dy) &&
        terrainAt(st, u.x + e.dx, u.y + e.dy).name === 'Mirror Sand') {
      edx = -e.dx;
      st.log.push('ECHO: ' + e.skill + ' reflects off Mirror Sand.');
    }
    const tiles = shapeTiles(skill.shape, u.x + edx, u.y + e.dy);
    const victims = tiles.map(t => unitAt(st, t.x, t.y)).filter(Boolean);
    if (!victims.length) st.log.push('ECHO: ' + e.skill + ' lands on empty tiles. The law keeps its word.');
    for (const v of victims) applyHit(st, u, skill, v, true);
    st.stats.echoesFired++;
    if (u.boss) { // THE SECOND VOICE: its echoes fire twice
      st.log.push('THE SECOND VOICE speaks again: the echo fires a second time.');
      for (const v of victims) if (v.hp > 0) applyHit(st, u, skill, v, true);
    }
  }
  for (const u of st.units) { u.acted = false; u.moved = false; }
  checkEnd(st);
}

function checkEnd(st) {
  const heroes = st.units.filter(u => u.side === 'hero' && u.hp > 0);
  const foes = st.units.filter(u => u.side === 'foe' && u.hp > 0);
  if (!foes.length) { st.banner = 'BATTLE WON — every echo accounted for'; st.stats.battlesWon++; }
  else if (!heroes.length) st.banner = 'SQUAD LOST — your own echoes did it';
}

// Sheet 2 state: two rounds later. Mira cancelled for 9; the wet
// Hound steamed and died, Forest full cover saved the Knight at
// 13 HP, Joss stands at 24 HP on open ground.
function resolvedState() {
  const st = coverState();
  st.screen = 'resolved'; st.round = 8;
  const mira = st.units[0], joss = st.units[1];
  mira.hp = 18; // 27 - 9 cancel
  const repeater = st.units.find(u => u.name === 'Repeater');
  const hound = st.units.find(u => u.name === 'Hush Hound');
  const knight = st.units.find(u => u.name === 'Twice-Told Knight');
  repeater.hp = 0; hound.hp = 0; knight.hp = 13; // 26 - 13: Forest full cover saved him
  st.units.find(u => u.name === 'THE SECOND VOICE').hp = 58;
  st.echoes = st.echoes.filter(e => e.dueIn > 2);
  for (const e of st.echoes) e.dueIn -= 2;
  st.stats.cancelled++; st.stats.echoesFired += 2; st.stats.kills += 2;
  st.log = [
    'R6: Fireball 24 on wet Hound (14+2 high+4 steam+4 Steam Burst), 16 on Repeater. Both die.',
    'R6: Knight in Forest takes 13 (14+2 high-3 full cover): 26\u219213. Terrain saved him.',
    'R6: Mira pays 9 HP. Her Fireball echo is cancelled before it exists.',
    'R8: Joss stands on open meadow at 24 HP. The 18 HP echo never landed.',
    'Net of the decision: paid 9, saved 18, kept the flank. +9 HP, exact.',
  ];
  st.banner = 'ECHO CANCELLED';
  return st;
}

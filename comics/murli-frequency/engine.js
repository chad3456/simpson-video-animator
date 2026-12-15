/* The Murli Frequency: comic panel engine.
   Draws every character, set and prop as inline SVG, so new issues need only data (see issues.js). */
(() => {
const INK = '#161412';
let UID = 0;
const uid = p => p + (++UID);
const r1 = n => Math.round(n * 10) / 10;

/* ---------- cast ---------- */
const CAST = {
  partho: {skin:'#c98d5e', hair:'#1b1410', style:'messy', top:'#f07a28', pants:'#2f4a6d', shoes:'#ece6d6', build:'kid', glasses:1, hoodie:1},
  meera:  {skin:'#a8714a', hair:'#120d0b', style:'braid', top:'#1f8a83', pants:'#3a2f2a', shoes:'#ffb400', build:'kid', phones:1, def:'deadpan', jacket:1},
  sanju:  {skin:'#d9a273', hair:'#2a1c12', style:'cap', cap:'#e8432d', top:'#ffd23f', pants:'#45546b', shoes:'#ffffff', build:'small', tee:1},
  bhimu:  {skin:'#8d5a3b', hair:'#120d0b', style:'buzz', top:'#6b3fa0', pants:'#2b2b33', shoes:'#c9c9c9', build:'big', tee:1},
  gauri:  {skin:'#8d5a3b', hair:'#120d0b', style:'pigtails', top:'#ff7fa8', pants:'#8d5a3b', shoes:'#e8432d', build:'tiny', dress:1, tee:1},
  vasu:   {skin:'#c58a5c', hair:'#4b4642', style:'receding', top:'#e9dcc0', pants:'#e9dcc0', shoes:'#6b4a2f', build:'adult', kurta:1, stubble:1, shades:1},
  jaru:   {skin:'#7a4a30', hair:'#eeeae0', style:'old', top:'#3e6b80', pants:'#d9cfb8', shoes:'#5a3b22', build:'old', beard:1, pendant:1, vest:1},
  tandon: {skin:'#d6a27a', hair:'#111111', style:'slick', top:'#f4f4f0', pants:'#f4f4f0', shoes:'#111111', build:'adult', suit:1, tie:'#e8432d', def:'grin'},
  ira:    {skin:'#c08257', hair:'#1b1410', style:'bun', top:'#2c6e9e', pants:'#2b2b33', shoes:'#333333', build:'adult', glasses:1, jacket:1}
};
const BUILD = {
  kid:   {leg:110, torso:95, w:80, head:46},
  small: {leg:95,  torso:84, w:72, head:45},
  big:   {leg:116, torso:108, w:112, head:50},
  tiny:  {leg:70,  torso:70, w:58, head:40},
  adult: {leg:150, torso:125, w:92, head:42},
  old:   {leg:138, torso:118, w:82, head:40}
};

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
};
const st = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- faces ---------- */
function face(e, R, hy, look, c) {
  const ex = R * .36, ey = hy + R * .04, er = R * .19, my = hy + R * .52, by = hy - R * .26;
  const lk = (look || 0) * R * .07;
  const sk = c.skin;
  const eye = (x, r, pr, lid, dy = 0) => {
    let s = `<ellipse cx="${r1(x)}" cy="${r1(ey)}" rx="${r1(r * .82)}" ry="${r1(r)}" fill="#fff" ${st(2.5)}/>` +
      `<circle cx="${r1(x + lk)}" cy="${r1(ey + r * .12 + dy)}" r="${r1(pr)}" fill="${INK}"/>` +
      `<circle cx="${r1(x + lk - pr * .35)}" cy="${r1(ey + r * .12 + dy - pr * .35)}" r="${r1(pr * .3)}" fill="#fff"/>`;
    if (lid) {
      const ly = ey - r + 2 * r * lid;
      s += `<path d="M${r1(x - r)},${r1(ey - r - 2)} L${r1(x + r)},${r1(ey - r - 2)} L${r1(x + r)},${r1(ly)} L${r1(x - r)},${r1(ly)}Z" fill="${sk}"/>` +
        `<path d="M${r1(x - r * .9)},${r1(ly)} L${r1(x + r * .9)},${r1(ly)}" ${st(3)} fill="none"/>`;
    }
    return s;
  };
  const arcEye = (x, up = 1) => `<path d="M${r1(x - er)},${r1(ey + 2)} Q${r1(x)},${r1(ey - er * 1.3 * up)} ${r1(x + er)},${r1(ey + 2)}" fill="none" ${st(3.5)}/>`;
  const brow = (x, dIn, dOut, y = by) => {
    const s = x < 0 ? -1 : 1;
    return `<path d="M${r1(x - s * er * 1.1)},${r1(y + dIn)} L${r1(x + s * er * 1.1)},${r1(y + dOut)}" ${st(4)} fill="none"/>`;
  };
  const brows = (dIn, dOut) => brow(-ex, dIn, dOut) + brow(ex, dIn, dOut);
  const w = R * .3;
  let out = '';
  switch (e) {
    case 'happy':
      out = arcEye(-ex) + arcEye(ex) + brows(-4, -2) +
        `<path d="M${r1(-w * 1.2)},${r1(my - 4)} Q0,${r1(my + R * .42)} ${r1(w * 1.2)},${r1(my - 4)}Z" fill="#7a1f1f" ${st(3)}/>` +
        `<ellipse cx="${r1(-ex - 4)}" cy="${r1(ey + er * 1.6)}" rx="7" ry="4" fill="#e8432d" opacity=".35"/><ellipse cx="${r1(ex + 4)}" cy="${r1(ey + er * 1.6)}" rx="7" ry="4" fill="#e8432d" opacity=".35"/>`;
      break;
    case 'shock':
      out = eye(-ex, er * 1.3, er * .32) + eye(ex, er * 1.3, er * .32) + brows(-12, -10) +
        `<ellipse cx="0" cy="${r1(my + 3)}" rx="${r1(R * .14)}" ry="${r1(R * .2)}" fill="#5a1414" ${st(3)}/>`;
      break;
    case 'worry':
      out = eye(-ex, er, er * .5, 0, 1) + eye(ex, er, er * .5, 0, 1) + brows(-9, 1) +
        `<path d="M${r1(-w)},${r1(my)} Q${r1(-w / 2)},${r1(my - 5)} 0,${r1(my)} Q${r1(w / 2)},${r1(my + 5)} ${r1(w)},${r1(my)}" fill="none" ${st(3.5)}/>`;
      break;
    case 'angry':
      out = eye(-ex, er, er * .5, .35) + eye(ex, er, er * .5, .35) + brows(5, -6) +
        `<path d="M${r1(-w)},${r1(my + 5)} Q0,${r1(my - 7)} ${r1(w)},${r1(my + 5)}" fill="none" ${st(4)}/>`;
      break;
    case 'yell':
      out = eye(-ex, er, er * .45, .3) + eye(ex, er, er * .45, .3) + brows(6, -6) +
        `<path d="M${r1(-w * 1.2)},${r1(my - 6)} L${r1(w * 1.2)},${r1(my - 6)} Q${r1(w)},${r1(my + R * .45)} 0,${r1(my + R * .45)} Q${r1(-w)},${r1(my + R * .45)} ${r1(-w * 1.2)},${r1(my - 6)}Z" fill="#5a1414" ${st(3)}/>`;
      break;
    case 'smug':
      out = eye(-ex, er, er * .5, .45) + eye(ex, er, er * .5, .45) + brow(-ex, 0, 0) + brow(ex, -6, -12) +
        `<path d="M${r1(-w * .8)},${r1(my + 2)} Q${r1(w * .2)},${r1(my + 7)} ${r1(w)},${r1(my - 6)}" fill="none" ${st(3.5)}/>`;
      break;
    case 'sad':
      out = eye(-ex, er, er * .5, .15, 3) + eye(ex, er, er * .5, .15, 3) + brows(-9, 2) +
        `<path d="M${r1(-w * .8)},${r1(my + 5)} Q0,${r1(my - 4)} ${r1(w * .8)},${r1(my + 5)}" fill="none" ${st(3.5)}/>` +
        `<path d="M${r1(ex + er * .4)},${r1(ey + er)} q4,10 0,14 q-4,-4 0,-14Z" fill="#9fe3ff" ${st(1.5)}/>`;
      break;
    case 'deadpan':
      out = eye(-ex, er, er * .5, .5) + eye(ex, er, er * .5, .5) + brows(0, 0) +
        `<path d="M${r1(-w * .7)},${r1(my)} L${r1(w * .7)},${r1(my)}" ${st(3.5)}/>`;
      break;
    case 'grin':
      out = eye(-ex, er, er * .45) + eye(ex, er, er * .45) + brows(-3, -6) +
        `<path d="M${r1(-w * 1.4)},${r1(my - 6)} Q0,${r1(my + R * .36)} ${r1(w * 1.4)},${r1(my - 6)}Z" fill="#fff" ${st(3)}/>` +
        [-.7, -.25, .25, .7].map(f => `<path d="M${r1(w * f)},${r1(my - 5)} L${r1(w * f)},${r1(my + R * .18 * (1 - Math.abs(f) * .6))}" stroke="${INK}" stroke-width="1.5"/>`).join('');
      break;
    case 'calm':
      out = [-ex, ex].map(x => `<path d="M${r1(x - er)},${r1(ey)} Q${r1(x)},${r1(ey + er * .8)} ${r1(x + er)},${r1(ey)}" fill="none" ${st(3.5)}/>`).join('') + brows(-2, 0) +
        `<path d="M${r1(-w * .6)},${r1(my)} Q0,${r1(my + 6)} ${r1(w * .6)},${r1(my)}" fill="none" ${st(3)}/>`;
      break;
    case 'trance':
      out = [-ex, ex].map(x => `<ellipse cx="${r1(x)}" cy="${r1(ey)}" rx="${r1(er * .9)}" ry="${r1(er)}" fill="#8ff7ff" ${st(2.5)}/><ellipse cx="${r1(x)}" cy="${r1(ey)}" rx="${r1(er * 1.8)}" ry="${r1(er * 1.8)}" fill="#8ff7ff" opacity=".25"/>`).join('') +
        `<ellipse cx="0" cy="${r1(my + 2)}" rx="${r1(R * .08)}" ry="${r1(R * .1)}" fill="#5a1414"/>`;
      break;
    case 'think':
      out = eye(-ex, er, er * .5, .2) + eye(ex, er, er * .5, .2) + brow(-ex, 0, 0) + brow(ex, -6, -8) +
        `<path d="M${r1(-w * .5)},${r1(my + 2)} L${r1(w * .6)},${r1(my - 2)}" ${st(3.5)}/>`;
      lk;
      break;
    default:
      out = eye(-ex, er, er * .5) + eye(ex, er, er * .5) + brows(-2, 0) +
        `<path d="M${r1(-w * .7)},${r1(my)} Q0,${r1(my + 7)} ${r1(w * .7)},${r1(my)}" fill="none" ${st(3.5)}/>`;
  }
  // nose
  out = `<path d="M${r1(-2)},${r1(hy + R * .14)} Q${r1(5)},${r1(hy + R * .3)} ${r1(-3)},${r1(hy + R * .33)}" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` + out;
  return out;
}

/* ---------- hair (back layer and front layer) ---------- */
function hair(c, R, hy) {
  const H = c.hair, s = c.style;
  let back = '', front = '';
  const P = (d, f = H) => `<path d="${d}" fill="${f}" ${st(4)}/>`;
  if (s === 'messy') {
    front = P(`M${-R * 1.04},${hy + R * .15} Q${-R * 1.15},${hy - R * .9} ${-R * .35},${hy - R * 1.1} L${-R * .15},${hy - R * 1.38} L${R * .12},${hy - R * 1.08} L${R * .42},${hy - R * 1.3} L${R * .58},${hy - R * .98} Q${R * 1.18},${hy - R * .82} ${R * 1.04},${hy + R * .15} Q${R * .85},${hy - R * .4} ${R * .25},${hy - R * .5} L${R * .05},${hy - R * .3} L${-R * .2},${hy - R * .52} Q${-R * .85},${hy - R * .48} ${-R * 1.04},${hy + R * .15}Z`);
  } else if (s === 'braid') {
    back = [0, 1, 2, 3, 4].map(i => `<ellipse cx="${-R * .95 + i * 3}" cy="${hy + R * .45 + i * R * .34}" rx="${R * .2}" ry="${R * .22}" fill="${H}" ${st(3)}/>`).join('') +
      `<path d="M${-R * .86},${hy + R * 2.05} l-6,14 l14,0Z" fill="#ffb400" ${st(2)}/>`;
    front = P(`M${-R * 1.05},${hy + R * .3} Q${-R * 1.1},${hy - R * 1.12} 0,${hy - R * 1.12} Q${R * 1.1},${hy - R * 1.12} ${R * 1.05},${hy + R * .3} Q${R * .9},${hy - R * .55} ${R * .1},${hy - R * .66} L0,${hy - R * .5} L${-R * .1},${hy - R * .66} Q${-R * .9},${hy - R * .55} ${-R * 1.05},${hy + R * .3}Z`);
  } else if (s === 'cap') {
    front = P(`M${-R * .98},${hy - R * .05} L${-R * .98},${hy - R * .4} L${-R * .7},${hy - R * .45} Z`) +
      `<path d="M${-R * .9},${hy - R * .32} L${-R * 1.62},${hy - R * .2} L${-R * 1.58},${hy - R * .02} L${-R * .92},${hy - R * .08}Z" fill="${shade(c.cap, .8)}" ${st(3.5)}/>` +
      `<path d="M${-R * 1.03},${hy - R * .18} Q${-R * 1.02},${hy - R * 1.18} 0,${hy - R * 1.18} Q${R * 1.02},${hy - R * 1.18} ${R * 1.03},${hy - R * .18}Z" fill="${c.cap}" ${st(4)}/>` +
      `<path d="M${-R * 1.02},${hy - R * .3} L${R * 1.02},${hy - R * .3}" stroke="${INK}" stroke-width="3"/>` +
      `<circle cx="0" cy="${hy - R * 1.16}" r="5" fill="${c.cap}" ${st(2.5)}/>` +
      `<path d="M${R * .2},${hy - R * .75} q8,-10 16,0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>`;
  } else if (s === 'buzz') {
    front = P(`M${-R * 1.02},${hy - R * .02} Q${-R},${hy - R * 1.08} 0,${hy - R * 1.08} Q${R},${hy - R * 1.08} ${R * 1.02},${hy - R * .02} Q${R * .85},${hy - R * .58} 0,${hy - R * .62} Q${-R * .85},${hy - R * .58} ${-R * 1.02},${hy - R * .02}Z`);
  } else if (s === 'pigtails') {
    back = [-1, 1].map(k => `<circle cx="${k * R * 1.22}" cy="${hy - R * .2}" r="${R * .4}" fill="${H}" ${st(3.5)}/><circle cx="${k * R * .98}" cy="${hy - R * .3}" r="${R * .14}" fill="#ffd23f" ${st(2)}/>`).join('');
    front = P(`M${-R * 1.03},${hy + R * .05} Q${-R},${hy - R * 1.1} 0,${hy - R * 1.1} Q${R},${hy - R * 1.1} ${R * 1.03},${hy + R * .05} Q${R * .7},${hy - R * .4} ${R * .2},${hy - R * .55} Q0,${hy - R * .35} ${-R * .3},${hy - R * .55} Q${-R * .8},${hy - R * .4} ${-R * 1.03},${hy + R * .05}Z`);
  } else if (s === 'receding') {
    front = [-1, 1].map(k => P(`M${k * R * 1.03},${hy + R * .25} Q${k * R * 1.2},${hy - R * .7} ${k * R * .5},${hy - R * .95} Q${k * R * .75},${hy - R * .5} ${k * R * .78},${hy + R * .05}Z`)).join('') +
      `<path d="M${-R * .2},${hy - R * 1.02} q10,-10 22,-2 M${R * .05},${hy - R * 1.05} q8,-8 18,0" stroke="${H}" stroke-width="4" fill="none"/>`;
    if (c.shades) front += `<rect x="${-R * .78}" y="${hy - R * 1.02}" width="${R * .66}" height="${R * .3}" rx="8" fill="#1d1d1d" ${st(3)}/><rect x="${R * .12}" y="${hy - R * 1.02}" width="${R * .66}" height="${R * .3}" rx="8" fill="#1d1d1d" ${st(3)}/><path d="M${-R * .12},${hy - R * .9} L${R * .12},${hy - R * .9}" ${st(3)}/>`;
  } else if (s === 'old') {
    front = P(`M${-R * 1.08},${hy - R * .3} Q${-R * 1.2},${hy - R * 1.35} 0,${hy - R * 1.32} Q${R * 1.2},${hy - R * 1.35} ${R * 1.08},${hy - R * .3} Q0,${hy - R * .6} ${-R * 1.08},${hy - R * .3}Z`, '#d8492f') +
      `<path d="M${-R * .9},${hy - R * .75} Q0,${hy - R * 1.05} ${R * .9},${hy - R * .8} M${-R * .7},${hy - R * 1.05} Q0,${hy - R * .7} ${R},${hy - R * .55}" stroke="${INK}" stroke-width="2.5" fill="none"/>`;
  } else if (s === 'slick') {
    front = P(`M${-R * 1.03},${hy + R * .05} Q${-R * 1.12},${hy - R * 1.15} ${R * .15},${hy - R * 1.15} Q${R * 1.12},${hy - R * 1.05} ${R * 1.03},${hy + R * .05} Q${R * .92},${hy - R * .55} ${R * .15},${hy - R * .62} Q${-R * .55},${hy - R * .58} ${-R * 1.03},${hy + R * .05}Z`) +
      `<path d="M${-R * .5},${hy - R * .9} Q${R * .1},${hy - R * 1.08} ${R * .6},${hy - R * .85}" stroke="#fff" stroke-width="4" opacity=".5" fill="none"/>`;
  } else if (s === 'bun') {
    back = `<circle cx="0" cy="${hy - R * 1.15}" r="${R * .42}" fill="${H}" ${st(4)}/>`;
    front = P(`M${-R * 1.03},${hy + R * .1} Q${-R * 1.05},${hy - R * 1.1} 0,${hy - R * 1.1} Q${R * 1.05},${hy - R * 1.1} ${R * 1.03},${hy + R * .1} Q${R * .7},${hy - R * .6} 0,${hy - R * .65} Q${-R * .7},${hy - R * .6} ${-R * 1.03},${hy + R * .1}Z`);
  }
  return {back, front};
}

/* ---------- props ---------- */
const PROP = {
  phone: (x, y) => `<g transform="translate(${x},${y})"><rect x="-11" y="-20" width="22" height="38" rx="4" fill="#222" ${st(3)}/><rect x="-7" y="-15" width="14" height="26" fill="#7fe7ff"/><circle cx="4" cy="-11" r="3" fill="#e8432d"/></g>`,
  radio: (x, y) => `<g transform="translate(${x},${y})"><path d="M14,-18 L34,-70" ${st(3)}/><circle cx="34" cy="-70" r="4" fill="#e8432d" ${st(2)}/><rect x="-30" y="-20" width="60" height="38" rx="6" fill="#9aa8a3" ${st(3.5)}/><circle cx="-14" cy="-1" r="10" fill="#333" ${st(2)}/><rect x="2" y="-12" width="22" height="10" fill="#b8ff6a" ${st(2)}/><path d="M4,-7 l4,-3 l4,5 l4,-6 l4,4" stroke="#1c5a1c" stroke-width="1.5" fill="none"/></g>`,
  tiffin: (x, y) => `<g transform="translate(${x},${y})"><path d="M-20,-30 Q0,-58 20,-30" fill="none" ${st(3.5)}/>${[0, 1, 2].map(i => `<rect x="-22" y="${-30 + i * 15}" width="44" height="15" rx="3" fill="#d6dde0" ${st(3)}/>`).join('')}</g>`,
  feather: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s}) rotate(-20)"><ellipse cx="0" cy="-40" rx="34" ry="40" fill="#8ff7ff" opacity=".22"/><path d="M0,40 Q-4,-10 0,-75" fill="none" stroke="#d9c27a" stroke-width="3"/>${Array.from({length: 14}, (_, i) => `<path d="M0,${30 - i * 7} q-${12 + i % 3 * 2},-6 -${18 + i},-2 M0,${30 - i * 7} q${12 + i % 3 * 2},-6 ${18 + i},-2" stroke="#2fb38f" stroke-width="2" fill="none"/>`).join('')}<ellipse cx="0" cy="-58" rx="17" ry="21" fill="#1a9a7a" ${st(2.5)}/><ellipse cx="0" cy="-56" rx="11" ry="14" fill="#d9a53a"/><ellipse cx="0" cy="-54" rx="7" ry="9" fill="#1d5fa6"/><ellipse cx="0" cy="-53" rx="3.5" ry="5" fill="#0b1f3a"/></g>`,
  flute: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s}) rotate(-25)"><rect x="-70" y="-6" width="140" height="12" rx="6" fill="#c99a4e" ${st(3)}/>${[-40, -25, -10, 5, 20, 35].map(h => `<circle cx="${h}" cy="0" r="2.6" fill="${INK}"/>`).join('')}<rect x="-58" y="-7" width="6" height="14" fill="#e8432d"/><rect x="50" y="-7" width="6" height="14" fill="#e8432d"/></g>`,
  torch: (x, y) => `<g transform="translate(${x},${y})"><path d="M14,-6 L420,-120 L420,110 L14,6Z" fill="#fff6b0" opacity=".22"/><rect x="-22" y="-8" width="36" height="16" rx="3" fill="#333" ${st(3)}/><rect x="12" y="-11" width="8" height="22" fill="#ffe680" ${st(2.5)}/></g>`,
  notebook: (x, y) => `<g transform="translate(${x},${y}) rotate(-8)"><path d="M-36,-24 L0,-18 L36,-24 L36,22 L0,28 L-36,22Z" fill="#fffdf2" ${st(3)}/><path d="M0,-18 L0,28" ${st(2)}/>${[0, 1, 2].map(i => `<path d="M-30,${-10 + i * 9} L-6,${-6 + i * 9} M6,${-6 + i * 9} L30,${-10 + i * 9}" stroke="#7aa7d8" stroke-width="1.5"/>`).join('')}</g>`,
  ladle: (x, y) => `<g transform="translate(${x},${y}) rotate(-40)"><rect x="-4" y="-70" width="8" height="70" fill="#bfc6c9" ${st(2.5)}/><path d="M-18,-70 Q0,-100 18,-70Z" fill="#bfc6c9" ${st(3)}/></g>`,
  drone: (x, y) => `<g transform="translate(${x},${y})"><rect x="-26" y="-12" width="52" height="24" rx="8" fill="#ffb400" ${st(3)}/><circle cx="0" cy="0" r="7" fill="#7fe7ff" ${st(2)}/><path d="M-26,0 L-42,-6 M26,0 L42,-6" ${st(3)}/><ellipse cx="-44" cy="-8" rx="14" ry="3" fill="#ddd" ${st(2)}/><ellipse cx="44" cy="-8" rx="14" ry="3" fill="#ddd" ${st(2)}/></g>`,
  chai: (x, y) => `<g transform="translate(${x},${y})"><path d="M-10,-16 L10,-16 L8,10 L-8,10Z" fill="#c9844a" stroke="${INK}" stroke-width="2.5"/><path d="M-10,-16 L10,-16 L9,-8 L-9,-8Z" fill="#fff" opacity=".35"/><path d="M-2,-24 q4,-6 0,-12 M4,-26 q4,-6 0,-12" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/></g>`,
  arrow: (x, y) => `<g transform="translate(${x},${y}) rotate(-30)"><path d="M-60,0 L50,0" ${st(4)}/><path d="M50,-9 L68,0 L50,9Z" fill="#9aa1a6" ${st(2.5)}/><path d="M-60,0 l-10,-8 M-60,0 l-10,8 M-50,0 l-10,-8 M-50,0 l-10,8" stroke="#e8432d" stroke-width="3"/></g>`,
  bow: (x, y) => `<g transform="translate(${x},${y})"><path d="M0,-80 Q40,0 0,80" fill="none" stroke="#8a5a2b" stroke-width="7"/><path d="M0,-80 Q40,0 0,80" fill="none" ${st(2)}/><path d="M0,-80 L0,80" stroke="#ddd" stroke-width="1.5"/></g>`
};

/* ---------- figure ---------- */
function fig(k, o = {}) {
  const c = CAST[k];
  if (!c) return '';
  const b = BUILD[c.build];
  const e = o.e || c.def || 'neutral', p = o.p || 'down';
  const L = b.leg, T = b.torso, W = b.w, R = b.head;
  const hipY = -L, shY = -L - T + 6, neckY = -L - T, hy = neckY - R + 8;
  const id = uid('f');
  const dk = shade(c.top, .78);
  let s = `<ellipse cx="0" cy="3" rx="${W * .75}" ry="9" fill="#000" opacity=".28"/>`;
  // legs
  const lw = W * .28, lx = W * .3;
  if (c.dress) {
    s += [-1, 1].map(k2 => `<rect x="${k2 * lx * .6 - lw * .3}" y="${hipY}" width="${lw * .6}" height="${L - 6}" fill="${c.skin}" ${st(3.5)}/>`).join('');
  } else if (k === 'jaru') {
    s += `<path d="M${-W * .48},${hipY} L${-W * .55},-8 L${-3},-8 L0,${hipY + 40} L3,-8 L${W * .55},-8 L${W * .48},${hipY}Z" fill="${c.pants}" ${st(4)}/><path d="M${-W * .3},${hipY + 30} L${-W * .35},-10 M${W * .25},${hipY + 25} L${W * .3},-10" stroke="${shade(c.pants, .8)}" stroke-width="3"/>`;
  } else {
    s += [-1, 1].map(k2 => `<rect x="${k2 > 0 ? lx - lw : -lx}" y="${hipY - 4}" width="${lw}" height="${L - 4}" fill="${c.pants}" ${st(4)}/>`).join('') +
      `<rect x="${lx - lw * .45}" y="${hipY}" width="${lw * .45}" height="${L - 8}" fill="#000" opacity=".15"/>`;
  }
  s += [-1, 1].map(k2 => `<ellipse cx="${k2 * (lx - lw / 2) + k2 * 5}" cy="-5" rx="${lw * .78}" ry="10" fill="${c.shoes}" ${st(3.5)}/>`).join('');
  // back hair (braid, pigtails, bun)
  const hr = hair(c, R, hy);
  // torso
  const tb = c.kurta ? hipY + 48 : c.dress ? hipY + 26 : c.suit ? hipY + 18 : hipY + 6;
  const tw = c.dress ? W * .62 : W / 2;
  const torso = `M${-W / 2 + 2},${tb} L${-tw},${tb} ${c.dress ? `L${-W * .36},${shY + 18}` : `L${-W / 2},${shY + 16}`} Q${-W / 2},${shY} ${-W / 2 + 18},${shY} L${W / 2 - 18},${shY} Q${W / 2},${shY} ${c.dress ? `${W * .36},${shY + 18}` : `${W / 2},${shY + 16}`} L${tw},${tb}Z`;
  s += `<clipPath id="${id}t"><path d="${torso}"/></clipPath>`;
  s += `<path d="${torso}" fill="${c.top}" ${st(4)}/>`;
  s += `<g clip-path="url(#${id}t)"><rect x="${W * .18}" y="${shY - 10}" width="${W}" height="${T + 80}" fill="#000" opacity=".16"/><rect x="${-W}" y="${shY - 10}" width="${W * .55}" height="${T + 80}" fill="#fff" opacity=".1"/>`;
  if (c.hoodie) s += `<path d="M${-W * .28},${hipY - 34} L${W * .28},${hipY - 34} L${W * .22},${hipY - 4} L${-W * .22},${hipY - 4}Z" fill="${dk}" ${st(3)}/><path d="M-8,${shY + 4} L-10,${shY + 40} M8,${shY + 4} L10,${shY + 40}" stroke="#fff" stroke-width="3"/>`;
  if (c.jacket) s += `<path d="M0,${shY} L0,${tb}" ${st(3)}/><path d="M-14,${shY} L0,${shY + 30} L14,${shY}" fill="#fff" ${st(3)}/>`;
  if (c.kurta) s += `<path d="M0,${shY} L0,${shY + 52}" ${st(2.5)}/>${[0, 1, 2].map(i => `<circle cx="0" cy="${shY + 14 + i * 14}" r="2.5" fill="${INK}"/>`).join('')}<path d="M${-W / 2},${tb - 8} L${W / 2},${tb - 8}" stroke="#c9b48a" stroke-width="3"/>`;
  if (c.suit) s += `<path d="M-10,${shY} L-26,${shY + 50} L-4,${shY + 70} M10,${shY} L26,${shY + 50} L4,${shY + 70}" fill="none" ${st(3)}/><path d="M-6,${shY + 4} L6,${shY + 4} L4,${shY + 60} L0,${shY + 68} L-4,${shY + 60}Z" fill="${c.tie}" ${st(2.5)}/>`;
  if (c.vest) s += `<path d="M${-W / 2},${shY + 10} L-6,${shY + 70} L-6,${tb} L${-W / 2},${tb}Z M${W / 2},${shY + 10} L6,${shY + 70} L6,${tb} L${W / 2},${tb}Z" fill="#6b4a2f" ${st(3)}/>`;
  if (k === 'sanju') s += `<circle cx="0" cy="${shY + 38}" r="15" fill="#e8432d" ${st(2.5)}/><path d="M-4,${shY + 30} L7,${shY + 38} L-4,${shY + 46}Z" fill="#fff"/>`;
  if (k === 'bhimu') s += `<path d="M-18,${shY + 46} Q0,${shY + 20} 18,${shY + 46}Z" fill="#ffb400" ${st(3)}/><circle cx="-4" cy="${shY + 38}" r="2" fill="${INK}"/><circle cx="6" cy="${shY + 40}" r="2" fill="${INK}"/>`;
  s += `</g>`;
  if (c.pendant) s += `<path d="M-14,${shY + 2} L0,${shY + 34} L14,${shY + 2}" fill="none" stroke="#5a3b22" stroke-width="2"/><path d="M0,${shY + 30} L-7,${shY + 44} L0,${shY + 54} L7,${shY + 44}Z" fill="#c8cfd2" ${st(2.5)}/>`;
  // neck
  s += `<rect x="${-R * .28}" y="${neckY - 12}" width="${R * .56}" height="20" fill="${c.skin}" ${st(3.5)}/>`;
  s += hr.back;
  // head
  s += `<clipPath id="${id}h"><ellipse cx="0" cy="${hy}" rx="${R}" ry="${R * 1.06}"/></clipPath>`;
  s += [-1, 1].map(k2 => `<circle cx="${k2 * R * .98}" cy="${hy + 6}" r="${R * .2}" fill="${c.skin}" ${st(3.5)}/>`).join('');
  s += `<ellipse cx="0" cy="${hy}" rx="${R}" ry="${R * 1.06}" fill="${c.skin}" ${st(4)}/>`;
  s += `<g clip-path="url(#${id}h)"><ellipse cx="${R * .95}" cy="${hy + R * .2}" rx="${R * .5}" ry="${R * 1.3}" fill="#000" opacity=".14"/>`;
  if (c.stubble) s += `<path d="M${-R},${hy + R * .3} Q0,${hy + R * 1.35} ${R},${hy + R * .3} L${R},${hy + R * 1.2} L${-R},${hy + R * 1.2}Z" fill="#3a2a20" opacity=".22"/>`;
  s += `</g>`;
  if (c.beard) s += `<path d="M${-R * .9},${hy + R * .2} Q${-R * .95},${hy + R * 1.55} 0,${hy + R * 1.75} Q${R * .95},${hy + R * 1.55} ${R * .9},${hy + R * .2} Q${R * .5},${hy + R * .78} 0,${hy + R * .72} Q${-R * .5},${hy + R * .78} ${-R * .9},${hy + R * .2}Z" fill="${c.hair}" ${st(3.5)}/>`;
  s += face(e, R, hy, o.look, c);
  if (c.beard) s += `<path d="M${-R * .45},${hy + R * .42} Q0,${hy + R * .3} ${R * .45},${hy + R * .42}" stroke="${c.hair}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  s += hr.front;
  if (c.glasses) s += [-1, 1].map(k2 => `<circle cx="${k2 * R * .36}" cy="${hy + R * .04}" r="${R * .27}" fill="#bfe9ff" fill-opacity=".18" ${st(3.5)}/>`).join('') + `<path d="M${-R * .1},${hy} L${R * .1},${hy}" ${st(3)}/>`;
  if (c.phones) s += `<path d="M${-R * 1.02},${hy} Q${-R * 1.1},${hy - R * 1.35} 0,${hy - R * 1.32} Q${R * 1.1},${hy - R * 1.35} ${R * 1.02},${hy}" fill="none" stroke="#ffb400" stroke-width="7"/><path d="M${-R * 1.02},${hy} Q${-R * 1.1},${hy - R * 1.35} 0,${hy - R * 1.32} Q${R * 1.1},${hy - R * 1.35} ${R * 1.02},${hy}" fill="none" stroke="${INK}" stroke-width="2"/>` + [-1, 1].map(k2 => `<rect x="${k2 * R * 1.02 - 10}" y="${hy - 16}" width="20" height="32" rx="8" fill="#ffb400" ${st(3)}/>`).join('');
  // arms
  const sx = W / 2 - 9, sy = shY + 12;
  const aw = c.build === 'big' ? 22 : c.build === 'tiny' ? 13 : c.build === 'adult' ? 17 : 16;
  const P = {
    down: [[-sx - 8, sy + 45, -sx - 6, hipY + 8], [sx + 8, sy + 45, sx + 6, hipY + 8]],
    wave: [[-sx - 8, sy + 45, -sx - 6, hipY + 8], [sx + 34, sy - 20, sx + 40, sy - 80]],
    point: [[-sx - 8, sy + 45, -sx - 6, hipY + 8], [sx + 40, sy + 4, sx + 85, sy - 6]],
    think: [[-sx - 8, sy + 45, -sx - 6, hipY + 8], [sx + 18, sy + 50, R * .3, hy + R * .85]],
    up: [[-sx - 34, sy - 20, -sx - 40, sy - 82], [sx + 34, sy - 20, sx + 40, sy - 82]],
    hips: [[-sx - 30, sy + 36, -sx + 2, hipY - 10], [sx + 30, sy + 36, sx - 2, hipY - 10]],
    hold: [[-sx - 10, sy + 50, -10, sy + 42], [sx + 10, sy + 50, 12, sy + 42]],
    shrug: [[-sx - 22, sy + 40, -sx - 44, sy + 6], [sx + 22, sy + 40, sx + 44, sy + 6]],
    face: [[-sx - 8, sy + 45, -sx - 6, hipY + 8], [sx + 14, sy + 44, R * .1, hy + R * .1]],
    reach: [[-sx - 40, sy + 2, -sx - 90, sy - 10], [sx + 40, sy + 4, sx + 88, sy - 8]],
    fist: [[-sx - 8, sy + 45, -sx - 6, hipY + 8], [sx + 30, sy + 10, sx + 26, sy - 46]],
    draw: [[-sx - 40, sy + 4, -sx - 92, sy - 4], [sx + 10, sy + 20, sx - 30, sy + 2]]
  }[p] || [];
  const skinArm = c.tee || c.dress;
  P.forEach(([ex, ey, hx, hy2]) => {
    const d = `M${sx * Math.sign(ex)},${sy} Q${ex},${ey} ${hx},${hy2}`;
    s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${aw + 8}" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${skinArm ? c.skin : c.top}" stroke-width="${aw}" stroke-linecap="round"/>`;
    if (skinArm) {
      const mx = sx * Math.sign(ex) * .55 + ex * .45, my = sy * .55 + ey * .45;
      s += `<path d="M${sx * Math.sign(ex)},${sy - 2} L${r1(mx)},${r1(my)}" stroke="${INK}" stroke-width="${aw + 12}" stroke-linecap="round"/><path d="M${sx * Math.sign(ex)},${sy - 2} L${r1(mx)},${r1(my)}" stroke="${c.top}" stroke-width="${aw + 5}" stroke-linecap="round"/>`;
    }
    s += `<circle cx="${hx}" cy="${hy2}" r="${aw * .62}" fill="${c.skin}" ${st(3)}/>`;
  });
  if (o.prop && PROP[o.prop]) {
    const hand = p === 'hold' ? [0, sy + 30] : P[1] ? [P[1][2], P[1][3]] : [sx, hipY];
    s += o.prop === 'feather' ? PROP.feather(r1(hand[0] + W * .55), r1(hand[1] + 10), .55) : PROP[o.prop](r1(hand[0]), r1(hand[1] - 4), 1);
  }
  const sc = o.s || 1, fx = o.f ? -1 : 1;
  const extra = o.glow ? `<ellipse cx="0" cy="${-L - T / 2}" rx="${W * 1.6}" ry="${(L + T + R * 2) * .75}" fill="url(#gl)" opacity=".9"/>` : '';
  return `<g transform="translate(${r1(o.x)},${r1(o.y)}) scale(${sc * fx},${sc})" ${o.ghost ? 'opacity=".55"' : ''}>${extra}${s}</g>`;
}
function figHeight(k) { const b = BUILD[CAST[k].build]; return b.leg + b.torso + b.head * 2.1; }

/* ---------- special art ---------- */
const ART = {
  glow: (x, y, s = 1, col = '#8ff7ff') => `<circle cx="${x}" cy="${y}" r="${140 * s}" fill="${col}" opacity=".12"/><circle cx="${x}" cy="${y}" r="${80 * s}" fill="${col}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${36 * s}" fill="${col}" opacity=".35"/>`,
  feather: (x, y, s = 1) => PROP.feather(x, y, s),
  flute: (x, y, s = 1) => PROP.flute(x, y, s),
  arrow: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${PROP.arrow(0, 0)}</g>`,
  bow: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s}) rotate(20)">${PROP.bow(0, 0)}</g>`,
  drone: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${PROP.drone(0, 0)}</g>`,
  radio: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${PROP.radio(0, 0)}</g>`,
  chai: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${PROP.chai(0, 0)}</g>`,
  notes: (x, y, s = 1, col = '#8ff7ff') => `<g transform="translate(${x},${y}) scale(${s})" fill="${col}" stroke="${col}">${[[0, 0, -10], [60, -40, 8], [120, -10, -4], [180, -60, 10], [240, -20, -6]].map(([a, b2, r]) => `<g transform="translate(${a},${b2}) rotate(${r})"><ellipse cx="0" cy="0" rx="10" ry="7" transform="rotate(-20)"/><path d="M9,-2 L9,-40 q10,6 14,14" fill="none" stroke-width="3"/></g>`).join('')}</g>`,
  rings: (x, y, s = 1, col = '#8ff7ff') => `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="${col}" stroke-width="4">${[30, 60, 95, 135].map((rr, i) => `<circle r="${rr}" opacity="${.8 - i * .18}"/>`).join('')}</g>`,
  serpent: (x, y, s = 1) => {
    const heads = [-120, -60, 0, 60, 120];
    return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-200,120 Q-80,40 0,90 Q90,140 200,80 L200,200 L-200,200Z" fill="#14081f"/>${heads.map((hx, i) => {
      const hy = -120 - (2 - Math.abs(i - 2)) * 40;
      return `<path d="M${hx * .4},110 Q${hx * .9},${hy + 120} ${hx},${hy + 30}" stroke="#14081f" stroke-width="34" fill="none" stroke-linecap="round"/><ellipse cx="${hx}" cy="${hy}" rx="38" ry="46" fill="#1d0c2c" stroke="#5c2a7a" stroke-width="3"/><path d="M${hx - 30},${hy - 10} Q${hx},${hy - 60} ${hx + 30},${hy - 10}" fill="#2a1240"/><ellipse cx="${hx - 12}" cy="${hy + 4}" rx="7" ry="4" fill="#ff3b6b"/><ellipse cx="${hx + 12}" cy="${hy + 4}" rx="7" ry="4" fill="#ff3b6b"/><circle cx="${hx - 12}" cy="${hy + 4}" r="14" fill="#ff3b6b" opacity=".2"/><circle cx="${hx + 12}" cy="${hy + 4}" r="14" fill="#ff3b6b" opacity=".2"/>`;
    }).join('')}</g>`;
  },
  /* Krishna is only ever drawn as a silhouette, from behind or in profile, never with a face. */
  krishna: (x, y, s = 1, v = 'stand') => {
    const body = v === 'rest'
      ? `<path d="M-6,-8 L118,-14 Q132,-14 134,-4 L134,4 L-6,8Z" fill="#0d1838"/><ellipse cx="140" cy="-6" rx="12" ry="8" fill="#0d1838"/><path d="M14,-16 L62,-62 L96,-10" stroke="#0d1838" stroke-width="20" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M-30,4 L-34,-90 Q-36,-124 -8,-130 Q20,-126 20,-94 L26,-10Z" fill="#0d1838"/><circle cx="-8" cy="-150" r="21" fill="#0d1838"/><path d="M-50,-42 L60,-62" stroke="#d9a53a" stroke-width="6" stroke-linecap="round"/><path d="M-4,-170 q-4,-30 12,-52" stroke="#2fb38f" stroke-width="4" fill="none"/><ellipse cx="10" cy="-228" rx="9" ry="12" fill="#1a9a7a"/><ellipse cx="10" cy="-227" rx="5" ry="7" fill="#d9a53a"/><ellipse cx="10" cy="-226" rx="2.5" ry="3.5" fill="#1d5fa6"/>`
      : `<path d="M-34,0 L-24,-130 Q-40,-170 -30,-200 Q-24,-226 0,-232 Q-6,-250 4,-268 Q24,-286 40,-270 Q52,-252 40,-236 Q54,-226 50,-200 Q58,-170 36,-130 L44,0Z" fill="#0d1838"/><path d="M-30,-196 L-120,-214" stroke="#0d1838" stroke-width="16" stroke-linecap="round"/><path d="M40,-196 Q0,-190 -30,-214" stroke="#0d1838" stroke-width="14" stroke-linecap="round" fill="none"/><rect x="-150" y="-222" width="150" height="8" rx="4" fill="#d9a53a" transform="rotate(-4 -75 -218)"/><path d="M22,-282 q-6,-40 14,-70" stroke="#2fb38f" stroke-width="4" fill="none"/><ellipse cx="38" cy="-356" rx="11" ry="14" fill="#1a9a7a"/><ellipse cx="38" cy="-355" rx="7" ry="9" fill="#d9a53a"/><ellipse cx="38" cy="-354" rx="3.5" ry="4.5" fill="#1d5fa6"/><path d="M-28,-60 Q6,-80 40,-60" stroke="#d9a53a" stroke-width="5" fill="none"/>`;
    const teach = `<path d="M-34,0 L-24,-130 Q-40,-170 -30,-200 Q-24,-226 0,-232 Q-6,-250 4,-268 Q24,-286 40,-270 Q52,-252 40,-236 Q54,-226 50,-200 Q58,-170 36,-130 L44,0Z" fill="#0d1838"/><path d="M-26,-200 Q-70,-190 -96,-236" stroke="#0d1838" stroke-width="15" stroke-linecap="round" fill="none"/><ellipse cx="-100" cy="-250" rx="11" ry="16" fill="#0d1838"/><path d="M44,-196 Q60,-150 52,-120" stroke="#0d1838" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M22,-282 q-6,-40 14,-70" stroke="#2fb38f" stroke-width="4" fill="none"/><ellipse cx="38" cy="-356" rx="11" ry="14" fill="#1a9a7a"/><ellipse cx="38" cy="-355" rx="7" ry="9" fill="#d9a53a"/><ellipse cx="38" cy="-354" rx="3.5" ry="4.5" fill="#1d5fa6"/><path d="M-28,-60 Q6,-80 40,-60" stroke="#d9a53a" stroke-width="5" fill="none"/>`;
    return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="-140" rx="200" ry="200" fill="#8ff7ff" opacity=".08"/>${v === 'teach' ? teach : body}</g>`;
  },
  arjuna: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-120,0 L120,0 L104,-70 L-104,-70Z" fill="#3a2414" stroke="#d9a53a" stroke-width="3"/><circle cx="-80" cy="0" r="40" fill="none" stroke="#3a2414" stroke-width="12"/><circle cx="80" cy="0" r="40" fill="none" stroke="#3a2414" stroke-width="12"/><path d="M-30,-70 Q-40,-130 -10,-150 Q20,-160 30,-130 L40,-70Z" fill="#1a1410"/><circle cx="-4" cy="-176" r="24" fill="#1a1410" transform="rotate(20 -4 -176)"/><path d="M-20,-140 Q-60,-120 -50,-86" stroke="#1a1410" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M-130,-20 Q-40,-60 60,-10" fill="none" stroke="#1a1410" stroke-width="6"/><path d="M-130,-20 L60,-10" stroke="#666" stroke-width="1.5"/></g>`,
  jara: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,0 L-20,-120 Q-36,-160 -22,-190 Q-10,-212 10,-208 Q30,-200 26,-176 Q40,-150 24,-120 L34,0Z" fill="#1a1410"/><circle cx="4" cy="-222" r="22" fill="#1a1410"/><path d="M26,-170 L90,-176" stroke="#1a1410" stroke-width="14" stroke-linecap="round"/><path d="M90,-260 Q140,-176 90,-90" fill="none" stroke="#1a1410" stroke-width="7"/><path d="M90,-260 L90,-90" stroke="#555" stroke-width="2"/><path d="M-20,-176 L84,-178" stroke="#1a1410" stroke-width="12" stroke-linecap="round"/></g>`,
  deer: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="#6b4a2f" opacity=".7"><ellipse cx="0" cy="-60" rx="50" ry="22"/><path d="M-36,-46 L-40,0 M-20,-44 L-22,0 M24,-44 L26,0 M38,-46 L42,0" stroke="#6b4a2f" stroke-width="7"/><path d="M40,-72 L62,-110 L80,-106 L70,-90Z"/><path d="M66,-108 l-6,-22 m6,22 l12,-18" stroke="#6b4a2f" stroke-width="3" fill="none"/></g>`,
  dwarka: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" opacity=".85">${[[-260, 110, 90], [-150, 160, 120], [-30, 220, 150], [100, 150, 110], [210, 120, 85]].map(([dx, h, w]) => `<path d="M${dx - w / 2},0 L${dx - w / 2},${-h} Q${dx},${-h - w * .7} ${dx + w / 2},${-h} L${dx + w / 2},0Z" fill="#1c6c78" stroke="#0e3b43" stroke-width="3"/><path d="M${dx},${-h - w * .6} L${dx},${-h - w * .6 - 34}" stroke="#d9a53a" stroke-width="4"/><path d="M${dx},${-h - w * .6 - 34} l18,6 l-18,6Z" fill="#d9a53a"/>${[0, 1, 2].map(i => `<rect x="${dx - w / 4 + i * w / 6 - 6}" y="${-h + 30}" width="12" height="22" rx="6" fill="#0e3b43"/>`).join('')}`).join('')}<rect x="-330" y="-6" width="660" height="10" fill="#0e3b43"/></g>`,
  anchor: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-60,40 L-50,-70 Q0,-96 50,-70 L60,40Z" fill="#8c8a7f" ${st(4)}/><circle cx="0" cy="-48" r="12" fill="#3a3a34" ${st(3)}/><circle cx="-30" cy="20" r="9" fill="#3a3a34" ${st(3)}/><circle cx="30" cy="20" r="9" fill="#3a3a34" ${st(3)}/>${PROP.feather(0, 10, .38)}${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${-42 + i * 14},${-14} l0,${i % 2 ? 10 : 18}" stroke="#d9a53a" stroke-width="3"/>`).join('')}</g>`,
  platform: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M-80,0 L-60,-60 M80,0 L60,-60 M-30,0 L-24,-60 M30,0 L24,-60" stroke="#1b2328" stroke-width="7"/><rect x="-90" y="-80" width="180" height="24" fill="#1b2328"/><path d="M40,-80 L40,-170 L70,-80" stroke="#1b2328" stroke-width="6" fill="none"/><rect x="-70" y="-110" width="70" height="30" fill="#1b2328"/>${[-60, -40, -20, 20, 60].map(lx => `<circle cx="${lx}" cy="-68" r="3" fill="#ffb400"/>`).join('')}<circle cx="40" cy="-172" r="5" fill="#e8432d"/><circle cx="40" cy="-172" r="14" fill="#e8432d" opacity=".3"/><text x="-64" y="-90" fill="#ffb400" font-family="Bangers,Impact,sans-serif" font-size="16">KDR NEEL-7</text></g>`,
  tv: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-80" y="-120" width="160" height="120" rx="14" fill="#6b4a2f" ${st(4)}/><rect x="-66" y="-108" width="110" height="94" rx="10" fill="#0e3b43" ${st(3)}/><circle cx="62" cy="-90" r="6" fill="#ddd" ${st(2)}/><circle cx="62" cy="-66" r="6" fill="#ddd" ${st(2)}/>${ART.krishna(-10, -20, .26)}<text x="-58" y="-22" fill="#ffd23f" font-family="Bangers,Impact,sans-serif" font-size="14">LEELA AMRIT 1994</text></g>`,
  kakudmi: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="#2a1840"><path d="M-30,0 L-22,-130 Q-30,-170 -4,-176 Q18,-176 20,-150 L26,-130 L34,0Z"/><circle cx="2" cy="-194" r="20"/><path d="M-14,-212 L-8,-232 L2,-216 L12,-234 L18,-212Z" fill="#d9a53a"/><path d="M50,0 L58,-100 Q52,-130 70,-136 Q88,-136 90,-110 L98,0Z"/><circle cx="74" cy="-150" r="16"/></g>`,
  clock: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><circle r="60" fill="#fffdf2" ${st(4)}/>${Array.from({length: 12}, (_, i) => `<path d="M0,-50 L0,-42" ${st(3)} transform="rotate(${i * 30})"/>`).join('')}<path d="M0,0 L0,-36" ${st(5)}/><path d="M0,0 L26,10" ${st(4)}/><circle r="5" fill="${INK}"/></g>`,
  stars: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="#fff">${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 97) % 600 - 300}" cy="${(i * 53) % 300 - 150}" r="${i % 5 === 0 ? 2.5 : 1.2}" opacity="${.4 + (i % 4) * .15}"/>`).join('')}</g>`,
  galaxy: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="160" ry="54" fill="#ffd23f" opacity=".12"/><ellipse rx="100" ry="30" fill="#ffd23f" opacity=".2"/><ellipse rx="34" ry="14" fill="#fff6d0" opacity=".8"/><path d="M-150,10 Q-40,-60 60,-20 Q140,10 160,-10" stroke="#ff7fa8" stroke-width="3" fill="none" opacity=".5"/><path d="M150,-10 Q40,60 -60,20 Q-140,-10 -160,10" stroke="#8ff7ff" stroke-width="3" fill="none" opacity=".5"/></g>`,
  pestle: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s}) rotate(30)"><rect x="-12" y="-90" width="24" height="180" rx="12" fill="#5b6266" ${st(4)}/><rect x="-6" y="-80" width="6" height="150" fill="#fff" opacity=".2"/></g>`,
  wave: (x, y, s = 1, col = '#8ff7ff') => `<path transform="translate(${x},${y}) scale(${s})" d="M-300,0 ${Array.from({length: 24}, (_, i) => `Q${-300 + i * 25 + 12.5},${i % 2 ? 30 : -30} ${-300 + (i + 1) * 25},0`).join(' ')}" fill="none" stroke="${col}" stroke-width="5" opacity=".8"/>`,
  bubbles: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="none" stroke="#bff5ff" stroke-width="2.5" opacity=".7">${[[0, 0, 8], [14, -30, 5], [-6, -60, 10], [10, -96, 6], [-4, -130, 4]].map(([a, b2, rr]) => `<circle cx="${a}" cy="${b2}" r="${rr}"/>`).join('')}</g>`,
  silhouettes: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="#0b1a20">${[[-120, 1], [-40, 1.08], [40, 1.25], [120, .95]].map(([dx, k]) => `<g transform="translate(${dx},0) scale(${k})"><rect x="-20" y="-110" width="40" height="110" rx="6"/><rect x="-28" y="-200" width="56" height="96" rx="20"/><circle cx="0" cy="-238" r="40"/></g>`).join('')}</g>`,
  door: (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="0" rx="90" ry="40" fill="#ff3b6b" opacity=".25"/><ellipse cx="0" cy="0" rx="60" ry="24" fill="#2a0f2f" stroke="#ff3b6b" stroke-width="4"/><path d="M-50,-4 Q0,30 50,-4" stroke="#ff9ab6" stroke-width="2" fill="none"/></g>`,
  sign: (x, y, s = 1, txt = '') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-110" y="-30" width="220" height="50" fill="#ffd23f" ${st(4)}/><text x="0" y="4" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="22" fill="${INK}">${txt}</text></g>`
};

/* ---------- backgrounds ---------- */
function defs() {
  return `<defs><radialGradient id="gl"><stop offset="0" stop-color="#8ff7ff" stop-opacity=".6"/><stop offset="1" stop-color="#8ff7ff" stop-opacity="0"/></radialGradient>` +
    `<pattern id="ht" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.6" fill="#000" opacity=".22"/></pattern>` +
    `<pattern id="htw" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.8" fill="#fff" opacity=".18"/></pattern></defs>`;
}
const grad = (id, a, b, vertical = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const BG = {
  beach(W, o) {
    const g = uid('g'), night = o.t !== 'day', dusk = o.t === 'dusk';
    const sky = dusk ? ['#2a2c5e', '#f07a28'] : night ? ['#081a2c', '#1d4f63'] : ['#7fd0e8', '#fff1c2'];
    return `<defs>${grad(g + 's', ...sky)}${grad(g + 'w', night ? '#174c5a' : '#2aa3b3', night ? '#0a2630' : '#14707c')}</defs>` +
      `<rect width="${W}" height="500" fill="url(#${g}s)"/>` +
      (night ? ART.stars(W / 2, 100, W / 600) + `<circle cx="${W * .8}" cy="80" r="34" fill="#f4f1dc"/><circle cx="${W * .8 + 12}" cy="74" r="30" fill="#0d2438"/>` : `<circle cx="${W * .75}" cy="${dusk ? 250 : 90}" r="44" fill="#fff6c8"/>`) +
      `<rect y="250" width="${W}" height="140" fill="url(#${g}w)"/>` +
      Array.from({length: Math.ceil(W / 90)}, (_, i) => `<path d="M${i * 90 + 10},${280 + (i % 3) * 25} q20,-6 40,0" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>`).join('') +
      (o.lighthouse !== 0 ? `<g transform="translate(${W * .1},250)"><path d="M-10,0 L-6,-70 L6,-70 L10,0Z" fill="#f4f1dc" ${st(2)}/><rect x="-8" y="-82" width="16" height="12" fill="#e8432d" ${st(2)}/>${night ? `<path d="M0,-76 L180,-110 L180,-50Z" fill="#fff6b0" opacity=".2"/>` : ''}</g>` : '') +
      `<path d="M0,380 Q${W * .3},360 ${W * .55},376 T${W},366 L${W},500 L0,500Z" fill="${night ? '#5c5040' : '#e9cf98'}"/>` +
      `<path d="M0,392 Q${W * .3},372 ${W * .55},388 T${W},378" stroke="#fff" stroke-width="3" opacity=".4" fill="none"/>` +
      `<rect y="380" width="${W}" height="120" fill="url(#ht)" opacity=".6"/>`;
  },
  room(W, o) {
    const g = uid('g');
    return `<defs>${grad(g, '#3c5a73', '#2a3f52')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>` +
      `<rect x="${W * .62}" y="70" width="${Math.min(170, W * .3)}" height="150" fill="#0b1a2c" ${st(5)}/>${ART.stars(W * .62 + 80, 140, .25)}<path d="M${W * .62 + Math.min(170, W * .3) / 2},70 L${W * .62 + Math.min(170, W * .3) / 2},220" ${st(4)}/>` +
      `<rect x="${W * .08}" y="60" width="${Math.min(230, W * .45)}" height="170" fill="#c9a26b" ${st(4)}/>` +
      [[.1, 80, '#fffdf2'], [.2, 140, '#ffd23f'], [.3, 85, '#fffdf2'], [.15, 175, '#8ff7ff']].map(([fx, y, col]) => `<rect x="${W * fx}" y="${y}" width="46" height="36" fill="${col}" ${st(2)} transform="rotate(${(y % 7) - 3} ${W * fx} ${y})"/>`).join('') +
      `<path d="M${W * .12},98 L${W * .22},158 L${W * .32},103 L${W * .17},193" stroke="#e8432d" stroke-width="2.5" fill="none"/>` +
      `<rect y="330" width="${W}" height="170" fill="#7a5a3c"/><rect y="330" width="${W}" height="10" fill="#5a3f28"/><rect y="340" width="${W}" height="160" fill="url(#ht)"/>` +
      `<g transform="translate(${W * .85},330)"><path d="M-30,0 L-10,-60 L10,-60" ${st(4)} fill="none"/><path d="M0,-70 L28,-78 L24,-56Z" fill="#ffd23f" ${st(3)}/><circle cx="26" cy="-60" r="40" fill="#ffd23f" opacity=".18"/></g>`;
  },
  office(W, o) {
    return `<rect width="${W}" height="500" fill="#a7c4a0"/><rect width="${W}" height="500" fill="url(#ht)" opacity=".5"/>` +
      `<rect x="${W * .1}" y="40" width="${W * .3}" height="14" fill="#f4f4f0" ${st(3)}/><rect x="${W * .1 - 6}" y="52" width="${W * .3 + 12}" height="60" fill="#fff6b0" opacity=".25"/>` +
      `<g transform="translate(${W * .72},90)"><rect x="-80" y="-20" width="160" height="210" fill="#0e3b43" ${st(5)}/>${ART.krishna(0, 180, .48)}<text x="0" y="10" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="26" fill="#ffd23f">LEELA AMRIT</text><text x="0" y="180" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="15" fill="#fff">VASU KHANNA · 1994</text></g>` +
      `<g transform="translate(${W * .45},150)"><rect x="-56" y="-30" width="112" height="60" fill="#fffdf2" ${st(3)}/><text x="0" y="-4" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="13" fill="${INK}">KHANNA INSURANCE</text><text x="0" y="14" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="11" fill="#e8432d">& ASTROLOGY (ISH)</text></g>` +
      `<rect y="350" width="${W}" height="150" fill="#6b4a2f"/><rect y="350" width="${W}" height="14" fill="#8c6440" ${st(3)}/>` +
      [.3, .36, .42, .5].map((f, i) => ART.chai(W * f, 344, .9 - i * .05)).join('');
  },
  street(W, o) {
    const g = uid('g'), night = o.t === 'night';
    return `<defs>${grad(g, night ? '#0b1a2c' : '#f6c36b', night ? '#1d3a4a' : '#ffe9b8')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>` +
      Array.from({length: Math.ceil(W / 130) + 1}, (_, i) => {
        const x = i * 130 - 20, h = 180 + (i * 37) % 80, col = ['#e8432d', '#1f8a83', '#ffd23f', '#6b3fa0', '#f07a28'][i % 5];
        return `<rect x="${x}" y="${380 - h}" width="124" height="${h}" fill="${shade(col, night ? .45 : .95)}" ${st(4)}/><rect x="${x + 14}" y="${380 - h + 24}" width="34" height="34" fill="${night ? '#ffd27a' : '#2a3f52'}" ${st(3)}/><rect x="${x + 70}" y="${380 - h + 24}" width="34" height="34" fill="${night && i % 2 ? '#ffd27a' : '#2a3f52'}" ${st(3)}/><rect x="${x + 10}" y="300" width="104" height="80" fill="#9aa1a6" ${st(3)}/>${[0, 1, 2, 3, 4, 5].map(j => `<path d="M${x + 10},${310 + j * 12} L${x + 114},${310 + j * 12}" stroke="#5b6266" stroke-width="2"/>`).join('')}`;
      }).join('') +
      `<path d="M0,120 Q${W / 2},170 ${W},110" stroke="${INK}" stroke-width="2" fill="none"/><path d="M0,140 Q${W / 2},200 ${W},135" stroke="${INK}" stroke-width="2" fill="none"/>` +
      `<rect y="380" width="${W}" height="120" fill="${night ? '#2b2b33' : '#8c8a7f'}"/><rect y="380" width="${W}" height="120" fill="url(#ht)"/>` +
      (night ? `<g transform="translate(${W * .85},380)"><rect x="-4" y="-240" width="8" height="240" fill="#333"/><path d="M0,-240 L-30,-240" stroke="#333" stroke-width="6"/><circle cx="-34" cy="-236" r="8" fill="#ffd27a"/><path d="M-34,-230 L-110,0 L40,0Z" fill="#ffd27a" opacity=".14"/></g>` : '');
  },
  school(W) {
    return `<rect width="${W}" height="500" fill="#e9dcc0"/><rect y="0" width="${W}" height="40" fill="#1f8a83"/>` +
      `<rect x="${W * .08}" y="70" width="${W * .6}" height="220" fill="#24443a" ${st(6)}/><text x="${W * .12}" y="120" fill="#fffdf2" font-family="'Patrick Hand',cursive" font-size="24" opacity=".85">Ch 7: Waves &amp; Sound</text><text x="${W * .12}" y="160" fill="#fffdf2" font-family="'Patrick Hand',cursive" font-size="22" opacity=".75">v = f × λ</text>` +
      `<path d="M${W * .12},220 ${Array.from({length: 10}, (_, i) => `q12,${i % 2 ? 22 : -22} 24,0`).join(' ')}" stroke="#fffdf2" stroke-width="2.5" fill="none" opacity=".7"/>` +
      `<rect y="360" width="${W}" height="140" fill="#c9a26b"/><rect y="360" width="${W}" height="140" fill="url(#ht)"/>`;
  },
  boat(W, o) {
    const g = uid('g');
    return `<defs>${grad(g, '#06121f', '#123a4a')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>${ART.stars(W / 2, 90, W / 600)}` +
      `<rect y="230" width="${W}" height="270" fill="#0a2630"/>` + Array.from({length: Math.ceil(W / 70)}, (_, i) => `<path d="M${i * 70},${260 + (i % 4) * 30} q18,-8 36,0" stroke="#8ff7ff" stroke-width="2" opacity=".3" fill="none"/>`).join('') +
      `<path d="M${W * .02},380 L${W * .98},380 L${W * .9},470 L${W * .1},470Z" fill="#6b4a2f" ${st(5)}/><path d="M${W * .02},380 L${W * .98},380" stroke="#e8432d" stroke-width="10"/><path d="M${W * .02},380 L${W * .98},380" ${st(3)}/><rect y="470" width="${W}" height="30" fill="#0a2630"/>` +
      `<g transform="translate(${W * .1},380)"><path d="M0,0 L0,-50" ${st(3)}/><rect x="-10" y="-72" width="20" height="24" rx="4" fill="#ffd27a" ${st(3)}/><circle cx="0" cy="-60" r="50" fill="#ffd27a" opacity=".15"/></g>`;
  },
  under(W, o) {
    const g = uid('g');
    return `<defs>${grad(g, '#1a7f8e', '#06222b')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>` +
      Array.from({length: Math.ceil(W / 160)}, (_, i) => `<path d="M${i * 160 + 40},0 L${i * 160 + 90},0 L${i * 160 + 30},500 L${i * 160 - 20},500Z" fill="#bff5ff" opacity=".07"/>`).join('') +
      (o.city ? ART.dwarka(W / 2, 470, Math.min(1, W / 700)) : '') +
      `<path d="M0,460 Q${W * .25},430 ${W * .5},455 T${W},445 L${W},500 L0,500Z" fill="#0b2a2e"/>` +
      Array.from({length: Math.ceil(W / 100)}, (_, i) => ART.bubbles(i * 100 + 40, 400 - (i % 3) * 60, .6)).join('') +
      `<rect width="${W}" height="500" fill="url(#htw)" opacity=".25"/>`;
  },
  underside(W, o) {
    const g = uid('g');
    return `<defs>${grad(g, '#3a0f2f', '#0d0613')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>` +
      `<g transform="translate(${W / 2},30) scale(${Math.min(1, W / 700)},-1)" opacity=".6">${ART.dwarka(0, 0, 1).replace(/#1c6c78/g, '#3b1a3f').replace(/#0e3b43/g, '#1d0c2c')}</g>` +
      Array.from({length: Math.ceil(W / 18)}, (_, i) => `<circle cx="${(i * 47) % W}" cy="${(i * 83) % 500}" r="${1 + i % 3}" fill="#ff9ab6" opacity="${.2 + (i % 4) * .12}"/>`).join('') +
      `<path d="M0,430 Q${W * .3},400 ${W * .6},430 T${W},420 L${W},500 L0,500Z" fill="#14081f"/><rect width="${W}" height="500" fill="url(#htw)" opacity=".2"/>`;
  },
  flash(W, o) {
    const g = uid('g');
    return `<defs>${grad(g, o.t === 'night' ? '#0d1838' : '#3b2a5c', o.t === 'night' ? '#1d4f63' : '#d9a53a')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>` +
      `<circle cx="${W * .5}" cy="160" r="110" fill="#fff6d0" opacity=".14"/>` +
      `<path d="M0,410 Q${W * .5},380 ${W},410 L${W},500 L0,500Z" fill="#1a1410" opacity=".55"/>` +
      `<rect x="10" y="10" width="${W - 20}" height="480" fill="none" stroke="#d9a53a" stroke-width="3"/><rect x="18" y="18" width="${W - 36}" height="464" fill="none" stroke="#d9a53a" stroke-width="1.5" stroke-dasharray="2 6"/>` +
      Array.from({length: Math.ceil(W / 40)}, (_, i) => `<circle cx="${20 + i * 40}" cy="14" r="3" fill="#d9a53a"/><circle cx="${20 + i * 40}" cy="486" r="3" fill="#d9a53a"/>`).join('') +
      (o.tree ? `<g transform="translate(${W * .78},410)"><path d="M-16,0 Q-10,-120 0,-200 Q10,-120 16,0Z" fill="#1a1410"/><circle cx="-60" cy="-220" r="70" fill="#1f3a2a"/><circle cx="40" cy="-250" r="80" fill="#24443a"/><circle cx="-10" cy="-300" r="60" fill="#1f3a2a"/></g>` : '');
  },
  cosmos(W) {
    const g = uid('g');
    return `<defs>${grad(g, '#05030f', '#1b1140')}</defs><rect width="${W}" height="500" fill="url(#${g})"/>${ART.stars(W / 2, 250, W / 400)}${ART.stars(W / 2 + 40, 200, W / 500)}${ART.galaxy(W * .5, 230, W / 600)}`;
  },
  platform(W) {
    return `<rect width="${W}" height="500" fill="#20282d"/>` + Array.from({length: Math.ceil(W / 140)}, (_, i) => `<rect x="${i * 140 + 20}" y="60" width="110" height="80" fill="#0b1a20" ${st(4)}/><path d="M${i * 140 + 28},${110} ${Array.from({length: 8}, (_, j) => `l12,${(j + i) % 2 ? -18 : 18}`).join(' ')}" stroke="#b8ff6a" stroke-width="2" fill="none"/>`).join('') +
      `<rect y="0" width="${W}" height="18" fill="#ffb400"/>${Array.from({length: Math.ceil(W / 40)}, (_, i) => `<path d="M${i * 40},18 L${i * 40 + 20},0" stroke="${INK}" stroke-width="10"/>`).join('')}` +
      `<rect y="380" width="${W}" height="120" fill="#3a444a"/><rect y="380" width="${W}" height="120" fill="url(#ht)"/>`;
  },
  dark(W, o) {
    return `<rect width="${W}" height="500" fill="${o.col || '#0b1418'}"/><rect width="${W}" height="500" fill="url(#htw)" opacity=".15"/>`;
  },
  hospital(W) {
    return `<rect width="${W}" height="500" fill="#cfe6e2"/><rect x="${W * .55}" y="80" width="${W * .3}" height="140" fill="#9ed2e6" ${st(4)}/><rect y="340" width="${W}" height="160" fill="#e9eef0"/><rect x="${W * .05}" y="300" width="${W * .5}" height="70" fill="#fffdf2" ${st(4)}/><rect x="${W * .05}" y="290" width="70" height="30" rx="10" fill="#fff" ${st(3)}/>`;
  }
};

/* ---------- notebook doodles (explainer panels) ---------- */
const DOODLE = {
  wave: () => `<svg viewBox="0 0 320 120"><path d="M0,60 ${Array.from({length: 8}, (_, i) => `Q${i * 40 + 20},${i % 2 ? 110 : 10} ${i * 40 + 40},60`).join(' ')}" stroke="#1d5fa6" stroke-width="3" fill="none"/><path d="M0,60 L320,60" stroke="#999" stroke-dasharray="4 4"/><path d="M40,112 L120,112" stroke="#e8432d" stroke-width="2"/><text x="44" y="108" font-size="13" fill="#e8432d">one wobble</text></svg>`,
  om: () => `<svg viewBox="0 0 320 120"><text x="20" y="88" font-size="80" fill="#1d5fa6" font-family="'Tiro Devanagari Hindi',serif">ॐ</text>${[0, 1, 2, 3].map(i => `<g transform="translate(${130 + i * 46},60)"><circle r="18" fill="none" stroke="#1d5fa6" stroke-width="2"/><text y="44" text-anchor="middle" font-size="12" fill="#333">${['A', 'U', 'M', '…'][i]}</text><text y="5" text-anchor="middle" font-size="11" fill="#333">${['wake', 'dream', 'sleep', '4th'][i]}</text></g>`).join('')}</svg>`,
  tree: () => `<svg viewBox="0 0 320 140"><g font-size="11" fill="#333"><rect x="120" y="4" width="80" height="22" rx="4" fill="#fff" stroke="#333"/><text x="160" y="19" text-anchor="middle">go to sea?</text>${[[64, 'yes'], [256, 'no']].map(([x, t]) => `<path d="M160,26 L${x},54" stroke="#333"/><rect x="${x - 30}" y="54" width="60" height="20" rx="4" fill="#fff" stroke="#333"/><text x="${x}" y="68" text-anchor="middle">${t}</text>${[-20, 0, 20].map(d => `<path d="M${x},74 L${x + d * 1.6},100" stroke="#333"/><text x="${x + d * 1.6}" y="114" text-anchor="middle">${t === 'yes' ? ['shark?', 'cold', 'fame'][(d + 20) / 20] : ['guilt', 'safe', 'regret'][(d + 20) / 20]}</text><text x="${x + d * 1.6}" y="128" text-anchor="middle" fill="#e8432d">?</text>`).join('')}`).join('')}</g></svg>`,
  zones: () => `<svg viewBox="0 0 320 150">${[['sunlit', '0 to 200 m', '#7fd0e8'], ['twilight', 'to 1,000 m', '#2aa3b3'], ['midnight', 'to 4,000 m', '#14707c'], ['abyss', 'to 6,000 m', '#0e3b43'], ['hadal', 'trenches, 11,000 m', '#06121f']].map(([n, d, c], i) => `<rect x="0" y="${i * 30}" width="320" height="30" fill="${c}"/><text x="8" y="${i * 30 + 20}" font-size="13" fill="#fff">${n}</text><text x="312" y="${i * 30 + 20}" font-size="12" fill="#fff" text-anchor="end">${d}</text>`).join('')}</svg>`,
  layers: () => `<svg viewBox="0 0 320 150">${['Atala', 'Vitala', 'Sutala', 'Talatala', 'Mahatala', 'Rasatala', 'Patala'].map((n, i) => `<rect x="${i * 8}" y="${i * 21}" width="${320 - i * 16}" height="21" fill="${shade('#6b3fa0', 1 - i * .1)}" stroke="#fff" stroke-width="1"/><text x="160" y="${i * 21 + 15}" font-size="12" fill="#fff" text-anchor="middle">${n}</text>`).join('')}</svg>`,
  time: () => `<svg viewBox="0 0 320 120"><g font-size="12" fill="#333"><text x="0" y="16">Day of Brahma</text><rect x="0" y="22" width="305" height="16" fill="#d9a53a"/><text x="310" y="35" text-anchor="end" fill="#fff">4.32 bn yrs</text><text x="0" y="66">Age of Earth (science)</text><rect x="0" y="72" width="320" height="16" fill="#1d5fa6"/><text x="314" y="85" text-anchor="end" fill="#fff">4.54 bn yrs</text><text x="0" y="112" fill="#e8432d">Close, not the same. Rhyme, not proof.</text></g></svg>`,
  sea: () => `<svg viewBox="0 0 320 130"><g font-size="12" fill="#333"><path d="M0,10 L320,10" stroke="#1d5fa6" stroke-width="3"/><text x="4" y="26">sea level today</text><path d="M0,110 L320,110" stroke="#1d5fa6" stroke-width="2" stroke-dasharray="6 4"/><text x="4" y="104">sea level 20,000 years ago: about 120 m lower</text><path d="M260,12 L260,108" stroke="#e8432d" stroke-width="2"/><path d="M254,20 L260,10 L266,20" fill="none" stroke="#e8432d" stroke-width="2"/><text x="252" y="64" text-anchor="end" fill="#e8432d">+120 m</text></g></svg>`,
  guilt: () => `<svg viewBox="0 0 320 110"><g font-size="13" fill="#333"><rect x="0" y="10" width="140" height="40" rx="6" fill="#fff" stroke="#333"/><text x="70" y="28" text-anchor="middle">Guilt</text><text x="70" y="44" text-anchor="middle" font-size="11">"I did a bad thing"</text><rect x="180" y="10" width="140" height="40" rx="6" fill="#fff" stroke="#333"/><text x="250" y="28" text-anchor="middle">Shame</text><text x="250" y="44" text-anchor="middle" font-size="11">"I am a bad thing"</text><text x="70" y="80" text-anchor="middle" fill="#1f8a83">→ repair</text><text x="250" y="80" text-anchor="middle" fill="#e8432d">→ hide</text></g></svg>`,
  dial: () => `<svg viewBox="0 0 320 110"><g font-size="12" fill="#333"><path d="M30,100 Q160,-40 290,100" fill="none" stroke="#1d5fa6" stroke-width="3"/><text x="20" y="108">bored</text><text x="140" y="30">best work</text><text x="250" y="108">panic</text><circle cx="270" cy="72" r="7" fill="#e8432d"/><text x="232" y="62" fill="#e8432d">Partho</text></g></svg>`
};

/* ---------- panel renderer ---------- */
const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<i>$1</i>');

function panelSVG(p) {
  const span = p.s || 1, W = 400 * span;
  const z = p.z || 1;
  const tallest = Math.max(0, ...(p.cast || []).map(c => figHeight(c[0]) * ((c[4] || {}).s || 1)));
  const gy = z > 1 && tallest ? (p.top || 150) + tallest * z : 490;
  let s = `<svg viewBox="0 0 ${W} 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs()}`;
  s += (BG[p.bg] || BG.dark)(W, p);
  const art = p.art || [];
  art.filter(a => !a[5]).forEach(a => { s += ART[a[0]] ? ART[a[0]](W * a[1] / 100, a[2], a[3] || 1, a[4]) : ''; });
  (p.cast || []).forEach(c => {
    const [k, x, e, pose, o = {}] = c;
    s += fig(k, {x: W * x / 100, y: gy + (o.y || 0), e, p: pose, s: z * (o.s || 1), f: o.f, look: o.look, prop: o.prop, glow: o.glow, ghost: o.ghost});
  });
  art.filter(a => a[5]).forEach(a => { s += ART[a[0]] ? ART[a[0]](W * a[1] / 100, a[2], a[3] || 1, a[4]) : ''; });
  if (p.tint) s += `<rect width="${W}" height="500" fill="${p.tint}" opacity=".28"/>`;
  return s + '</svg>';
}

/* x position of a speaker in % of panel width; on phones wide panels are cropped to 5:4 */
function speakerX(p, who) {
  if (typeof who === 'number') return who;
  const c = (p.cast || []).find(c2 => c2[0] === who);
  return c ? c[1] : 50;
}
function cropX(p, x) {
  const span = p.s || 1;
  if (span === 1) return x;
  const vis = 625 / (400 * span);
  return Math.max(4, Math.min(96, 50 + (x - 50) / vis));
}

function renderPanel(p, names) {
  const span = p.s || 1;
  if (p.nb) return renderNotebook(p);
  let h = `<figure class="pn s${span}${p.flash ? ' fl' : ''}">${panelSVG(p)}<div class="bubs">`;
  if (p.cap) h += `<div class="cap">${fmt(p.cap)}</div>`;
  (p.b || []).forEach(b => {
    const [who, text, type = 'say'] = b;
    const x = Math.max(4, Math.min(96, speakerX(p, who)));
    const xm = cropX(p, x);
    if (type === 'chat') { h += `<div class="chat"><b>${esc(who)}</b> ${fmt(text)}</div>`; return; }
    const label = type === 'stream' ? '<span class="live">LIVE · 37 watching</span>' : '';
    const sk = type === 'sk' ? ` lang="sa"` : '';
    h += `<div class="bub ${type}" style="--x:${r1(x)}%;--xm:${r1(xm)}%"${sk}>${label}${fmt(text)}${names && typeof who === 'string' && !p.hideNames ? '' : ''}</div>`;
  });
  h += '</div>';
  if (p.cap2) h += `<div class="cap cap2">${fmt(p.cap2)}</div>`;
  (p.sfx ? [].concat(Array.isArray(p.sfx[0]) ? p.sfx : [p.sfx]) : []).forEach(([t, x, y, r = -8, col]) => {
    h += `<div class="sfx" style="left:${x}%;top:${y}%;transform:rotate(${r}deg);${col ? `color:${col}` : ''}">${esc(t)}</div>`;
  });
  return h + '</figure>';
}

function renderNotebook(p) {
  const n = p.nb;
  const verdict = n.v ? `<div class="stamp ${n.v}">${({proof: 'Proof', rhyme: 'Rhyme, not proof', both: 'Rhyme + proof', open: 'Open case'})[n.v]}</div>` : '';
  return `<figure class="pn s${p.s || 3} nb"><div class="nbh">${esc(n.who || "Partho's overthinking notebook")}</div><h4>${fmt(n.t)}</h4>` +
    (n.sk ? `<p class="skl" lang="sa">${esc(n.sk)}</p>` : '') +
    `<div class="nbc"><ul>${(n.l || []).map(l => `<li>${fmt(l)}</li>`).join('')}</ul>${n.d && DOODLE[n.d] ? `<div class="dd">${DOODLE[n.d]()}</div>` : ''}</div>` +
    (n.src ? `<p class="src">${fmt(n.src)}</p>` : '') + verdict + '</figure>';
}

function cover(issue, big) {
  const c = issue.cover;
  const p = Object.assign({s: big ? 3 : 1}, c);
  return panelSVG(p);
}

window.MF = {fig, panelSVG, renderPanel, cover, CAST, esc, fmt, figHeight};
})();

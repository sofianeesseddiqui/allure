/* Allure — démonstrations animées des exercices.
   Personnage : Gégé, mascotte maison (moustache et bandeau).
   Chaque exercice = deux poses (A et B) ; l'animation va de l'une à l'autre.
   Angles en degrés, 0 = vers la droite, 90 = vers le bas (repère SVG). */
(() => {
const L = { shin: 27, thigh: 27, torso: 36, uArm: 21, fArm: 20, neck: 5, head: 8, foot: 9 };
const GROUND = 123;
const rad = d => d * Math.PI / 180;
const v = (a, l) => [l * Math.cos(rad(a)), l * Math.sin(rad(a))];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const lerp = (a, b, t) => a + (b - a) * t;

/* Calcule les articulations d'une pose */
function joints(p) {
  let A, K, H;
  if (p.root === 'ankle') { A = p.r; K = sub(A, v(p.shin, L.shin)); H = sub(K, v(p.thigh, L.thigh)); }
  else { H = p.r; K = add(H, v(p.thigh, L.thigh)); A = add(K, v(p.shin, L.shin)); }
  const S = add(H, v(p.torso, L.torso));
  const N = add(S, v(p.torso, L.neck + L.head));
  const E = add(S, v(p.uArm, L.uArm)), W = add(E, v(p.fArm, L.fArm));
  const T = add(A, v(p.foot ?? 0, L.foot));
  const fK = add(H, v(p.fthigh ?? p.thigh, L.thigh)), fA = add(fK, v(p.fshin ?? p.shin, L.shin)), fT = add(fA, v(p.ffoot ?? p.foot ?? 0, L.foot));
  const fE = add(S, v(p.fuArm ?? p.uArm, L.uArm)), fW = add(fE, v(p.ffArm ?? p.fArm, L.fArm));
  // si les membres éloignés sont identiques, on les décale un peu pour la profondeur
  const same = p.fthigh == null && p.fshin == null;
  const sameA = p.fuArm == null && p.ffArm == null;
  const o = [-3, -2];
  return { A, K, H, S, N, E, W, T, torso: p.torso,
    fK: same ? add(K, o) : fK, fA: same ? add(A, o) : fA, fT: same ? add(T, o) : fT, fH: same ? add(H, o) : H,
    fE: sameA ? add(E, o) : fE, fW: sameA ? add(W, o) : fW, fS: sameA ? add(S, o) : S };
}
const KEYS = ['shin', 'thigh', 'torso', 'uArm', 'fArm', 'foot', 'fthigh', 'fshin', 'ffoot', 'fuArm', 'ffArm'];
function mix(a, b, t) {
  const p = { root: a.root, r: [lerp(a.r[0], b.r[0], t), lerp(a.r[1], b.r[1], t)] };
  for (const k of KEYS) if (a[k] != null || b[k] != null) {
    const x = a[k] ?? (k[0] === 'f' && k !== 'foot' ? a[k.slice(1).replace(/^./, c => c.toLowerCase())] : 0);
    const y = b[k] ?? (k[0] === 'f' && k !== 'foot' ? b[k.slice(1).replace(/^./, c => c.toLowerCase())] : 0);
    p[k] = lerp(x, y, t);
  }
  return p;
}

/* Matériel */
const C = { ink: 'var(--ink)', sub: 'var(--sub)', metal: 'light-dark(#8e8e93,#8e8e93)', pad: 'light-dark(#3a3a3c,#636366)', plate: 'light-dark(#1c1c1e,#d1d1d6)' };
const ln = (p, q, w, c, cap = 'round', op = 1) => `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" opacity="${op}"/>`;
const rect = (x, y, w, h, c, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const circ = (p, r, c, sw = 0, sc = 'none') => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${c}" stroke="${sc}" stroke-width="${sw}"/>`;
const dumbbell = (p) => rect(p[0] - 7, p[1] - 3, 14, 6, C.plate, 2) + rect(p[0] - 9, p[1] - 5, 4, 10, C.plate, 1.5) + rect(p[0] + 5, p[1] - 5, 4, 10, C.plate, 1.5);
const bench = (x1, x2, y) => rect(x1, y, x2 - x1, 6, C.pad, 3) + ln([x1 + 6, y + 6], [x1 + 6, GROUND], 3, C.metal) + ln([x2 - 6, y + 6], [x2 - 6, GROUND], 3, C.metal);
const pulley = (p, top) => ln(p, top, 1.5, C.metal) + circ(top, 4, 'none', 2, C.metal);

/* Bibliothèque */
const EX = {
  squat: { n: 'Squat', s: '3 × 15', root: 'ankle',
    A: { root: 'ankle', r: [100, 118], shin: 90, thigh: 90, torso: -90, uArm: 0, fArm: 0 },
    B: { root: 'ankle', r: [100, 118], shin: 115, thigh: 12, torso: -50, uArm: 0, fArm: 0 },
    tips: ['Pieds largeur d\'épaules, talons collés au sol', 'Descends comme pour t\'asseoir sur une chaise derrière toi', 'Genoux dans l\'axe des pieds, dos droit', 'Gégé conseille : si ta chaise invisible disparaît, c\'est que tu es trop bas'] },
  pompes: { n: 'Pompes', s: '3 × 10',
    A: { root: 'ankle', r: [40, 114], foot: 75, shin: 159, thigh: 159, torso: -21, uArm: 85, fArm: 85 },
    B: { root: 'ankle', r: [40, 114], foot: 75, shin: 172, thigh: 172, torso: -8, uArm: 160, fArm: 25 },
    tips: ['Mains sous les épaules, corps gainé comme une planche', 'Descends la poitrine près du sol, coudes à 45°', 'Trop dur : genoux au sol, même mouvement', 'Gégé garde les fesses alignées, pas en montagne'] },
  fentes: { n: 'Fentes', s: '3 × 12 par jambe',
    A: { root: 'hip', r: [98, 70], thigh: 58, shin: 75, fthigh: 113, fshin: 122, ffoot: 20, torso: -90, uArm: 95, fArm: 85 },
    B: { root: 'hip', r: [96, 88], thigh: 5, shin: 97, fthigh: 100, fshin: 195, ffoot: 45, torso: -90, uArm: 95, fArm: 85 },
    tips: ['Grand pas en avant, buste droit', 'Le genou arrière descend vers le sol sans le toucher', 'Le genou avant reste au-dessus de la cheville', 'Pousse sur le talon avant pour remonter'] },
  gainage: { n: 'Gainage', s: '3 × 45 s', period: 3.2,
    A: { root: 'ankle', r: [40, 116], foot: 80, shin: 168, thigh: 168, torso: -12, uArm: 90, fArm: 0 },
    B: { root: 'ankle', r: [40, 115], foot: 80, shin: 167, thigh: 167, torso: -13, uArm: 90, fArm: 0 },
    tips: ['Coudes sous les épaules, avant-bras au sol', 'Serre les fessiers et le ventre, ne creuse pas le dos', 'Respire calmement, regarde le sol', 'Gégé pense à autre chose pour faire passer les 45 secondes'] },
  couche: { n: 'Développé couché', s: '4 × 10',
    A: { root: 'hip', r: [90, 86], thigh: 11, shin: 90, torso: 180, uArm: -90, fArm: -90 },
    B: { root: 'hip', r: [90, 86], thigh: 11, shin: 90, torso: 180, uArm: 95, fArm: -80 },
    gear: (J) => bench(36, 100, 93), front: (J) => circ(J.W, 10, C.plate) + circ(J.W, 3, C.metal),
    tips: ['Omoplates serrées, pieds bien à plat', 'Descends la barre jusqu\'au milieu de la poitrine', 'Pousse en expirant, sans décoller les fesses', 'Commence léger : la barre seule pèse déjà 20 kg'] },
  tirage: { n: 'Tirage vertical', s: '4 × 10',
    A: { root: 'hip', r: [95, 91], thigh: 0, shin: 90, torso: -98, uArm: -80, fArm: -84 },
    B: { root: 'hip', r: [95, 91], thigh: 0, shin: 90, torso: -103, uArm: 112, fArm: -72 },
    gear: (J) => rect(80, 94, 34, 6, C.pad, 3) + ln([97, 100], [97, GROUND], 3, C.metal) + rect(108, 80, 22, 6, C.pad, 3) + pulley(J.W, [J.W[0], 6]),
    front: (J) => ln(add(J.W, [-9, 0]), add(J.W, [9, 0]), 3, C.plate),
    tips: ['Prise un peu plus large que les épaules', 'Tire la barre vers le haut de la poitrine', 'Pense à amener les coudes dans les poches', 'Remonte lentement, sans laisser tomber la charge'] },
  rowing: { n: 'Rowing assis', s: '3 × 12',
    A: { root: 'hip', r: [70, 100], thigh: -8, shin: 22, foot: -70, torso: -68, uArm: 4, fArm: 4 },
    B: { root: 'hip', r: [70, 100], thigh: -8, shin: 22, foot: -70, torso: -96, uArm: 150, fArm: 8 },
    gear: (J) => rect(50, 106, 36, 6, C.pad, 3) + ln([68, 112], [68, GROUND], 3, C.metal) + ln([130, 88], [130, 118], 4, C.pad) + pulley(J.W, [150, 104]),
    front: (J) => circ(J.W, 3, C.plate),
    tips: ['Dos droit, poitrine sortie', 'Tire la poignée vers le nombril', 'Serre les omoplates à la fin du mouvement', 'Le buste bouge peu : on rame, on ne fait pas de la balançoire'] },
  epaules: { n: 'Développé épaules', s: '3 × 10',
    A: { root: 'hip', r: [100, 92], thigh: 0, shin: 90, torso: -90, uArm: 20, fArm: -90 },
    B: { root: 'hip', r: [100, 92], thigh: 0, shin: 90, torso: -90, uArm: -84, fArm: -88 },
    gear: (J) => bench(80, 118, 99) + rect(84, 52, 6, 47, C.pad, 3), front: (J) => dumbbell(J.W),
    tips: ['Haltères à hauteur des oreilles au départ', 'Pousse vers le plafond sans cambrer', 'Ne verrouille pas complètement les coudes', 'Gégé respire : il souffle en poussant'] },
  curl: { n: 'Curl biceps', s: '3 × 12',
    A: { root: 'ankle', r: [100, 118], shin: 90, thigh: 90, torso: -90, uArm: 92, fArm: 85 },
    B: { root: 'ankle', r: [100, 118], shin: 90, thigh: 90, torso: -90, uArm: 95, fArm: -55 },
    front: (J) => dumbbell(J.W),
    tips: ['Coudes collés au corps, ils ne bougent pas', 'Monte en soufflant, redescends lentement', 'Pas d\'élan avec le dos', 'Le miroir n\'est pas obligatoire, mais Gégé le recommande'] },
  triceps: { n: 'Extension triceps poulie', s: '3 × 12',
    A: { root: 'ankle', r: [96, 118], shin: 90, thigh: 92, torso: -82, uArm: 98, fArm: -35 },
    B: { root: 'ankle', r: [96, 118], shin: 90, thigh: 92, torso: -82, uArm: 95, fArm: 85 },
    gear: (J) => pulley(J.W, [J.W[0] + 6, 6]), front: (J) => ln(add(J.W, [-5, 2]), add(J.W, [5, 2]), 3, C.plate),
    tips: ['Coudes fixes contre les côtes', 'Pousse la corde vers le bas jusqu\'aux cuisses', 'Écarte légèrement la corde en bas', 'Remonte jusqu\'à angle droit, pas plus'] },
  presse: { n: 'Presse à cuisses', s: '4 × 12',
    A: { root: 'hip', r: [60, 96], thigh: -70, shin: 20, foot: -110, torso: -150, uArm: 60, fArm: 0 },
    B: { root: 'hip', r: [60, 96], thigh: -34, shin: -40, foot: -130, torso: -150, uArm: 60, fArm: 0 },
    gear: (J) => ln([26, 76], [66, 103], 7, C.pad) + ln([60, 104], [60, GROUND], 3, C.metal) + ln([80, 118], [128, 18], 2, C.metal, 'round', .5),
    front: (J) => { const c = add(J.T, v(-45, 0)); return ln(add(c, v(45, -16)), add(c, v(45, 16)), 5, C.plate); },
    tips: ['Pieds largeur d\'épaules au milieu du plateau', 'Descends jusqu\'à angle droit aux genoux', 'Pousse avec les talons, sans verrouiller les genoux', 'Le bas du dos reste collé au dossier'] },
  extension: { n: 'Leg extension', s: '3 × 12',
    A: { root: 'hip', r: [90, 90], thigh: 0, shin: 85, torso: -95, uArm: 100, fArm: 80 },
    B: { root: 'hip', r: [90, 90], thigh: 0, shin: -4, torso: -95, uArm: 100, fArm: 80 },
    gear: (J) => rect(70, 97, 46, 6, C.pad, 3) + rect(68, 56, 6, 41, C.pad, 3) + ln([92, 103], [92, GROUND], 3, C.metal), front: (J) => circ(add(J.A, [3, -5]), 5, C.pad),
    tips: ['Le genou est aligné avec l\'axe de la machine', 'Tends la jambe en contractant la cuisse', 'Marque une seconde en haut', 'Pour le leg curl : même idée, en pliant la jambe vers l\'arrière'] },
  sdt: { n: 'Soulevé de terre roumain', s: '3 × 10',
    A: { root: 'ankle', r: [100, 118], shin: 90, thigh: 90, torso: -90, uArm: 90, fArm: 90 },
    B: { root: 'ankle', r: [100, 118], shin: 100, thigh: 55, torso: -20, uArm: 90, fArm: 90 },
    front: (J) => dumbbell(J.W),
    tips: ['Genoux légèrement fléchis et fixes', 'Pousse les fesses vers l\'arrière, dos bien plat', 'Les haltères glissent le long des jambes', 'Tu dois sentir l\'arrière des cuisses s\'étirer'] },
  crunch: { n: 'Crunch', s: '3 × 15',
    A: { root: 'hip', r: [100, 116], thigh: -60, shin: 60, torso: 180, uArm: 5, fArm: 5 },
    B: { root: 'hip', r: [100, 116], thigh: -60, shin: 60, torso: -150, uArm: -25, fArm: -25 },
    tips: ['Pieds au sol, genoux pliés', 'Enroule le haut du dos, le bas reste au sol', 'Souffle en montant', 'Le menton ne touche pas la poitrine : garde la place d\'une pomme'] },
  course: { n: 'Course à pied', s: 'Allure conversation', period: 0.75, alt: true, scroll: 1,
    A: { root: 'hip', r: [100, 62], thigh: 45, shin: 115, foot: 10, torso: -80, uArm: 125, fArm: 45 },
    B: { root: 'hip', r: [100, 65], thigh: 128, shin: 165, foot: 60, torso: -80, uArm: 55, fArm: -55 },
    tips: ['Petites foulées, le pied atterrit sous le corps', 'Buste légèrement penché en avant', 'Bras à 90°, ils balancent d\'avant en arrière', 'À 98 kg : alterne course et marche les 3 premières semaines'] },
  marche: { n: 'Tapis incliné', s: '15 min · 8 à 10 % · 5 km/h', period: 1.3, alt: true, tilt: -6, scroll: .5,
    A: { root: 'hip', r: [100, 66], thigh: 68, shin: 92, foot: 0, torso: -84, uArm: 75, fArm: 70 },
    B: { root: 'hip', r: [100, 66], thigh: 112, shin: 108, foot: 10, torso: -84, uArm: 105, fArm: 100 },
    tips: ['Ne te tiens pas aux barres', 'Pas réguliers, buste droit', 'Tu dois pouvoir parler en marchant', 'C\'est le cardio préféré de Gégé : ça brûle, sans abîmer les genoux'] }
};

/* Couleurs du personnage */
const SKIN = '#e9b48a', SHIRT = 'var(--acc)', SHORTS = 'light-dark(#2c3e66,#5b72a8)', SHOE = 'light-dark(#1c1c1e,#f2f2f7)', HAIR = '#3b2618';

function figure(J, far) {
  const op = far ? .5 : 1;
  const leg = (H, K, A, T) => ln(H, K, 10, SHORTS, 'round', op) + ln(K, A, 8.5, SKIN, 'round', op) + ln(A, T, 7, SHOE, 'round', op);
  const arm = (S, E, W) => ln(S, E, 8, SHIRT, 'round', op) + ln(E, W, 7, SKIN, 'round', op) + circ(W, 3.6, SKIN);
  return far
    ? { leg: leg(J.fH, J.fK, J.fA, J.fT), arm: arm(J.fS, J.fE, J.fW) }
    : { leg: leg(J.H, J.K, J.A, J.T), arm: arm(J.S, J.E, J.W) };
}
function head(J) {
  const u = v(J.torso, 1), f = v(J.torso + 90, 1), N = J.N;
  const at = (a, b) => [N[0] + f[0] * a + u[0] * b, N[1] + f[1] * a + u[1] * b];
  const m1 = at(2.5, -2.6), m2 = at(7.4, -2.2), m3 = at(5, -3.6);
  return circ(N, L.head, SKIN)
    + `<path d="M${at(-8, 1).join(',')} A8 8 0 0 1 ${at(6, 4.6).join(',')}" fill="none" stroke="${HAIR}" stroke-width="3.5" stroke-linecap="round"/>`
    + ln(at(-7, 3.9), at(7, 3.9), 2.6, SHIRT)
    + circ(at(4.2, -.4), 1.2, '#1c1c1e')
    + `<path d="M${m1.join(',')} Q${m3.join(',')} ${m2.join(',')}" fill="none" stroke="${HAIR}" stroke-width="2.4" stroke-linecap="round"/>`;
}

function frame(id, t, time) {
  const e = EX[id]; if (!e) return '';
  const J = joints(mix(e.A, e.B, t));
  let Jf = J;
  if (e.alt) { const J2 = joints(mix(e.A, e.B, 1 - t)); Jf = { ...J, fH: J2.H, fK: J2.K, fA: J2.A, fT: J2.T, fS: J2.S, fE: J2.E, fW: J2.W }; }
  const far = figure(Jf, true), near = figure(J, false);
  let g = '';
  if (e.scroll) { const off = (time * 60 * e.scroll) % 20; for (let x = -off; x < 200; x += 20) g += ln([x, GROUND + 3], [x + 10, GROUND + 3], 2, C.sub, 'round', .35); }
  const ground = ln([0, GROUND], [200, GROUND], 1.5, C.sub, 'round', .35) + g;
  const body = (e.gear ? e.gear(J) : '') + far.arm + far.leg
    + ln(J.H, J.S, 13, SHIRT) + ln(J.H, add(J.H, v(J.torso, 4)), 13, SHORTS)
    + near.leg + head(J) + near.arm + (e.front ? e.front(J) : '');
  return ground + (e.tilt ? `<g transform="rotate(${e.tilt} 100 ${GROUND})">${body}</g>` : body);
}

/* Lance l'animation dans un <svg> ; s'arrête quand le svg quitte la page */
function play(svg, id) {
  const e = EX[id], per = (e.period || 2.4) * 1000, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  svg.setAttribute('viewBox', '0 0 200 130');
  if (reduce) { svg.innerHTML = frame(id, 1, 0); return; }
  const t0 = performance.now();
  const step = now => {
    if (!svg.isConnected) return;
    const ph = ((now - t0) % per) / per, t = (1 - Math.cos(ph * 2 * Math.PI)) / 2;
    svg.innerHTML = frame(id, t, (now - t0) / 1000);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
window.ALLURE_EX = { EX, frame, play };
})();

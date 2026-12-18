// Bonshommes bâtons animés. Chaque mouvement = 2 positions (A et B), l'animation va et vient entre les deux.
// Points : h tête, s épaule, p hanche, k genou, f pied, e coude, w main, k2/f2 deuxième jambe.
// eq : matériel ('plate' disque à la main, 'db' haltère, 'cable' câble vers anc), st : éléments fixes (banc, sol, barre).
const STAND = { h: [60, 14], s: [60, 24], p: [60, 52], k: [61, 70], f: [60, 88] };
const G = [0, 89, 120, 89];

const P = {
  squat: { eq: 'plate', st: [G],
    A: { h: [60, 14], s: [60, 24], p: [60, 52], k: [61, 70], f: [60, 88], e: [52, 30], w: [57, 23] },
    B: { h: [53, 33], s: [55, 42], p: [42, 64], k: [66, 68], f: [60, 88], e: [46, 47], w: [52, 40] } },
  legpress: { eq: null, st: [[22, 76, 46, 76], [22, 76, 18, 44]],
    A: { h: [20, 36], s: [24, 46], p: [40, 72], k: [62, 58], f: [82, 46], e: [32, 58], w: [42, 66] },
    B: { h: [20, 36], s: [24, 46], p: [40, 72], k: [54, 46], f: [70, 56], e: [32, 58], w: [42, 66] } },
  lunge: { eq: 'db', st: [G, [80, 70, 106, 70]],
    A: { h: [50, 12], s: [50, 22], p: [52, 48], k: [44, 68], f: [40, 88], k2: [66, 62], f2: [86, 69], e: [50, 36], w: [50, 48] },
    B: { h: [50, 25], s: [50, 35], p: [54, 61], k: [36, 70], f: [40, 88], k2: [66, 82], f2: [86, 69], e: [50, 49], w: [50, 61] } },
  rdl: { eq: 'plate', st: [G],
    A: { h: [60, 14], s: [60, 24], p: [62, 50], k: [62, 69], f: [60, 88], e: [60, 36], w: [60, 48] },
    B: { h: [33, 33], s: [40, 38], p: [66, 50], k: [64, 69], f: [60, 88], e: [40, 50], w: [40, 63] } },
  rowbar: { eq: 'plate', st: [G],
    A: { h: [33, 33], s: [40, 38], p: [66, 50], k: [64, 69], f: [60, 88], e: [40, 50], w: [40, 63] },
    B: { h: [33, 33], s: [40, 38], p: [66, 50], k: [64, 69], f: [60, 88], e: [56, 42], w: [46, 54] } },
  hipthrust: { eq: 'plate', st: [G, [14, 50, 38, 50]],
    A: { h: [24, 40], s: [32, 47], p: [50, 72], k: [70, 62], f: [78, 88], e: [42, 58], w: [50, 66] },
    B: { h: [24, 40], s: [32, 47], p: [57, 50], k: [74, 52], f: [78, 88], e: [45, 46], w: [56, 46] } },
  bench: { eq: 'plate', st: [G, [18, 64, 92, 64]],
    A: { h: [25, 58], s: [34, 60], p: [70, 60], k: [84, 52], f: [90, 88], e: [36, 45], w: [36, 30] },
    B: { h: [25, 58], s: [34, 60], p: [70, 60], k: [84, 52], f: [90, 88], e: [46, 70], w: [41, 53] } },
  fly: { eq: 'db', st: [G, [18, 64, 92, 64]],
    A: { h: [25, 58], s: [34, 60], p: [70, 60], k: [84, 52], f: [90, 88], e: [37, 45], w: [36, 30] },
    B: { h: [25, 58], s: [34, 60], p: [70, 60], k: [84, 52], f: [90, 88], e: [38, 72], w: [30, 82] } },
  dip: { eq: null, st: [[42, 46, 78, 46]],
    A: { h: [60, 10], s: [60, 21], p: [60, 47], k: [64, 63], f: [58, 75], e: [60, 33], w: [60, 46] },
    B: { h: [58, 23], s: [58, 35], p: [60, 60], k: [64, 76], f: [58, 88], e: [72, 40], w: [60, 46] } },
  pullup: { eq: null, st: [[30, 6, 90, 6]],
    A: { h: [60, 24], s: [60, 34], p: [60, 60], k: [62, 76], f: [58, 92], e: [60, 20], w: [60, 6] },
    B: { h: [60, 8], s: [60, 18], p: [60, 44], k: [62, 60], f: [58, 76], e: [71, 16], w: [60, 6] } },
  pulldown: { eq: 'cable', anc: [60, 0], st: [[40, 70, 66, 70]],
    A: { h: [56, 28], s: [56, 38], p: [56, 66], k: [74, 66], f: [74, 87], e: [58, 24], w: [60, 10] },
    B: { h: [56, 28], s: [56, 38], p: [56, 66], k: [74, 66], f: [74, 87], e: [66, 50], w: [60, 37] } },
  row: { eq: 'cable', anc: [112, 66], st: [[28, 72, 56, 72]],
    A: { h: [44, 32], s: [44, 42], p: [44, 69], k: [66, 62], f: [86, 72], e: [60, 47], w: [76, 49] },
    B: { h: [44, 32], s: [44, 42], p: [44, 69], k: [66, 62], f: [86, 72], e: [31, 52], w: [48, 51] } },
  ohp: { eq: 'plate', st: [G],
    A: { ...STAND, e: [67, 34], w: [64, 22] },
    B: { ...STAND, e: [63, 11], w: [61, 2] } },
  lateral: { eq: 'db', st: [G],
    A: { ...STAND, e: [61, 38], w: [62, 50] },
    B: { ...STAND, e: [73, 27], w: [86, 26] } },
  facepull: { eq: 'cable', anc: [114, 16], st: [G],
    A: { ...STAND, e: [74, 24], w: [90, 20] },
    B: { ...STAND, e: [46, 22], w: [64, 15] } },
  shrug: { eq: 'db', st: [G],
    A: { ...STAND, e: [60, 38], w: [60, 50] },
    B: { h: [60, 11], s: [60, 19], p: [60, 52], k: [61, 70], f: [60, 88], e: [60, 33], w: [60, 45] } },
  curl: { eq: 'db', st: [G],
    A: { ...STAND, e: [61, 39], w: [62, 52] },
    B: { ...STAND, e: [61, 39], w: [68, 27] } },
  triceps: { eq: 'cable', anc: [72, 0], st: [G],
    A: { ...STAND, e: [61, 39], w: [72, 31] },
    B: { ...STAND, e: [61, 39], w: [65, 55] } },
  legcurl: { eq: null, st: [[18, 60, 92, 60]],
    A: { h: [23, 51], s: [32, 56], p: [60, 56], k: [78, 56], f: [97, 56], e: [26, 64], w: [19, 63] },
    B: { h: [23, 51], s: [32, 56], p: [60, 56], k: [78, 56], f: [85, 38], e: [26, 64], w: [19, 63] } },
  legext: { eq: null, st: [[28, 63, 62, 63], [28, 63, 26, 30]],
    A: { h: [33, 28], s: [35, 38], p: [40, 62], k: [62, 62], f: [66, 84], e: [44, 52], w: [54, 60] },
    B: { h: [33, 28], s: [35, 38], p: [40, 62], k: [62, 62], f: [84, 56], e: [44, 52], w: [54, 60] } },
  calf: { eq: 'db', st: [G],
    A: { ...STAND, e: [60, 38], w: [60, 50] },
    B: { h: [60, 8], s: [60, 18], p: [60, 46], k: [61, 64], f: [62, 83], e: [60, 32], w: [60, 44] } },
  abduction: { eq: null, st: [[40, 60, 80, 60]],
    A: { h: [60, 20], s: [60, 31], p: [60, 58], k: [52, 74], f: [52, 90], k2: [68, 74], f2: [68, 90], e: [49, 44], w: [50, 56] },
    B: { h: [60, 20], s: [60, 31], p: [60, 58], k: [42, 72], f: [37, 88], k2: [78, 72], f2: [83, 88], e: [49, 44], w: [50, 56] } },
  kickback: { eq: 'cable', anc: [104, 88], ankle: true, st: [G],
    A: { h: [44, 18], s: [47, 28], p: [60, 52], k: [60, 70], f: [60, 88], k2: [63, 70], f2: [61, 86], e: [41, 38], w: [36, 46] },
    B: { h: [44, 18], s: [47, 28], p: [60, 52], k: [60, 70], f: [60, 88], k2: [76, 62], f2: [93, 56], e: [41, 38], w: [36, 46] } },
  crunch: { eq: null, st: [G],
    A: { h: [21, 79], s: [30, 83], p: [56, 85], k: [70, 66], f: [84, 87], e: [22, 72], w: [19, 80] },
    B: { h: [33, 63], s: [39, 71], p: [56, 85], k: [70, 66], f: [84, 87], e: [30, 60], w: [31, 66] } },
  legraise: { eq: null, st: [[30, 6, 90, 6]],
    A: { h: [60, 24], s: [60, 34], p: [60, 60], k: [60, 76], f: [60, 92], e: [60, 20], w: [60, 6] },
    B: { h: [58, 24], s: [58, 34], p: [60, 60], k: [76, 58], f: [92, 56], e: [59, 20], w: [60, 6] } },
  plank: { eq: null, st: [G],
    A: { h: [26, 62], s: [34, 68], p: [64, 72], k: [80, 78], f: [96, 86], e: [34, 87], w: [46, 87] },
    B: { h: [26, 60], s: [34, 67], p: [64, 69], k: [80, 77], f: [96, 86], e: [34, 87], w: [46, 87] } },
  climber: { eq: null, st: [G],
    A: { h: [28, 52], s: [36, 58], p: [64, 66], k: [78, 74], f: [94, 86], k2: [52, 72], f2: [60, 84], e: [36, 72], w: [36, 87] },
    B: { h: [28, 52], s: [36, 58], p: [64, 66], k: [52, 72], f: [60, 84], k2: [78, 74], f2: [94, 86], e: [36, 72], w: [36, 87] } },
  twist: { eq: 'db', st: [G],
    A: { h: [40, 46], s: [44, 56], p: [56, 82], k: [70, 64], f: [84, 70], e: [54, 66], w: [64, 62] },
    B: { h: [40, 46], s: [44, 56], p: [56, 82], k: [70, 64], f: [84, 70], e: [40, 68], w: [30, 64] } },
  stretch_arm: { eq: null, st: [G, [86, 10, 86, 89]],
    A: { ...STAND, e: [72, 26], w: [86, 20] },
    B: { h: [58, 14], s: [59, 24], p: [60, 52], k: [61, 70], f: [60, 88], e: [72, 27], w: [86, 20] } },
  stretch_ham: { eq: null, st: [G],
    A: { h: [49, 74], s: [53, 66], p: [64, 50], k: [64, 69], f: [62, 88], e: [53, 76], w: [56, 85] },
    B: { h: [47, 78], s: [51, 70], p: [64, 50], k: [64, 69], f: [62, 88], e: [53, 79], w: [58, 88] } },
  stretch_quad: { eq: null, st: [G],
    A: { ...STAND, k2: [61, 72], f2: [51, 58], e: [56, 40], w: [52, 57] },
    B: { ...STAND, k2: [62, 73], f2: [52, 54], e: [56, 39], w: [53, 54] } },
  stretch_child: { eq: null, st: [G],
    A: { h: [34, 80], s: [44, 76], p: [70, 74], k: [56, 87], f: [80, 88], e: [28, 82], w: [16, 87] },
    B: { h: [32, 83], s: [42, 79], p: [72, 77], k: [56, 87], f: [80, 88], e: [26, 84], w: [13, 87] } },
  stretch_glute: { eq: null, st: [G],
    A: { h: [42, 46], s: [44, 56], p: [48, 84], k: [66, 66], f: [80, 86], k2: [66, 74], f2: [52, 68], e: [54, 66], w: [62, 70] },
    B: { h: [50, 50], s: [50, 59], p: [48, 84], k: [66, 66], f: [80, 86], k2: [66, 74], f2: [52, 68], e: [58, 68], w: [64, 71] } },
  stretch_psoas: { eq: null, st: [G],
    A: { h: [50, 30], s: [50, 40], p: [52, 64], k: [36, 70], f: [36, 88], k2: [68, 86], f2: [86, 88], e: [48, 52], w: [38, 66] },
    B: { h: [49, 34], s: [49, 44], p: [50, 68], k: [34, 70], f: [36, 88], k2: [68, 87], f2: [86, 88], e: [47, 56], w: [36, 68] } },
  stretch_calf: { eq: null, st: [G, [98, 16, 98, 89]],
    A: { h: [84, 24], s: [78, 32], p: [66, 54], k: [60, 72], f: [56, 88], k2: [72, 74], f2: [82, 88], e: [86, 34], w: [96, 30] },
    B: { h: [87, 25], s: [81, 33], p: [69, 55], k: [61, 72], f: [56, 88], k2: [74, 74], f2: [82, 88], e: [89, 34], w: [96, 30] } },
  run: { eq: null, st: [G],
    A: { h: [62, 14], s: [61, 24], p: [58, 50], k: [70, 64], f: [64, 82], k2: [50, 68], f2: [40, 78], e: [70, 34], w: [76, 26] },
    B: { h: [62, 14], s: [61, 24], p: [58, 50], k: [50, 68], f: [40, 78], k2: [70, 64], f2: [64, 82], e: [52, 36], w: [48, 46] } },
};

const BONES = [['s', 'p'], ['p', 'k'], ['k', 'f'], ['p', 'k2'], ['k2', 'f2'], ['s', 'e'], ['e', 'w']];

export function figureSVG(pat, cls = '') {
  const d = P[pat] || P.curl;
  const A = d.A;
  const st = (d.st || []).map(([a, b, c, e]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" class="fg-st"/>`).join('');
  const bones = BONES.filter(([a, b]) => A[a] && A[b])
    .map(([a, b]) => `<line data-a="${a}" data-b="${b}" x1="${A[a][0]}" y1="${A[a][1]}" x2="${A[b][0]}" y2="${A[b][1]}" class="fg-b"/>`).join('');
  let eq = '';
  if (d.eq === 'cable') {
    const from = d.ankle ? 'f2' : 'w';
    eq = `<line data-cable="${from}" x1="${A[from][0]}" y1="${A[from][1]}" x2="${d.anc[0]}" y2="${d.anc[1]}" class="fg-c"/>`;
  } else if (d.eq === 'plate') eq = `<circle data-eq="w" cx="${A.w[0]}" cy="${A.w[1]}" r="4.5" class="fg-e"/>`;
  else if (d.eq === 'db') eq = `<rect data-eq="w" data-db="1" x="${A.w[0] - 5}" y="${A.w[1] - 1.5}" width="10" height="3" rx="1" class="fg-e fg-db"/>`;
  return `<svg class="fig ${cls}" viewBox="0 0 120 100" data-pat="${pat}" aria-hidden="true">${st}${eq}${bones}<circle data-h="1" cx="${A.h[0]}" cy="${A.h[1]}" r="5.5" class="fg-h"/></svg>`;
}

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
let running = false;
export function startFigures() {
  if (running) return;
  running = true;
  const tick = now => {
    const t = (1 - Math.cos((now / 2200) * Math.PI * 2)) / 2;
    const cache = {};
    document.querySelectorAll('svg.fig').forEach(svg => {
      const pat = svg.dataset.pat;
      const d = P[pat] || P.curl;
      const pose = cache[pat] || (cache[pat] = Object.fromEntries(Object.keys(d.A).map(k => [k, lerp(d.A[k], (d.B[k] || d.A[k]), t)])));
      svg.querySelectorAll('line[data-a]').forEach(l => {
        const a = pose[l.dataset.a], b = pose[l.dataset.b];
        l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]);
      });
      const hd = svg.querySelector('[data-h]');
      if (hd) { hd.setAttribute('cx', pose.h[0]); hd.setAttribute('cy', pose.h[1]); }
      const eq = svg.querySelector('[data-eq]');
      if (eq) {
        const w = pose.w;
        if (eq.dataset.db) { eq.setAttribute('x', w[0] - 5); eq.setAttribute('y', w[1] - 1.5); }
        else { eq.setAttribute('cx', w[0]); eq.setAttribute('cy', w[1]); }
      }
      const c = svg.querySelector('[data-cable]');
      if (c) { const q = pose[c.dataset.cable]; c.setAttribute('x1', q[0]); c.setAttribute('y1', q[1]); }
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

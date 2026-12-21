import { firebaseConfig } from './config.js';
import { EX, FAMILIES, TEMPLATES, exName, exType } from './data.js';
import { figureSVG, startFigures, P as POSES, BONES } from './figures.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, persistentSingleTabManager, doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, query, orderBy, limit, getDocs, onSnapshot, where,
} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

/* ================= Firebase ================= */
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = initializeFirestore(fb, { localCache: persistentLocalCache({ tabManager: persistentSingleTabManager() }) });

/* ================= Outils ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DAY = 864e5;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const code6 = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const kg = n => (Math.round(n * 100) / 100).toLocaleString('fr-FR');
const int = n => Math.round(n).toLocaleString('fr-FR');
const dstr = ts => new Date(ts).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const dshort = ts => new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const dur = sec => { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return h ? `${h}h${String(m).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };
const mins = sec => Math.round(sec / 60);
const e1rm = (w, r) => (r > 0 ? w * (1 + r / 30) : 0);
const weekStart = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return d.getTime(); };
const prevWeek = ws => weekStart(ws - 3 * DAY);
const clone = o => JSON.parse(JSON.stringify(o));
const ago = ts => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'hier' : `il y a ${d} jours`; };
function save(ref, data, merge) { (merge ? setDoc(ref, data, { merge: true }) : setDoc(ref, data)).catch(e => { console.error(e); toast('Enregistrement en attente du réseau'); }); }
// Petit retour haptique : astuce Safari iOS (interrupteur caché) — sans effet si iOS ne le permet pas
let hapLabel = null;
function haptic(n = 1) {
  try {
    if (navigator.vibrate) { navigator.vibrate(n > 1 ? [12, 60, 12] : 12); return; }
    if (!hapLabel) { hapLabel = document.createElement('label'); hapLabel.style.cssText = 'position:fixed;opacity:0;pointer-events:none;width:0;height:0;overflow:hidden'; const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); hapLabel.appendChild(i); document.body.appendChild(hapLabel); }
    for (let k = 0; k < n; k++) setTimeout(() => hapLabel.click(), k * 90);
  } catch {}
}
// Bannière qui descend du haut (records, paliers)
function banner(title, sub) {
  const b = document.createElement('div'); b.className = 'banner-top';
  b.innerHTML = `<div class="bt-ic">${I.trophy}</div><div><b>${esc(title)}</b><span>${esc(sub || '')}</span></div>`;
  document.body.appendChild(b); requestAnimationFrame(() => b.classList.add('in'));
  setTimeout(() => { b.classList.remove('in'); setTimeout(() => b.remove(), 500); }, 2600);
}
// Bloque le double appui sur un formulaire pendant 1,2 s
function busy(ev) { const f = ev.target; if (f._busy) return true; f._busy = true; setTimeout(() => (f._busy = false), 1200); return false; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
function loadScript(src) { return new Promise((ok, ko) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }

const I = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>',
  chevR: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  chevL: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.2 1.6 1 2.6 2 3 0-3 0-5.5 1-8.5z" fill="currentColor" stroke="none"/></svg>',
  qr: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M15 15c3 0 6 1.5 6 4"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>',
  disc: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/></svg>',
  later: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  run: '<svg viewBox="0 0 24 24"><circle cx="14" cy="5" r="2"/><path d="M10 21l2-6 3 3v4M7 12l3-4 4 1 2 3 3 1"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 4v11M8 8l4-4 4 4M6 13v6h12v-6"/></svg>',
  core: '<svg viewBox="0 0 24 24"><rect x="7" y="4" width="10" height="16" rx="4"/><path d="M12 4v16M7 10h10M7 15h10"/></svg>',
};
Object.keys(I).forEach(k => (I[k] = I[k].replace('<svg ', '<svg class="ic" ')));

/* ================= État ================= */
const S = { user: null, profile: null, workouts: [], runs: [], weights: [], measures: [], active: null, coop: null, coopUnsub: null, period: '12m', forceEx: null, openKey: null, timer: null, pubs: {} };
const uref = () => doc(db, 'users', S.user.uid);
const sub = name => collection(db, 'users', S.user.uid, name);
const activeKey = () => 'deeps_active_' + S.user.uid;
const persistActive = () => { if (S.active) localStorage.setItem(activeKey(), JSON.stringify(S.active)); else localStorage.removeItem(activeKey()); };
const saveProfile = () => save(uref(), S.profile);
const savePublic = () => save(doc(db, 'publicProfiles', S.user.uid), { name: S.profile.name, code: S.profile.code, photo: S.profile.photo || null });
const goals = () => ({ sessions: 4, kcal: 2000, km: 10, ...(S.profile.goals || {}) });
const pendingJoin = new URLSearchParams(location.search).get('join');
if (pendingJoin) history.replaceState(null, '', location.pathname + location.hash);

/* ================= Calories ================= */
const currentWeight = () => S.weights[0]?.weight || S.profile.weight || 75;
const bmr = () => { const p = S.profile; return Math.max(1000, 10 * currentWeight() + 6.25 * (p.height || 175) - 5 * (p.age || 30) + (p.sex === 'F' ? -161 : 5)); };
const kcalFor = (met, minutes) => Math.round(met * bmr() / 1440 * minutes);
const runMet = (km, sec) => (0.2 * ((km * 1000) / (sec / 60)) + 3.5) / 3.5;

/* ================= Historique / records ================= */
const score = (id, s) => (exType(id) === 'w' ? e1rm(s.w, s.r) : s.r || 0);
function exHistory(exId) {
  const out = [];
  for (const w of S.workouts) { const e = w.ex?.find(x => x.exId === exId); if (e && e.sets?.length) out.push({ date: w.date, sets: e.sets }); }
  return out;
}
function bestSet(exId) {
  if (exType(exId) === 'c') return null;
  let best = null;
  for (const h of exHistory(exId)) for (const s of h.sets) { const v = score(exId, s); if (v > 0 && (!best || v > best.v)) best = { ...s, v }; }
  return best;
}
const fmtSet = (id, s) => { const t = exType(id); return t === 'w' ? `${kg(s.w)} kg × ${s.r}` : t === 'r' ? `${s.r} reps` : t === 's' ? `${s.r} s` : 'fait'; };
const agoShort = ts => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / DAY); return d <= 0 ? 'auj.' : d === 1 ? 'hier' : `${d} j`; };
function statBlock(label, id, sets, extra) {
  if (!sets?.length) return `<div class="stat"><span>${label}</span><b>—</b><em>pas encore</em></div>`;
  const t = exType(id), reps = sets.map(s => s.r + (s.fail ? '⚡' : '')).join(' · ');
  let big, small;
  if (t === 'w') { const ws = [...new Set(sets.map(s => s.w))].sort((a, b) => a - b); big = ws.length > 1 ? `${kg(ws[0])}–${kg(ws[ws.length - 1])}` : kg(ws[0]); big += '<small>kg</small>'; small = `${reps} reps`; }
  else if (t === 's') { big = `${Math.max(...sets.map(s => s.r))}<small>s</small>`; small = `${reps} s`; }
  else { big = `${Math.max(...sets.map(s => s.r))}<small>reps</small>`; small = reps; }
  if (extra === 'record') small = t === 'w' ? `× ${sets[0].r} reps` : 'meilleure série';
  return `<div class="stat ${extra === 'record' ? 'rec' : ''}"><span>${label}</span><b>${big}</b><em>${esc(small)}</em></div>`;
}
const setsLine = (id, sets) => { const t = exType(id); return t === 'c' ? 'fait' : sets.map(s => (t === 'w' ? `${kg(s.w)}×${s.r}` : t === 's' ? `${s.r}s` : `${s.r}`) + (s.fail ? '⚡' : '')).join(' · '); };
const targetTxt = (id, t) => { const ty = exType(id); if (ty === 'c') return EX[id]?.d || `${t.min} s`; const r = `${t.min}${t.max !== t.min ? '-' + t.max : ''}`; return `${t.sets} × ${r}${ty === 's' ? ' s' : ''}`; };
function suggestion(exId, target) {
  const t = exType(exId);
  if (t === 'c') return null;
  const last = exHistory(exId)[0];
  if (!last) return { w: '', text: t === 'w' ? 'Première fois : trouve ta charge de travail' : 'Première fois : donne tout' };
  if (t !== 'w') { const b = Math.max(...last.sets.map(s => s.r)); return { w: '', text: t === 's' ? `Dernière fois ${b} s : vise ${b + 5} s` : `Dernière fois ${b} reps : vise ${b + 1}` }; }
  const top = Math.max(...last.sets.map(s => s.w));
  const topSets = last.sets.filter(s => s.w === top);
  const inc = EX[exId]?.inc || 2.5;
  if (topSets.length >= target.sets && topSets.every(s => s.r >= target.max)) return { w: top + inc, text: `Objectif atteint : passe à ${kg(top + inc)} kg`, up: true };
  return { w: top, text: `Garde ${kg(top)} kg, vise une rep de plus` };
}
function stagnates(exId) {
  if (exType(exId) === 'c') return false;
  const h = exHistory(exId);
  if (h.length < 4) return false;
  const best = arr => Math.max(...arr.flatMap(x => x.sets.map(s => score(exId, s))));
  return best(h.slice(0, 3)) <= best(h.slice(3));
}

/* ================= Stats semaine / streak ================= */
function weekStats(ws) {
  const we = ws + 7 * DAY;
  const w = S.workouts.filter(x => x.date >= ws && x.date < we), r = S.runs.filter(x => x.date >= ws && x.date < we);
  return { w, r, sessions: w.length, kcal: w.reduce((a, x) => a + (x.kcal || 0), 0) + r.reduce((a, x) => a + (x.kcal || 0), 0), km: r.reduce((a, x) => a + x.km, 0), sec: w.reduce((a, x) => a + (x.duration || 0), 0) + r.reduce((a, x) => a + x.sec, 0) };
}
function streak() {
  const g = goals().sessions;
  let ws = weekStart(Date.now()), n = 0;
  const cur = weekStats(ws).sessions >= g;
  if (cur) n = 1;
  ws = prevWeek(ws);
  while (weekStats(ws).sessions >= g && n < 520) { n++; ws = prevWeek(ws); }
  return { n, cur };
}

/* ================= Composants visuels ================= */
const RING_COLORS = ['var(--a1)', 'var(--a2)', 'var(--a3)'];
function rings(values, size = 150, stroke = 16, gap = 3) {
  let out = `<svg class="rings" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`;
  values.forEach((p, i) => {
    const r = size / 2 - stroke / 2 - i * (stroke + gap), C = 2 * Math.PI * r, c = RING_COLORS[i];
    out += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${c}" stroke-width="${stroke}" class="ring-bg"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${c}" stroke-width="${stroke}" class="ring" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C * (1 - Math.min(1, Math.max(0, p)))}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`;
  });
  return out + '</svg>';
}
const countEl = (v, dec = 0, suffix = '') => `<span data-count="${v}" data-dec="${dec}" data-suf="${esc(suffix)}">0</span>`;
function avatar(photo, name, size = 40) {
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px`;
  return photo ? `<img class="av" src="${esc(photo)}" alt="" style="${st}">` : `<span class="av" style="${st}">${esc((name || '?').trim().charAt(0).toUpperCase())}</span>`;
}
function areaChart(pts, unit = '', color = 'var(--a1)', h = 180) {
  if (pts.length < 2) return '<p class="muted small pad">Il faut au moins 2 valeurs pour tracer une courbe.</p>';
  const W = 340, H = h, P = 6, B = 22;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = (y1 - y0) * 0.2 || 1;
  const X = x => P + (x - x0) / (x1 - x0 || 1) * (W - 2 * P), Y = y => H - B - (y - (y0 - pad)) / ((y1 + pad) - (y0 - pad)) * (H - B - 18);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  const id = 'g' + Math.random().toString(36).slice(2, 7), last = pts[pts.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    ${[0.25, 0.5, 0.75].map(f => `<line x1="0" x2="${W}" y1="${(H - B) * f}" y2="${(H - B) * f}" class="grid"/>`).join('')}
    <path d="${line} L${X(x1)},${H - B} L${X(x0)},${H - B} Z" fill="url(#${id})" class="area"/>
    <path d="${line}" class="ln draw" stroke="${color}" pathLength="1"/>
    <circle cx="${X(last.x)}" cy="${Y(last.y)}" r="5" fill="${color}" class="dotlast"/>
    <text x="${P}" y="${H - 5}" class="tx">${dshort(x0)}</text><text x="${W - P}" y="${H - 5}" class="tx" text-anchor="end">${dshort(x1)}</text>
    <text x="${Math.min(W - P, X(last.x))}" y="${Math.max(14, Y(last.y) - 16)}" class="tx val" text-anchor="end">${kg(last.y)}${unit}</text></svg>`;
}
function spark(vals, color = 'var(--a1)') {
  if (vals.length < 2) return '<div class="spark empty"></div>';
  const W = 120, H = 36, a = Math.min(...vals), b = Math.max(...vals);
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${(i / (vals.length - 1) * W).toFixed(1)},${(H - 4 - (v - a) / ((b - a) || 1) * (H - 8)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><path d="${d}" stroke="${color}" class="ln draw" pathLength="1"/></svg>`;
}
function weekBars(ws) {
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => {
    const s = ws + i * DAY, e = s + DAY;
    const m = S.workouts.filter(x => x.date >= s && x.date < e).reduce((a, x) => a + (x.duration || 0), 0) / 60;
    const r = S.runs.filter(x => x.date >= s && x.date < e).reduce((a, x) => a + x.sec, 0) / 60;
    return { d, m, r, today: Date.now() >= s && Date.now() < e };
  });
  const max = Math.max(60, ...days.map(x => x.m + x.r));
  return `<div class="bars">${days.map(x => `<div class="bcol ${x.today ? 'today' : ''}"><div class="btrack"><i class="b-r" data-h="${(x.r / max) * 100}"></i><i class="b-m" data-h="${(x.m / max) * 100}"></i></div><span>${x.d}</span></div>`).join('')}</div>`;
}
function confetti(x, y) {
  const box = document.createElement('div'); box.className = 'confetti'; box.style.left = x + 'px'; box.style.top = y + 'px';
  const cols = ['#C6FF00', '#8C9EFF', '#F49BD0', '#FFB98A', '#fff'];
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i'); const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
    p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px'); p.style.setProperty('--r', Math.random() * 540 + 'deg');
    p.style.background = cols[i % cols.length]; box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 1300);
}
function animateIn(root = document, instant = false) {
  if (instant) {
    $$('.ring[data-off]', root).forEach(c => { c.style.strokeDashoffset = c.dataset.off; });
    $$('[data-h]', root).forEach(b => { b.style.height = Math.max(b.dataset.h > 0 ? 4 : 0, +b.dataset.h) + '%'; });
    $$('.draw', root).forEach(p => p.classList.add('go'));
    $$('[data-count]', root).forEach(el => { el._done = true; const dec = +el.dataset.dec; el.textContent = (+el.dataset.count).toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.suf || ''); });
    return;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.ring[data-off]', root).forEach(c => { c.style.strokeDashoffset = c.dataset.off; });
    $$('[data-h]', root).forEach(b => { b.style.height = Math.max(b.dataset.h > 0 ? 4 : 0, +b.dataset.h) + '%'; });
    $$('.draw', root).forEach(p => p.classList.add('go'));
    $$('[data-count]', root).forEach(el => {
      if (el._done) return; el._done = true;
      const to = +el.dataset.count, dec = +el.dataset.dec, suf = el.dataset.suf || '', t0 = performance.now(), D = 900;
      const f = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
  }));
}

/* ================= Démarrage ================= */
onAuthStateChanged(auth, async user => {
  S.user = user;
  if (S.coopUnsub) { S.coopUnsub(); S.coopUnsub = null; }
  if (!user) { S.profile = null; return renderAuth(); }
  app.innerHTML = '<div class="loading">' + figureSVG('dip', 'big') + '</div>'; startFigures();
  try { const snap = await getDoc(uref()); S.profile = snap.exists() ? snap.data() : null; }
  catch (e) {
    console.error(e);
    app.innerHTML = '<div class="card pad"><h2>Pas de connexion</h2><p class="muted">La toute première ouverture a besoin du réseau.</p><button class="btn" onclick="location.reload()">Réessayer</button></div>';
    return;
  }
  if (!S.profile) return renderOnboarding();
  await loadAll();
  try { S.active = JSON.parse(localStorage.getItem(activeKey()) || 'null'); } catch { S.active = null; }
  if (S.active?.coopCode) listenCoop(S.active.coopCode);
  $('#nav').hidden = false;
  if (!location.hash) location.hash = S.active ? '#seance' : '#accueil';
  render();
  if (pendingJoin) openJoin(pendingJoin);
});

async function loadAll() {
  const get = async name => {
    try { const r = await getDocs(query(sub(name), orderBy('date', 'desc'), limit(500))); return r.docs.map(d => ({ id: d.id, ...d.data() })); }
    catch (e) { console.error(e); return []; }
  };
  [S.workouts, S.runs, S.weights, S.measures] = await Promise.all([get('workouts'), get('runs'), get('weights'), get('measures')]);
}

window.addEventListener('hashchange', () => render());
let chronoTimer = null;
const ORDER = ['accueil', 'seance', 'suivi', 'course', 'potes', 'profil', 'programme'];
let lastRoute = null;
// Historique de navigation interne : retenir la position de chaque page pour y revenir sans tout recharger
const navStack = [], scrollPos = {};
let curHash = null, navMode = 'new';
function render() {
  if (!S.user || !S.profile) return;
  const h = location.hash || '#accueil';
  if (h === curHash) navMode = 'same';
  else {
    if (curHash) scrollPos[curHash] = app.scrollTop;
    if (navStack.length > 1 && navStack[navStack.length - 2] === h) { navStack.pop(); navMode = 'back'; }
    else { navStack.push(h); navMode = 'new'; }
    curHash = h;
  }
  const nr = h.slice(1).split('/')[0];
  const canVT = navMode === 'new' && document.startViewTransition && lastRoute && lastRoute !== nr && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canVT) {
    const sub = (location.hash.split('/')[1] ? 1 : 0);
    document.documentElement.dataset.dir = ORDER.indexOf(nr) >= ORDER.indexOf(lastRoute) || sub ? 'fwd' : 'back';
    lastRoute = nr;
    document.startViewTransition(() => renderNow(true));
    return;
  }
  lastRoute = nr; renderNow(false);
}
function renderNow(viaVT) {
  clearInterval(chronoTimer);
  const route = (location.hash || '#accueil').slice(1), [r, param] = route.split('/');
  $$('#nav a').forEach(a => { const h = a.getAttribute('href').slice(1); a.classList.toggle('on', h === r || (r === 'seance' && h === 'accueil') || (r === 'programme' && h === 'profil')); });
  const views = { accueil: viewHome, seance: viewWorkout, suivi: viewSuivi, course: viewRun, potes: viewFriends, profil: viewProfile, programme: viewProgram };
  const calm = navMode !== 'new'; // retour arrière ou simple mise à jour : pas d'animations d'entrée
  const keep = navMode === 'same' ? app.scrollTop : navMode === 'back' ? (scrollPos[curHash] || 0) : 0;
  app.classList.remove('enter'); void app.offsetWidth; if (!viaVT && !calm) app.classList.add('enter');
  app.classList.toggle('calm', calm);
  $$('#app > *').forEach(el => el.remove());
  (views[r] || viewHome)(param);
  $$('#app > *').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 10)));
  app.scrollTop = keep;
  startFigures(); animateIn(app, calm);
  if (calm) requestAnimationFrame(() => requestAnimationFrame(() => { app.scrollTop = keep; setTimeout(() => app.classList.remove('calm'), 60); }));
}

/* ================= Connexion / inscription ================= */
function renderAuth(mode = 'login') {
  $('#nav').hidden = true;
  app.innerHTML = `
    <div class="auth">
      <div class="logo">${figureSVG('dip', 'big')}<h1>Deeps</h1><p class="muted">Ta muscu, tes courses, tes potes.</p></div>
      <form id="authForm" class="card pad">
        <h2>${mode === 'login' ? 'Connexion' : 'Créer un compte'}</h2>
        <label>E-mail<input name="email" type="email" required autocomplete="email"></label>
        <label>Mot de passe<input name="pass" type="password" required minlength="6" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"></label>
        <p class="err" id="authErr"></p>
        <button class="btn">${mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
        <button type="button" class="link" id="authSwitch">${mode === 'login' ? 'Pas encore de compte ? Inscris-toi' : 'Déjà un compte ? Connecte-toi'}</button>
        ${mode === 'login' ? '<button type="button" class="link" id="authReset">Mot de passe oublié</button>' : ''}
      </form>
    </div>`;
  startFigures();
  $('#authSwitch').onclick = () => renderAuth(mode === 'login' ? 'signup' : 'login');
  $('#authReset')?.addEventListener('click', async () => {
    const email = $('#authForm').email.value.trim();
    if (!email) return ($('#authErr').textContent = 'Entre ton e-mail d’abord.');
    try { await sendPasswordResetEmail(auth, email); toast('E-mail de réinitialisation envoyé'); } catch { $('#authErr').textContent = 'Impossible d’envoyer l’e-mail.'; }
  });
  $('#authForm').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target;
    try {
      if (mode === 'login') await signInWithEmailAndPassword(auth, f.email.value.trim(), f.pass.value);
      else await createUserWithEmailAndPassword(auth, f.email.value.trim(), f.pass.value);
    } catch (e) {
      const m = { 'auth/invalid-credential': 'E-mail ou mot de passe incorrect.', 'auth/email-already-in-use': 'Ce compte existe déjà.', 'auth/weak-password': 'Mot de passe trop court (6 caractères min.).' };
      $('#authErr').textContent = m[e.code] || 'Erreur : ' + e.code;
    }
  };
}

function renderOnboarding() {
  $('#nav').hidden = true;
  app.innerHTML = `
    <form id="onb" class="card pad">
      <h2>Bienvenue sur Deeps</h2>
      <p class="muted">Quelques infos pour calculer tes calories.</p>
      <label>Prénom ou pseudo<input name="name" required maxlength="24"></label>
      <div class="row2">
        <label>Sexe<select name="sex"><option value="H">Homme</option><option value="F">Femme</option></select></label>
        <label>Âge<input name="age" type="number" inputmode="numeric" min="12" max="99" required></label>
      </div>
      <div class="row2">
        <label>Taille (cm)<input name="height" type="number" inputmode="numeric" min="120" max="230" required></label>
        <label>Poids (kg)<input name="weight" inputmode="decimal" required></label>
      </div>
      <h3>Ton programme</h3>
      ${Object.entries(TEMPLATES).map(([k, t], i) => `
        <label class="choice"><input type="radio" name="tpl" value="${k}" ${i === 0 ? 'checked' : ''}><span><b>${esc(t.label)}</b><small>${esc(t.desc)}</small></span></label>`).join('')}
      <p class="muted small">Tu pourras tout modifier ensuite.</p>
      <button class="btn">C’est parti</button>
    </form>`;
  $('#onb').onsubmit = ev => {
    ev.preventDefault();
    if (busy(ev)) return;
    const f = ev.target, code = code6(), tpl = TEMPLATES[f.tpl.value];
    S.profile = {
      name: f.name.value.trim(), sex: f.sex.value, age: +f.age.value, height: +f.height.value, weight: num(f.weight.value),
      code, friends: [], createdAt: Date.now(), goals: { sessions: 4, kcal: 2000, km: 10 },
      program: { template: f.tpl.value, sessions: clone(tpl.sessions), next: 0, cycleStart: Date.now(), cycleWeeks: 4 },
    };
    saveProfile(); save(doc(db, 'codes', code), { uid: S.user.uid }); savePublic();
    const wid = newId(), wEntry = { date: Date.now(), weight: S.profile.weight };
    S.weights = [{ id: wid, ...wEntry }]; save(doc(sub('weights'), wid), wEntry);
    $('#nav').hidden = false; location.hash = '#accueil'; render();
    if (pendingJoin) openJoin(pendingJoin);
  };
}

/* ================= Modale / feuille d'actions ================= */
function modal(html, onClose) {
  const m = $('#modal');
  m.innerHTML = `<div class="sheet"><div class="grab"></div><button class="x" data-close aria-label="Fermer">✕</button>${html}</div>`;
  m.hidden = false; requestAnimationFrame(() => m.classList.add('open'));
  m._onClose = onClose; startFigures(); animateIn(m);
  return m;
}
function closeModal() {
  const m = $('#modal'); if (m.hidden) return;
  if (m._onClose) m._onClose(); m._onClose = null;
  m.classList.remove('open'); setTimeout(() => { if (!m.classList.contains('open')) { m.hidden = true; m.innerHTML = ''; } }, 260);
}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
function actionSheet(title, actions) {
  modal(`<h3>${esc(title)}</h3><div class="acts">${actions.map((a, i) => `<button class="act ${a.danger ? 'danger' : ''}" data-ai="${i}">${a.icon || ''}<span>${esc(a.label)}</span></button>`).join('')}</div>`);
  $('#modal .acts').onclick = e => { const b = e.target.closest('[data-ai]'); if (b) { closeModal(); setTimeout(() => actions[+b.dataset.ai].run(), 50); } };
}
function pickExercise(cb, families, title) {
  const list = Object.entries(EX).filter(([, e]) => !families || families.includes(e.f));
  const groups = {};
  list.forEach(([id, e]) => (groups[e.f] = groups[e.f] || []).push([id, e]));
  modal(`<h2>${esc(title || 'Choisir un exercice')}</h2>
    ${families ? '' : '<input id="pkSearch" placeholder="Rechercher un exercice" autocomplete="off">'}
    <div id="pkList">${Object.entries(groups).map(([f, arr]) => `<h4>${esc(FAMILIES[f] || f)}</h4>${arr.map(([id, e]) => `<button class="pick" data-id="${id}" data-n="${esc(e.n.toLowerCase())}">${figureSVG(e.p, 'mini')}<span>${esc(e.n)}${e.d ? `<small>${esc(e.d)}</small>` : ''}</span></button>`).join('')}`).join('')}</div>
    ${families ? '<button class="btn ghost" id="pkAll">Voir tous les exercices</button>' : ''}`);
  $('#pkList').onclick = e => { const b = e.target.closest('.pick'); if (b) { closeModal(); cb(b.dataset.id); } };
  $('#pkSearch')?.addEventListener('input', e => { const q = e.target.value.toLowerCase(); $$('#pkList .pick').forEach(b => (b.hidden = !b.dataset.n.includes(q))); });
  $('#pkAll')?.addEventListener('click', () => pickExercise(cb));
}
const defaultTarget = id => ({ w: { sets: 3, min: 8, max: 12 }, r: { sets: 3, min: 12, max: 20 }, s: { sets: 3, min: 30, max: 60 }, c: { sets: 1, min: 30, max: 30 } }[exType(id)]);

/* ================= Accueil ================= */
const mainSessions = () => S.profile.program.sessions.filter(s => s.cat !== 'bonus');
function nextSession() { const m = mainSessions(); return m.length ? m[(S.profile.program.next || 0) % m.length] : null; }
const estMin = s => Math.round(s.ex.reduce((a, e) => a + (exType(e.exId) === 'c' ? 1 : e.sets * 2.5), 0) / 5) * 5;
function greeting() { const h = new Date().getHours(); return h < 6 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; }

function hypeLine(nx) {
  const up = nx.ex.filter(e => suggestion(e.exId, e)?.up).length, g = goals(), wk = weekStats(weekStart(Date.now()));
  if (up) return `${up} exercice${up > 1 ? 's' : ''} prêt${up > 1 ? 's' : ''} à monter en charge. On pousse ?`;
  if (wk.sessions === g.sessions - 1) return 'Plus qu’une séance pour boucler ta semaine.';
  if (!S.workouts.length) return 'Première séance : on pose les bases.';
  const lines = ['Aujourd’hui on bat la dernière fois.', 'Une rep de plus que la dernière fois, c’est tout.', 'Le plus dur, c’est d’appuyer sur Commencer.', 'Chaque série compte. Go.'];
  return lines[new Date().getDate() % lines.length];
}
const isoWeek = ts => { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(), 0, 4); return 1 + Math.round(((d - w1) / DAY - 3 + (w1.getDay() + 6) % 7) / 7); };

/* ---- Suggestions intelligentes ---- */
function suggestions() {
  const p = S.profile, g = goals(), out = [], dis = p.sugDismissed || {}, now = Date.now();
  const ok = k => !dis[k] || now - dis[k] > 14 * DAY;
  const nx = nextSession();
  if (nx) nx.ex.forEach((e, ei) => {
    if (out.length > 2) return;
    if (stagnates(e.exId)) {
      const alts = Object.keys(EX).filter(id => id !== e.exId && EX[id].f === EX[e.exId].f && !nx.ex.some(x => x.exId === id));
      const k = 'stag_' + e.exId;
      if (alts.length && ok(k)) out.push({ k, text: `Tu stagnes au ${exName(e.exId)} depuis 3 séances. Passer au ${exName(alts[0])} dans ${nx.name} ?`, yes: 'Changer',
        run: () => { nx.ex[ei].exId = alts[0]; saveProfile(); toast('Exercice remplacé'); } });
    } else {
      const sg = suggestion(e.exId, e), k = 'up_' + e.exId + '_' + (sg?.w || '');
      if (sg?.up && ok(k)) out.push({ k, text: `Objectif atteint au ${exName(e.exId)} : ${kg(sg.w)} kg à la prochaine séance.`, yes: 'OK' });
    }
  });
  const ws = weekStart(now), done = weekStats(ws).sessions, daysLeft = 7 - Math.floor((now - ws) / DAY);
  const left = g.sessions - done, kw = 'week_' + ws;
  if (left > 0 && left >= daysLeft - 1 && ok(kw)) out.push({ k: kw, text: `Encore ${left} séance${left > 1 ? 's' : ''} pour ton objectif, et ${daysLeft} jour${daysLeft > 1 ? 's' : ''} restant${daysLeft > 1 ? 's' : ''} cette semaine.`, yes: 'Compris' });
  const lastW = S.weights[0]?.date || 0, kp = 'weigh_' + Math.floor(now / (7 * DAY));
  if (now - lastW > 7 * DAY && ok(kp)) out.push({ k: kp, text: `Pas de pesée depuis ${Math.floor((now - lastW) / DAY)} jours. Une petite mise à jour ?`, yes: 'Ajouter', run: () => (location.hash = '#suivi/poids') });
  return out.slice(0, 2);
}

function viewHome() {
  const p = S.profile, pr = p.program, g = goals(), nx = nextSession();
  const ws = weekStart(Date.now()), wk = weekStats(ws), st = streak();
  const cycleDue = pr.sessions.length && Date.now() - (pr.cycleStart || 0) > (pr.cycleWeeks || 4) * 7 * DAY;
  const lastOf = nx ? S.workouts.find(w => w.sessionId === nx.id) : null;
  const w7 = S.weights.filter(w => w.date > Date.now() - 7 * DAY), wp = S.weights.filter(w => w.date <= Date.now() - 7 * DAY && w.date > Date.now() - 14 * DAY);
  const avg = a => a.reduce((s, w) => s + w.weight, 0) / a.length, wAvg = w7.length ? avg(w7) : S.weights[0]?.weight, wDelta = w7.length && wp.length ? avg(w7) - avg(wp) : null;
  const sugs = suggestions(); S._sugs = sugs;
  const recent = [...S.workouts.slice(0, 4).map(w => ({ d: w.date, t: w.sessionName, s: `${dur(w.duration)} · ${int(w.tonnage || 0)} kg${w.prs ? ` · ${w.prs} record${w.prs > 1 ? 's' : ''}` : ''}`, fig: 'curl' })),
    ...S.runs.slice(0, 4).map(r => ({ d: r.date, t: `Course ${kg(r.km)} km`, s: `${dur(r.sec)} · ${pace(r.km, r.sec)}`, fig: 'run' }))].sort((a, b) => b.d - a.d).slice(0, 3);
  const heroFig = nx ? EX[nx.ex[0]?.exId]?.p : 'dip';
  app.innerHTML = `
    <header class="lt"><div><p class="eyebrow">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · Semaine ${isoWeek(Date.now())}</p><h1>${greeting()} ${esc(p.name)}</h1></div>
      <a href="#profil" class="avlink">${avatar(p.photo, p.name, 40)}</a></header>
    ${S.active ? `<div class="card live pad"><div><p class="eyebrow">En cours</p><h3>${esc(S.active.sessionName)}</h3></div><button class="wpill lime" data-go="#seance">Reprendre <i>${I.chevR}</i></button></div>` : ''}
    <div class="card kz-hero">
      <div class="kz-art">${figureSVG(heroFig, 'iri')}</div>
      <div class="kz-count"><p class="eyebrow">Semaine</p>
        <div class="kz-num"><span>${countEl(wk.sessions)}</span><em>/${g.sessions}</em></div>
        <div class="dashes">${Array.from({ length: g.sessions }, (_, i) => `<i class="${i < wk.sessions ? 'on' : ''}" style="--k:${i / Math.max(1, g.sessions - 1)};--n:${i}"></i>`).join('')}</div>
        ${st.n ? `<span class="kz-streak">${I.flame}${st.n} sem.</span>` : ''}</div>
      ${nx ? `<div class="kz-next glass"><p class="eyebrow iri-t">Prochaine séance · ~${estMin(nx)} min</p><b>${esc(nx.name)}</b>
        <span>${nx.ex.length} exercices${lastOf ? ` · dernière fois ${ago(lastOf.date)}` : ''}</span>
        <p class="hype">${esc(hypeLine(nx))}</p>
        <button class="wpill lime big" data-start="${nx.id}" ${S.active ? 'disabled' : ''}>Commencer <i>${I.play}</i></button></div>`
        : `<div class="kz-next glass"><b>Pas encore de séance</b><button class="wpill big" data-go="#programme">Créer mon programme <i>${I.chevR}</i></button></div>`}
    </div>
    <div class="grid2">
      <a class="card pad kz-tile" href="#suivi/poids"><p class="eyebrow">Poids · moyenne 7 jours</p><b>${wAvg ? kg(Math.round(wAvg * 10) / 10) : '—'}<small>kg</small></b>
        <span class="small ${wDelta == null ? 'muted' : 'iri-t'}">${wDelta == null ? 'pas assez de pesées' : `${wDelta > 0 ? '+' : ''}${kg(Math.round(wDelta * 10) / 10)} kg cette semaine`}</span>${spark(S.weights.slice(0, 14).reverse().map(w => w.weight), 'url(#iriH)')}</a>
      <a class="card pad kz-tile" href="#suivi"><p class="eyebrow">Cette semaine</p><b>${countEl(wk.kcal)}<small>kcal</small></b>
        <span class="small muted">${kg(Math.round(wk.km * 10) / 10)} / ${g.km} km courus · ${mins(wk.sec)} min</span><div class="iribar"><i style="width:${Math.min(100, wk.kcal / g.kcal * 100)}%"></i></div></a>
    </div>
    ${sugs.length || cycleDue ? `<div class="card pad"><div class="kz-h"><h3>Suggestions</h3><span class="muted small">à toi de voir</span></div>
      ${cycleDue ? `<div class="sug"><p>${pr.cycleWeeks || 4} semaines sur le même programme. On change quelques exercices ?</p><div><button class="wpill" id="cycleGo">Voir <i>${I.check}</i></button></div></div>` : ''}
      ${sugs.map((s, i) => `<div class="sug"><p>${esc(s.text)}</p><div><button class="wpill" data-sug="${i}" data-yes>${esc(s.yes)} <i>${I.check}</i></button><button class="link" data-sug="${i}">Non merci</button></div></div>`).join('')}</div>` : ''}
    ${nx ? `<div class="card fold-card ${S.foldOpen ? 'open' : ''}"><button class="fold-head" data-fold><div><h3>Voir la séance</h3><span class="muted small">${esc(nx.name)} · ${nx.ex.length} exercices</span></div><span class="chev">${I.down}</span></button>
      <div class="fold"><div><div class="kz-list">${nx.ex.map(e => `<div class="kz-row">${figureSVG(EX[e.exId]?.p, 'mini')}<span>${esc(exName(e.exId))}</span><em>${esc(targetTxt(e.exId, e))}</em></div>`).join('')}</div></div></div></div>` : ''}
    <div class="quick">
      <button id="otherSess">${I.swap}<span>Autre séance</span></button>
      <button id="joinBtn">${I.qr}<span>Rejoindre</span></button>
      <button data-go="#course">${I.run}<span>Course</span></button>
    </div>
    ${recent.length ? `<div class="card pad"><div class="kz-h"><h3>Activité récente</h3></div><div class="kz-list">${recent.map(x => `<div class="kz-row">${figureSVG(x.fig, 'mini')}<span>${esc(x.t)}<small>${esc(x.s)}</small></span><em>${dshort(x.d)}</em></div>`).join('')}</div></div>` : ''}`;
  $('#otherSess').onclick = () => {
    if (S.active) return toast('Termine d’abord ta séance en cours');
    modal(`<h2>Choisir une séance</h2>${pr.sessions.map(s => `<button class="pick" data-start="${s.id}">${figureSVG(EX[s.ex[0]?.exId]?.p, 'mini')}<span><b>${esc(s.name)}</b><small>${s.ex.length} exercices · ~${estMin(s)} min</small></span></button>`).join('')}`);
  };
  $('#joinBtn').onclick = () => openJoin();
  $('#cycleGo')?.addEventListener('click', openCycle);
  $('[data-fold]')?.addEventListener('click', e => { S.foldOpen = !S.foldOpen; e.currentTarget.closest('.fold-card').classList.toggle('open', S.foldOpen); });
  $$('[data-sug]').forEach(b => b.onclick = () => {
    const s = S._sugs[+b.dataset.sug]; if (!s) return;
    p.sugDismissed = { ...(p.sugDismissed || {}), [s.k]: Date.now() }; saveProfile();
    if (b.hasAttribute('data-yes') && s.run) s.run();
    const row = b.closest('.sug'); row.classList.add('gone'); setTimeout(() => render(), 300);
  });
}

document.addEventListener('click', e => {
  const bk = e.target.closest('a.back');
  if (bk && navStack.length > 1 && navStack[navStack.length - 2] === bk.getAttribute('href')) { e.preventDefault(); if (bk.id === 'cancelProg') draft = null; history.back(); return; }
  const go = e.target.closest('[data-go]');
  if (go) { e.preventDefault(); closeModal(); location.hash = go.dataset.go; return; }
  const st = e.target.closest('[data-start]');
  if (st && !st.disabled) {
    const s = S.profile.program.sessions.find(x => x.id === st.dataset.start);
    if (s) { closeModal(); startWorkout(s); }
  }
});

/* ================= Cycles ================= */
function openCycle() {
  const pr = S.profile.program, props = [];
  pr.sessions.forEach((s, si) => {
    const alts = e => Object.keys(EX).filter(id => id !== e.exId && EX[id].f === EX[e.exId]?.f && !s.ex.some(x => x.exId === id) && EX[id].f !== 'etirements');
    s.ex.map((e, ei) => ({ e, ei })).filter(({ e }) => alts(e).length).sort(() => Math.random() - 0.5).slice(0, 2)
      .forEach(({ e, ei }) => { const a = alts(e); props.push({ si, ei, from: e.exId, to: a[Math.floor(Math.random() * a.length)] }); });
  });
  modal(`<h2>Nouveau cycle</h2><p class="muted">Coche les changements à garder. La structure de tes séances reste la même.</p>
    ${props.map((x, i) => `<label class="choice"><input type="checkbox" data-i="${i}" checked><span><b>${esc(pr.sessions[x.si].name)}</b><small>${esc(exName(x.from))} → ${esc(exName(x.to))}</small></span></label>`).join('') || '<p>Aucune variante disponible.</p>'}
    <button class="btn" id="cyOk">Appliquer</button><button class="btn ghost" id="cyLater">Me le rappeler dans 1 semaine</button><button class="link" id="cyNo">Garder mon programme</button>`);
  $('#cyOk').onclick = () => {
    $$('#modal input[data-i]').forEach(c => { if (c.checked) { const x = props[c.dataset.i]; pr.sessions[x.si].ex[x.ei].exId = x.to; } });
    pr.cycleStart = Date.now(); saveProfile(); closeModal(); render(); toast('Programme mis à jour');
  };
  $('#cyLater').onclick = () => { pr.cycleStart = Date.now() - ((pr.cycleWeeks || 4) * 7 - 7) * DAY; saveProfile(); closeModal(); render(); };
  $('#cyNo').onclick = () => { pr.cycleStart = Date.now(); saveProfile(); closeModal(); render(); };
}

/* ================= Séance en cours ================= */
function makeItem(e) {
  const target = { sets: e.sets, min: e.min, max: e.max }, sg = suggestion(e.exId, target);
  return { key: newId(), exId: e.exId, orig: e.exId, target, later: false, sets: Array.from({ length: e.sets }, () => ({ w: sg?.w ?? '', r: '', fail: false, done: false })) };
}
function startWorkout(session, coop) {
  S.active = { id: newId(), sessionId: session.id, sessionName: session.name, cat: session.cat, start: Date.now(), items: session.ex.map(makeItem), coopCode: coop?.code || null, isGuest: !!coop };
  S.openKey = S.active.items[0]?.key; persistActive();
  if (coop) listenCoop(coop.code);
  location.hash = '#seance'; render();
}
const itemDone = it => it.sets.length > 0 && it.sets.every(s => s.done);
function progress() { const A = S.active; const t = A.items.reduce((a, i) => a + i.sets.length, 0), d = A.items.reduce((a, i) => a + i.sets.filter(s => s.done).length, 0); return { t, d, p: t ? d / t : 0 }; }

function viewWorkout() {
  const A = S.active;
  if (!A) { location.hash = '#accueil'; return; }
  if (!A.items.find(i => i.key === S.openKey)) S.openKey = (A.items.find(i => !itemDone(i) && !i.later) || A.items[0])?.key;
  app.innerHTML = `
    <header class="whead">
      <div class="wtop"><div><p class="eyebrow">${esc(A.sessionName)}</p><div class="chrono" id="chrono">0:00</div></div>
        <div class="wbtns">${A.isGuest ? '' : `<button class="round" id="invite" aria-label="Inviter">${A.coopCode ? `<span class="code">${A.coopCode}</span>` : I.users}</button>`}
        <button class="pill lime" id="finish">Terminer</button></div></div>
      <div class="pbar"><i id="pbar"></i></div><p class="muted small" id="ptxt"></p>
    </header>
    <div id="coopStrip">${coopStripHTML()}</div>
    <div id="wlist"></div>
    <div class="addrow"><button class="pill ghost" id="addCore">${I.core}<span>Abdos et étirements</span></button><button class="pill ghost" id="addEx">${I.plus}<span>Exercice</span></button></div>
    <button class="link danger" id="abandon">Abandonner la séance</button>`;
  renderWList();
  const tick = () => {
    const c = $('#chrono'); if (c) c.textContent = dur((Date.now() - A.start) / 1000);
    if (S.timer) { const el = $('[data-timer]'); if (el) el.textContent = Math.floor((Date.now() - S.timer.start) / 1000) + ' s'; }
  };
  tick(); chronoTimer = setInterval(tick, 250);
  $('#invite')?.addEventListener('click', createCoop);
  $('#finish').onclick = finishWorkout;
  $('#abandon').onclick = () => { if (confirm('Abandonner sans enregistrer ?')) { leaveCoop(); S.active = null; S.timer = null; persistActive(); location.hash = '#accueil'; } };
  const add = id => { const it = makeItem({ exId: id, ...defaultTarget(id) }); A.items.push(it); A.askedEnd = false; S.openKey = it.key; persistActive(); pushCoopProgress(); renderWList(); setTimeout(() => $(`[data-key="${it.key}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); };
  $('#addEx').onclick = () => pickExercise(add);
  $('#addCore').onclick = () => pickExercise(add, ['abdos', 'etirements'], 'Abdos et étirements');
}
let lastDone = -1;
function updateProgress() {
  const pr = progress(), b = $('#pbar'), t = $('#ptxt');
  if (b) { b.style.width = pr.p * 100 + '%'; if (lastDone >= 0 && pr.d > lastDone) { b.parentElement.classList.remove('bump'); void b.offsetWidth; b.parentElement.classList.add('bump'); } }
  lastDone = pr.d;
  if (t) t.textContent = `${pr.d} / ${pr.t} séries${pr.d === pr.t && pr.t ? ' · tout est fait, bien joué !' : ''}`;
}
function renderWList(just) {
  const A = S.active, el = $('#wlist'); if (!el) return;
  const now = A.items.filter(i => !i.later), later = A.items.filter(i => i.later);
  el.innerHTML = now.map(it => itemHTML(it, just)).join('') + (later.length ? `<h3 class="sec">En attente</h3>${later.map(it => itemHTML(it, just)).join('')}` : '');
  updateProgress(); startFigures();
}

function itemHTML(it, just) {
  const e = EX[it.exId] || { n: it.exId, p: 'curl' }, t = exType(it.exId);
  const doneN = it.sets.filter(s => s.done).length, open = S.openKey === it.key, complete = itemDone(it);
  const pct = it.sets.length ? doneN / it.sets.length : 0, C = 2 * Math.PI * 13;
  const mini = `<svg class="miniring" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" class="mr-bg"/><circle cx="16" cy="16" r="13" class="mr" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 16 16)"/></svg>`;
  const head = `<button class="exrow" data-toggle>${figureSVG(e.p, 'mini')}<div class="exn"><b>${esc(e.n)}</b><span class="muted small">${complete ? 'Terminé' : t === 'c' ? esc(targetTxt(it.exId, it.target)) : `${doneN}/${it.sets.length} séries · ${esc(targetTxt(it.exId, it.target))}`}</span></div>${complete ? `<span class="okdot">${I.check}</span>` : mini}</button>`;
  if (!open) return `<div class="card ex ${complete ? 'complete' : ''}" data-key="${it.key}">${head}</div>`;
  const last = exHistory(it.exId)[0], best = bestSet(it.exId), sg = suggestion(it.exId, it.target);
  const rows = t === 'c'
    ? `<button class="donebig ${it.sets[0]?.done ? 'on' : ''} ${just?.key === it.key ? 'pop' : ''}" data-check="0">${I.check}<span>${it.sets[0]?.done ? 'Fait' : 'Marquer comme fait'}</span></button>`
    : `<div class="sets t-${t}"><div class="setrow head"><span></span>${t === 'w' ? '<span>kg</span>' : ''}<span>${t === 's' ? 'secondes' : 'reps'}</span>${t !== 's' ? '<span></span>' : ''}<span></span></div>
      ${it.sets.map((s, i) => {
        const timing = S.timer && S.timer.key === it.key && S.timer.i === i;
        return `<div class="swipe-wrap"><div class="swipe-bg">${I.trash}<span>Supprimer</span></div><div class="setrow ${s.done ? 'done' : ''} ${s.pr ? 'pr' : ''} ${just?.key === it.key && just.i === i ? 'pop' : ''}" data-i="${i}">
        <span class="sn">${i + 1}</span>
        ${t === 'w' ? `<input inputmode="decimal" data-f="w" value="${s.w === '' ? '' : kg(s.w)}" placeholder="${last?.sets[i] ? kg(last.sets[i].w) : 'kg'}">` : ''}
        ${t === 's' ? (timing ? `<button class="timer on" data-timer-btn><span data-timer>0 s</span><small>Stop</small></button>` : `<div class="tin"><input inputmode="numeric" data-f="r" value="${s.r}" placeholder="${it.target.min}-${it.target.max}"><button class="tplay" data-timer-btn aria-label="Chrono">${I.play}</button></div>`)
          : `<input inputmode="numeric" data-f="r" value="${s.r}" placeholder="${last?.sets[i] ? last.sets[i].r : it.target.min + (it.target.max !== it.target.min ? '-' + it.target.max : '')}">`}
        ${t !== 's' ? `<button class="failbtn ${s.fail ? 'on' : ''}" data-fail>échec</button>` : ''}
        <button class="ok" data-ok aria-label="Valider">${I.check}</button></div></div>`;
      }).join('')}</div>`;
  return `<div class="card ex open" data-key="${it.key}">${head}
    <div class="exbody">
      <div class="figpanel">${figureSVG(e.p, 'big iri')}${e.fail && t !== 'c' ? '<span class="tag">échec possible sur la dernière série</span>' : ''}</div>
      ${t !== 'c' ? `<div class="statpills">
        ${statBlock(last ? `Dernière fois · ${agoShort(last.date)}` : 'Dernière fois', it.exId, last?.sets)}
        ${statBlock('Record', it.exId, best ? [best] : null, 'record')}</div>
        ${sg ? `<p class="hint ${sg.up ? 'up' : ''}">${sg.up ? I.up : I.chevR}<span>${esc(sg.text)}</span></p>` : ''}
        ${stagnates(it.exId) ? `<p class="hint warn">${I.swap}<span>Pas de progrès depuis 3 séances. <button class="link inl" data-alt>Essayer une variante</button></span></p>` : ''}` : ''}
      ${it.exId !== it.orig ? `<p class="muted small">Alternative à ${esc(exName(it.orig))}</p>` : ''}
      ${rows}
      <div class="exfoot">${t !== 'c' ? `<div class="stepper"><button data-delset aria-label="Retirer une série">${I.minus}</button><span>${it.sets.length} série${it.sets.length > 1 ? 's' : ''}</span><button data-addset aria-label="Ajouter une série">${I.plus}</button></div>` : '<span></span>'}<button class="round" data-more aria-label="Plus d’options">${I.dots}</button></div>
    </div></div>`;
}

function readRow(row) { return { w: num(row.querySelector('[data-f=w]')?.value), r: Math.round(num(row.querySelector('[data-f=r]')?.value)) }; }
function validateSet(it, i, vals) {
  const s = it.sets[i], t = exType(it.exId);
  Object.assign(s, t === 'w' ? vals : { w: 0, r: vals.r }, { done: true });
  const best = bestSet(it.exId), sessionBest = Math.max(0, ...it.sets.filter((x, j) => j !== i && x.done).map(x => score(it.exId, x)));
  if (best && score(it.exId, s) > Math.max(best.v, sessionBest)) {
    s.pr = true; banner('Nouveau record !', `${exName(it.exId)} · ${fmtSet(it.exId, s)}`); haptic(3);
    const r = $(`[data-key="${it.key}"] [data-i="${i}"]`)?.getBoundingClientRect(); if (r) confetti(r.left + r.width / 2, r.top);
  }
  const nx = it.sets.find(x => !x.done); if (nx && t === 'w' && nx.w === '') nx.w = s.w;
  if (!s.pr) haptic(1);
  afterChange(it, i);
}
function afterChange(it, i) {
  persistActive(); pushCoopProgress();
  if (itemDone(it)) {
    const nextIt = S.active.items.find(x => !itemDone(x) && !x.later);
    setTimeout(() => {
      S.openKey = nextIt?.key || null; renderWList();
      if (nextIt) $(`[data-key="${nextIt.key}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      askFinish();
    }, 650);
  }
  renderWList({ key: it.key, i });
}
// Dernière série validée : on propose de terminer la séance (une seule fois)
function askFinish() {
  const A = S.active, pr = A ? progress() : null;
  if (!A || !pr.t || pr.d < pr.t || A.askedEnd) return;
  A.askedEnd = true; persistActive();
  modal(`<div class="done">${figureSVG('ohp', 'big iri')}
    <h2>Dernière série validée !</h2><p class="muted">${pr.t} séries en ${dur((Date.now() - A.start) / 1000)}. On termine la séance ?</p>
    <button class="btn lime" id="askEnd">Terminer la séance</button>
    <button class="link" data-close>Continuer encore un peu</button></div>`);
  $('#askEnd').onclick = () => { closeModal(); setTimeout(finishWorkout, 280); };
}

app.addEventListener('input', e => {
  const inp = e.target.closest('.setrow input'); if (!inp || !S.active) return;
  const it = S.active.items.find(i => i.key === inp.closest('.ex').dataset.key), s = it.sets[+inp.closest('.setrow').dataset.i];
  s[inp.dataset.f] = inp.value === '' ? '' : inp.dataset.f === 'w' ? num(inp.value) : Math.round(num(inp.value));
  persistActive();
});

app.addEventListener('click', e => {
  const card = e.target.closest('.ex'); if (!card || !S.active) return;
  const A = S.active, it = A.items.find(i => i.key === card.dataset.key); if (!it) return;
  const row = e.target.closest('.setrow'), i = row ? +row.dataset.i : -1, s = row ? it.sets[i] : null;
  if (Date.now() - dragEndAt < 350) return;
  if (e.target.closest('[data-toggle]')) { S.openKey = S.openKey === it.key ? null : it.key; renderWList(); return; }
  if (e.target.closest('[data-fail]') && s) { s.fail = !s.fail; persistActive(); return renderWList(); }
  if (e.target.closest('[data-check]')) { it.sets.forEach(x => { x.done = !it.sets[0].done; x.r = 0; x.w = 0; }); return afterChange(it, 0); }
  if (e.target.closest('[data-timer-btn]') && s) {
    if (S.timer && S.timer.key === it.key && S.timer.i === i) { const sec = Math.floor((Date.now() - S.timer.start) / 1000); S.timer = null; if (sec > 0) return validateSet(it, i, { w: 0, r: sec }); return renderWList(); }
    S.timer = { key: it.key, i, start: Date.now() }; return renderWList();
  }
  if (e.target.closest('[data-ok]') && s) {
    if (s.done) { s.done = false; s.pr = false; persistActive(); pushCoopProgress(); return renderWList(); }
    const v = readRow(row);
    if (!v.r) return toast(exType(it.exId) === 's' ? 'Entre la durée ou lance le chrono' : 'Entre le nombre de répétitions');
    return validateSet(it, i, v);
  }
  if (e.target.closest('[data-delset]')) {
    if (it.sets.length <= 1) return toast('Il faut au moins une série');
    let idx = -1; for (let k = it.sets.length - 1; k >= 0; k--) if (!it.sets[k].done) { idx = k; break; }
    if (idx < 0) { if (!confirm('Toutes les séries sont validées. Retirer la dernière ?')) return; idx = it.sets.length - 1; }
    if (S.timer && S.timer.key === it.key) S.timer = null;
    const row = $(`[data-key="${it.key}"] .setrow[data-i="${idx}"]`);
    const go = () => { it.sets.splice(idx, 1); persistActive(); pushCoopProgress(); renderWList(); };
    if (row) { row.classList.add('leaving'); setTimeout(go, 220); } else go();
    return;
  }
  if (e.target.closest('[data-addset]')) { const l = it.sets[it.sets.length - 1]; it.sets.push({ w: l ? l.w : '', r: '', fail: false, done: false }); S.active.askedEnd = false; persistActive(); renderWList(); $(`[data-key="${it.key}"] .setrow[data-i="${it.sets.length - 1}"]`)?.classList.add('entering'); return; }
  const alt = () => pickExercise(id => { const fresh = makeItem({ exId: id, sets: it.target.sets, min: it.target.min, max: it.target.max }); it.exId = id; it.sets = fresh.sets; persistActive(); renderWList(); toast('Alternative : ' + exName(id)); }, [EX[it.exId]?.f], 'Alternatives');
  if (e.target.closest('[data-alt]')) return alt();
  if (e.target.closest('[data-more]')) {
    if (S.timer && S.timer.key === it.key) S.timer = null;
    const acts = [
      { label: 'Alternative (machine prise)', icon: I.swap, run: alt },
      { label: it.later ? 'Reprendre maintenant' : 'Plus tard', icon: I.later, run: () => { it.later = !it.later; if (it.later) S.openKey = (A.items.find(x => !itemDone(x) && !x.later) || {}).key; persistActive(); renderWList(); } },
    ];
    if (EX[it.exId]?.bar) acts.push({ label: 'Calcul des disques', icon: I.disc, run: () => openPlates(num(it.sets.find(x => !x.done)?.w || it.sets[0]?.w)) });
    acts.push({ label: 'Retirer de la séance', icon: I.trash, danger: true, run: () => { A.items = A.items.filter(x => x !== it); persistActive(); pushCoopProgress(); renderWList(); } });
    return actionSheet(exName(it.exId), acts);
  }
});

function openPlates(w) {
  modal(`<h2>Calcul des disques</h2>
    <div class="row2"><label>Charge totale (kg)<input id="plW" inputmode="decimal" value="${w ? kg(w) : ''}"></label>
    <label>Barre (kg)<select id="plB"><option>20</option><option>15</option><option>10</option></select></label></div>
    <div id="plOut" class="plates"></div>`);
  const calc = () => {
    const total = num($('#plW').value), bar = num($('#plB').value);
    let side = (total - bar) / 2;
    if (side < 0) return ($('#plOut').innerHTML = '<p class="muted">Charge inférieure au poids de la barre.</p>');
    const out = [];
    for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (side >= p - 1e-9) { out.push(p); side -= p; }
    $('#plOut').innerHTML = `<p>De chaque côté :</p><div class="barviz"><span class="sleeve"></span>${out.map(p => `<span class="plate" style="--h:${40 + p * 2.4}px">${kg(p)}</span>`).join('') || '<span class="muted">barre seule</span>'}</div>${side > 0.01 ? `<p class="muted small">Il reste ${kg(side)} kg par côté impossibles avec des disques standards.</p>` : ''}`;
  };
  $('#plW').oninput = calc; $('#plB').onchange = calc; calc();
}

let finishing = false;
function finishWorkout() {
  const A = S.active;
  if (!A || finishing) return;
  const ex = A.items.map(i => ({ exId: i.exId, sets: i.sets.filter(s => s.done).map(s => ({ w: s.w || 0, r: s.r || 0, fail: !!s.fail, ...(s.pr ? { pr: true } : {}) })) })).filter(x => x.sets.length);
  if (!ex.length) { if (confirm('Aucune série validée. Abandonner la séance ?')) { leaveCoop(); S.active = null; persistActive(); location.hash = '#accueil'; } return; }
  const left = progress(); if (left.d < left.t && !confirm(`Il reste ${left.t - left.d} série(s). Terminer quand même ?`)) return;
  const duration = Math.round((Date.now() - A.start) / 1000);
  const w = {
    date: A.start, end: Date.now(), sessionId: A.sessionId, sessionName: A.sessionName, cat: A.cat, duration,
    kcal: kcalFor(5, duration / 60), tonnage: Math.round(ex.filter(x => exType(x.exId) === 'w').reduce((a, x) => a + x.sets.reduce((b, s) => b + s.w * s.r, 0), 0)),
    prs: ex.reduce((a, x) => a + x.sets.filter(s => s.pr).length, 0), coop: A.coopCode || null, ex,
  };
  S.workouts.unshift({ id: A.id, ...w }); save(doc(sub('workouts'), A.id), w);
  const pr = S.profile.program, mains = mainSessions();
  if (A.cat !== 'bonus' && mains.length) {
    const idx = mains.findIndex(s => s.id === A.sessionId);
    if (idx >= 0) pr.next = (idx + 1) % mains.length;
    else if (A.isGuest && nextSession()?.cat === A.cat) pr.next = ((pr.next || 0) + 1) % mains.length;
    saveProfile();
  }
  postActivity(`a terminé ${A.sessionName}${A.coopCode ? ' en coop' : ''} · ${dur(duration)} · ${int(w.tonnage)} kg soulevés${w.prs ? ` · ${w.prs} record${w.prs > 1 ? 's' : ''} !` : ''}`);
  if (A.coopCode && !A.isGuest) updateDoc(doc(db, 'coop', A.coopCode), { active: false }).catch(() => {});
  leaveCoop(); S.active = null; S.timer = null; persistActive(); finishing = true; setTimeout(() => (finishing = false), 1500);
  location.hash = '#accueil';
  const g = goals(), wk = weekStats(weekStart(Date.now()));
  setTimeout(() => {
    modal(`<div class="done">
      <div class="victory">${figureSVG('victory', 'big iri')}</div>
      <h2>Bien joué ${esc(S.profile.name)} !</h2><p class="muted">${esc(w.sessionName)}</p>
      <div class="stats3"><div><b>${countEl(Math.round(duration / 60))}</b><span>minutes</span></div><div><b>${countEl(w.tonnage)}</b><span>kg soulevés</span></div><div><b>${countEl(w.kcal)}</b><span>kcal</span></div></div>
      ${w.prs ? `<p class="prline">${I.trophy}<span>${w.prs} nouveau${w.prs > 1 ? 'x' : ''} record${w.prs > 1 ? 's' : ''}</span></p>` : ''}
      <button class="btn lime" id="shareW">${I.share} Partager ma séance</button>
      <button class="link" data-close>Fermer</button></div>`);
    $('#shareW').onclick = () => openShareCard({ ...w, id: A.id });
    confetti(window.innerWidth / 2, window.innerHeight * 0.45); haptic(2);
    if (w.prs) setTimeout(() => confetti(window.innerWidth / 2, window.innerHeight * 0.3), 350);
  }, 350);
}

/* ================= Carte de fin de séance (image à partager) ================= */
function drawFigure(ctx, pat, x, y, sc, grad) {
  const d = POSES[pat] || POSES.victory, A = d.A, X = p => x + p[0] * sc, Y = p => y + p[1] * sc;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 3 * sc;
  (d.st || []).forEach(([a, b, c, e]) => { ctx.beginPath(); ctx.moveTo(x + a * sc, y + b * sc); ctx.lineTo(x + c * sc, y + e * sc); ctx.stroke(); });
  ctx.save(); ctx.shadowColor = 'rgba(197,155,255,.7)'; ctx.shadowBlur = 40; ctx.strokeStyle = grad; ctx.lineWidth = 4.2 * sc;
  BONES.forEach(([a, b]) => { if (A[a] && A[b]) { ctx.beginPath(); ctx.moveTo(X(A[a]), Y(A[a])); ctx.lineTo(X(A[b]), Y(A[b])); ctx.stroke(); } });
  ctx.beginPath(); ctx.arc(X(A.h), Y(A.h), 5.5 * sc, 0, Math.PI * 2); ctx.fillStyle = '#000'; ctx.fill(); ctx.lineWidth = 3.6 * sc; ctx.stroke(); ctx.restore();
}
function makeShareCard(w) {
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  [[820, 520, 620, 'rgba(140,158,255,.30)'], [180, 1180, 560, 'rgba(244,155,208,.22)'], [900, 1600, 520, 'rgba(255,185,138,.18)']].forEach(([x, y, r, col]) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  });
  const iri = ctx.createLinearGradient(240, 300, 840, 1000); [['0', '#8C9EFF'], ['.38', '#C59BFF'], ['.68', '#F49BD0'], ['1', '#FFB98A']].forEach(([o, col]) => iri.addColorStop(+o, col));
  const font = (wgt, px) => `${wgt} ${px}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
  ctx.fillStyle = '#fff'; ctx.font = font(800, 44); ctx.fillText('DEEPS', 90, 150);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = font(500, 36); ctx.textAlign = 'right';
  ctx.fillText(new Date(w.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), W - 90, 150); ctx.textAlign = 'left';
  drawFigure(ctx, 'victory', 240, 230, 5, iri);
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = font(500, 40); ctx.fillText(`${S.profile.name} a terminé`, 90, 1040);
  ctx.fillStyle = '#fff'; ctx.font = font(700, 120); ctx.fillText(w.sessionName.length > 16 ? w.sessionName.slice(0, 15) + '…' : w.sessionName, 84, 1170);
  const sets = w.ex.reduce((a, x) => a + x.sets.length, 0);
  const stats = [[dur(w.duration), 'durée'], [int(w.tonnage), 'kg soulevés'], [String(sets), 'séries'], [int(w.kcal), 'kcal']];
  stats.forEach(([v, l], i) => {
    const x = 90 + (i % 2) * 460, y = 1330 + Math.floor(i / 2) * 210;
    ctx.fillStyle = '#fff'; ctx.font = font(650, 96); ctx.fillText(v, x, y);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = font(500, 36); ctx.fillText(l, x, y + 52);
  });
  const prs = w.ex.flatMap(x => x.sets.filter(s => s.pr).map(s => `${exName(x.exId)} · ${fmtSet(x.exId, s)}`)).slice(0, 2);
  if (prs.length) {
    ctx.fillStyle = iri; ctx.font = font(700, 40); ctx.fillText(prs.length > 1 ? 'Nouveaux records' : 'Nouveau record', 90, 1770);
    ctx.fillStyle = '#fff'; ctx.font = font(500, 36); prs.forEach((p, k) => ctx.fillText(p, 90, 1825 + k * 46));
  } else { ctx.fillStyle = iri; ctx.fillRect(90, 1790, 900, 6); }
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
async function openShareCard(w) {
  const blob = await makeShareCard(w), url = URL.createObjectURL(blob);
  const file = new File([blob], 'deeps-seance.png', { type: 'image/png' });
  modal(`<h2>Ta séance en image</h2><img class="sharecard" src="${url}" alt="Carte de séance">
    <button class="btn lime" id="shareGo">${I.share} Partager</button><p class="muted small center">Ou garde le doigt appuyé sur l’image pour l’enregistrer.</p>`, () => URL.revokeObjectURL(url));
  $('#shareGo').onclick = async () => {
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Ma séance Deeps' }); } catch {} }
    else { const a = document.createElement('a'); a.href = url; a.download = 'deeps-seance.png'; a.click(); }
  };
}

/* ================= Gestes iOS : glisser une série pour la supprimer, appui long pour réordonner ================= */
let sw = null, lp = null, dragEndAt = 0;
function deleteSetAt(it, idx, row) {
  if (it.sets.length <= 1) { toast('Il faut au moins une série'); return false; }
  if (S.timer && S.timer.key === it.key) S.timer = null;
  row?.closest('.swipe-wrap')?.classList.add('gone');
  setTimeout(() => { it.sets.splice(idx, 1); S.active.askedEnd = false; persistActive(); pushCoopProgress(); renderWList(); }, 230);
  haptic(1); return true;
}
app.addEventListener('touchstart', e => {
  if (!S.active || e.touches.length > 1) return;
  const tch = e.touches[0];
  const row = e.target.closest('.setrow:not(.head)');
  if (row) sw = { row, x0: tch.clientX, y0: tch.clientY, dx: 0, on: false };
  const head = e.target.closest('.exrow');
  if (head) {
    const card = head.closest('.ex'), it = S.active.items.find(x => x.key === card.dataset.key);
    if (it && !it.later) lp = { card, y0: tch.clientY, dy: 0, on: false, timer: setTimeout(() => startDrag(card), 420) };
  }
}, { passive: true });
app.addEventListener('touchmove', e => {
  const tch = e.touches[0];
  if (lp) {
    const dy = tch.clientY - lp.y0;
    if (!lp.on) { if (Math.abs(dy) > 8) { clearTimeout(lp.timer); lp = null; } }
    else { e.preventDefault(); moveDrag(dy); return; }
  }
  if (sw) {
    const dx = tch.clientX - sw.x0, dy = tch.clientY - sw.y0;
    if (!sw.on) {
      if (dx < -12 && Math.abs(dx) > Math.abs(dy) * 1.5) { sw.on = true; sw.row.closest('.swipe-wrap').classList.add('swiping'); document.activeElement?.blur?.(); }
      else if (Math.abs(dy) > 10 || dx > 12) { sw = null; return; }
    }
    if (sw?.on) {
      e.preventDefault(); sw.dx = Math.max(-170, Math.min(0, dx));
      sw.row.style.transform = `translateX(${sw.dx}px)`;
      const armed = sw.dx < -95, wrap = sw.row.closest('.swipe-wrap');
      if (armed !== wrap.classList.contains('armed')) { wrap.classList.toggle('armed', armed); if (armed) haptic(1); }
    }
  }
}, { passive: false });
app.addEventListener('touchend', () => {
  if (lp) { clearTimeout(lp.timer); if (lp.on) endDrag(); lp = null; }
  if (sw) {
    if (sw.on) {
      const wrap = sw.row.closest('.swipe-wrap'), card = sw.row.closest('.ex'), it = S.active.items.find(x => x.key === card.dataset.key);
      if (sw.dx < -95 && it && deleteSetAt(it, +sw.row.dataset.i, sw.row)) sw.row.style.transform = 'translateX(-110%)';
      else { sw.row.style.transition = 'transform .35s var(--spring)'; sw.row.style.transform = ''; setTimeout(() => { sw?.row && (sw.row.style.transition = ''); wrap.classList.remove('swiping', 'armed'); }, 360); }
      dragEndAt = Date.now();
    }
    sw = null;
  }
});
function startDrag(card) {
  if (!lp) return;
  lp.on = true; haptic(1);
  const cards = $$('#wlist > .ex').filter(c => !S.active.items.find(x => x.key === c.dataset.key)?.later);
  lp.cards = cards; lp.from = cards.indexOf(card); lp.to = lp.from;
  lp.rects = cards.map(c => c.getBoundingClientRect());
  card.classList.add('lifting'); document.body.classList.add('dragging');
}
function moveDrag(dy) {
  const { cards, from, rects, card } = lp; lp.dy = dy;
  card.style.transform = `translateY(${dy}px) scale(1.03)`;
  const center = rects[from].top + rects[from].height / 2 + dy, gap = 12, h = rects[from].height + gap;
  let to = 0; rects.forEach((r, i) => { if (i !== from && center > r.top + r.height / 2) to++; });
  if (to !== lp.to) { lp.to = to; haptic(1); }
  cards.forEach((c, i) => { if (i === from) return; let shift = 0; if (from < to && i > from && i <= to) shift = -h; if (from > to && i >= to && i < from) shift = h; c.style.transform = shift ? `translateY(${shift}px)` : ''; });
}
function endDrag() {
  const { cards, from, to } = lp;
  cards.forEach(c => { c.style.transform = ''; }); lp.card.classList.remove('lifting'); document.body.classList.remove('dragging');
  dragEndAt = Date.now();
  if (from !== to) {
    const A = S.active, now = A.items.filter(x => !x.later), later = A.items.filter(x => x.later);
    const [m] = now.splice(from, 1); now.splice(to, 0, m); A.items = [...now, ...later]; persistActive(); renderWList(); toast('Ordre de la séance modifié');
  }
}

/* ================= Coop ================= */
function listenCoop(code) {
  if (S.coopUnsub) S.coopUnsub();
  let wasActive = true;
  S.coopUnsub = onSnapshot(doc(db, 'coop', code), snap => {
    S.coop = snap.exists() ? snap.data() : null;
    if (S.coop && !S.coop.active && wasActive && S.active?.isGuest) toast(`${S.coop.hostName} a terminé la séance. Tu peux finir la tienne.`);
    wasActive = !!S.coop?.active;
    const el = $('#coopStrip'); if (el) el.innerHTML = coopStripHTML();
  }, err => console.error(err));
}
function leaveCoop() { if (S.coopUnsub) S.coopUnsub(); S.coopUnsub = null; S.coop = null; }
function coopStripHTML() {
  if (!S.active?.coopCode || !S.coop) return '';
  const total = S.coop.items.reduce((a, x) => a + x.sets, 0), C = 2 * Math.PI * 22;
  return `<div class="coop"><p class="eyebrow">En coop · ${esc(S.coop.code)}</p><div class="cps">${Object.entries(S.coop.participants || {}).map(([uid, p]) => {
    const done = Object.values(p.done || {}).reduce((a, b) => a + b, 0), pct = Math.min(1, done / Math.max(1, total));
    return `<div class="cp ${uid === S.user.uid ? 'me' : ''}"><div class="cpav"><svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="22" class="mr-bg"/><circle cx="25" cy="25" r="22" class="mr" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 25 25)"/></svg>${avatar(p.photo, p.name, 36)}</div><b>${esc(uid === S.user.uid ? 'Toi' : p.name)}</b><span class="muted small">${done}/${total}</span></div>`;
  }).join('')}</div></div>`;
}
function pushCoopProgress() {
  const A = S.active; if (!A?.coopCode) return;
  const done = {}; A.items.forEach(i => { done[i.exId] = (done[i.exId] || 0) + i.sets.filter(s => s.done).length; });
  updateDoc(doc(db, 'coop', A.coopCode), { [`participants.${S.user.uid}.done`]: done }).catch(() => {});
}
async function createCoop() {
  const A = S.active; if (A.coopCode) return showInvite(A.coopCode);
  const code = code6();
  const data = {
    code, hostUid: S.user.uid, hostName: S.profile.name, sessionName: A.sessionName, cat: A.cat, active: true, createdAt: Date.now(),
    items: A.items.map(i => ({ exId: i.exId, sets: i.target.sets, min: i.target.min, max: i.target.max })),
    participants: { [S.user.uid]: { name: S.profile.name, photo: S.profile.photo || null, done: {} } },
  };
  try { await Promise.race([setDoc(doc(db, 'coop', code), data), new Promise((_, ko) => setTimeout(() => ko(new Error('timeout')), 8000))]); }
  catch { return toast('Il faut du réseau pour inviter des potes'); }
  A.coopCode = code; persistActive(); listenCoop(code); pushCoopProgress();
  const b = $('#invite'); if (b) b.innerHTML = `<span class="code">${code}</span>`;
  showInvite(code);
}
async function showInvite(code) {
  const link = `${location.origin}${location.pathname}?join=${code}`;
  modal(`<h2>Inviter à ta séance</h2><p class="muted">Ton pote ouvre Deeps → Rejoindre → scanne ce QR code ou tape le code.</p>
    <div class="qr" id="qrBox"><span class="muted">Chargement…</span></div><div class="bigcode">${code}</div>
    <button class="btn" id="shareLink">${I.share} Partager le lien</button>`);
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js');
    const qr = window.qrcode(0, 'M'); qr.addData(link); qr.make();
    $('#qrBox').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  } catch { $('#qrBox').innerHTML = '<span class="muted small">QR code indisponible hors connexion. Utilise le code.</span>'; }
  $('#shareLink').onclick = async () => {
    const text = `Rejoins ma séance ${S.active?.sessionName || ''} sur Deeps (code ${code})`;
    if (navigator.share) { try { await navigator.share({ title: 'Deeps', text, url: link }); } catch {} }
    else { await navigator.clipboard?.writeText(link); toast('Lien copié'); }
  };
}
let camStream = null;
const stopCam = () => { camStream?.getTracks().forEach(t => t.stop()); camStream = null; };
function openJoin(prefill) {
  modal(`<h2>Rejoindre une séance</h2>
    <button class="btn" id="scanBtn">${I.qr} Scanner le QR code</button>
    <div id="cam" hidden><video id="camV" playsinline muted></video><canvas id="camC" hidden></canvas></div>
    <p class="center muted small">ou tape le code</p>
    <input id="joinCode" class="codein" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="ABC123" value="${esc(prefill || '')}">
    <p class="err" id="joinErr"></p>
    <button class="btn ghost" id="joinGo">Rejoindre</button>`, stopCam);
  $('#joinGo').onclick = () => joinCoop($('#joinCode').value);
  $('#scanBtn').onclick = async () => {
    try { await loadScript('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js'); camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); }
    catch { $('#joinErr').textContent = 'Caméra indisponible. Tape le code à la place.'; return; }
    $('#cam').hidden = false; $('#scanBtn').hidden = true;
    const v = $('#camV'), c = $('#camC'), ctx = c.getContext('2d', { willReadFrequently: true });
    v.srcObject = camStream; await v.play();
    const loop = () => {
      if (!camStream) return;
      if (v.readyState === v.HAVE_ENOUGH_DATA) {
        c.width = v.videoWidth; c.height = v.videoHeight; ctx.drawImage(v, 0, 0);
        const r = window.jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
        if (r?.data) { let code = r.data; try { code = new URL(r.data).searchParams.get('join') || code; } catch {} stopCam(); $('#joinCode').value = code.toUpperCase().slice(0, 6); return joinCoop(code); }
      }
      setTimeout(() => requestAnimationFrame(loop), 200);
    };
    loop();
  };
}
async function joinCoop(raw) {
  const code = String(raw || '').trim().toUpperCase();
  if (code.length !== 6) return ($('#joinErr').textContent = 'Le code fait 6 caractères.');
  if (S.active && !confirm('Tu as déjà une séance en cours. La remplacer ?')) return;
  try {
    const snap = await getDoc(doc(db, 'coop', code));
    if (!snap.exists()) return ($('#joinErr').textContent = 'Séance introuvable.');
    const c = snap.data();
    if (!c.active) return ($('#joinErr').textContent = 'Cette séance est terminée.');
    if (c.hostUid === S.user.uid) return ($('#joinErr').textContent = 'C’est ta propre séance.');
    await updateDoc(doc(db, 'coop', code), { [`participants.${S.user.uid}`]: { name: S.profile.name, photo: S.profile.photo || null, done: {} } });
    closeModal(); if (S.active) leaveCoop();
    startWorkout({ id: 'coop_' + code, name: `${c.sessionName} avec ${c.hostName}`, cat: c.cat, ex: c.items.map(i => ({ exId: i.exId, sets: i.sets, min: i.min, max: i.max })) }, { code });
    toast('Tu as rejoint la séance de ' + c.hostName);
  } catch (e) { console.error(e); $('#joinErr').textContent = 'Impossible de rejoindre (réseau ?).'; }
}

/* ================= Potes ================= */
function postActivity(text) { save(doc(db, 'activity', newId()), { uid: S.user.uid, name: S.profile.name, text, date: Date.now() }); }
async function viewFriends() {
  const p = S.profile, friends = p.friends || [];
  app.innerHTML = `
    <header class="lt"><h1>Potes</h1></header>
    <div class="card pad codecard"><p class="eyebrow">Ton code pote</p><div class="bigcode">${esc(p.code)}</div>
      <div class="inline"><input id="fCode" maxlength="6" autocapitalize="characters" placeholder="Code d’un pote"><button class="pill lime" id="fAdd">Ajouter</button></div></div>
    <h3 class="sec">Mes potes</h3><div class="card list" id="fList">${friends.length ? '<p class="muted small pad">Chargement…</p>' : '<p class="muted small pad">Aucun pote pour l’instant. Partage ton code !</p>'}</div>
    <h3 class="sec">Activité</h3><div class="card list" id="feed"><p class="muted small pad">Chargement…</p></div>`;
  $('#fAdd').onclick = async () => {
    const code = $('#fCode').value.trim().toUpperCase();
    if (code === p.code) return toast('C’est ton propre code');
    try {
      const s = await getDoc(doc(db, 'codes', code)); if (!s.exists()) return toast('Code inconnu');
      p.friends = [...new Set([...(p.friends || []), s.data().uid])]; saveProfile(); toast('Pote ajouté'); render();
    } catch { toast('Réseau nécessaire'); }
  };
  try {
    const infos = await Promise.all(friends.map(async f => { const s = await getDoc(doc(db, 'publicProfiles', f)); return [f, s.exists() ? s.data() : { name: '?' }]; }));
    infos.forEach(([f, i]) => (S.pubs[f] = i));
    const fl = $('#fList'); if (!fl) return;
    if (friends.length) fl.innerHTML = infos.map(([f, i]) => `<div class="li">${avatar(i.photo, i.name, 40)}<div><b>${esc(i.name)}</b></div><button class="link danger" data-unf="${f}">Retirer</button></div>`).join('');
    fl.onclick = e => { const b = e.target.closest('[data-unf]'); if (b && confirm('Retirer ce pote ?')) { p.friends = p.friends.filter(x => x !== b.dataset.unf); saveProfile(); render(); } };
    const r = await getDocs(query(collection(db, 'activity'), where('uid', 'in', [S.user.uid, ...friends].slice(0, 30)), limit(80)));
    const items = r.docs.map(d => d.data()).sort((a, b) => b.date - a.date).slice(0, 40);
    const fd = $('#feed'); if (!fd) return;
    fd.innerHTML = items.length ? items.map(a => { const me = a.uid === S.user.uid, pi = me ? p : S.pubs[a.uid] || { name: a.name }; return `<div class="li feed">${avatar(pi.photo, pi.name, 36)}<div><p><b>${esc(me ? 'Toi' : a.name)}</b> ${esc(a.text)}</p><span class="muted small">${dstr(a.date)}</span></div></div>`; }).join('') : '<p class="muted small pad">Rien pour l’instant.</p>';
  } catch (e) { console.error(e); const fd = $('#feed'); if (fd) fd.innerHTML = '<p class="muted small pad">Activité indisponible hors connexion.</p>'; }
}

/* ================= Course ================= */
function parseTime(s) {
  const parts = String(s).trim().split(/[:h'm ]+/).filter(Boolean).map(Number);
  if (parts.some(isNaN) || !parts.length) return 0;
  return parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 60;
}
function pace(km, sec) { const p = sec / km; return `${Math.floor(p / 60)}'${String(Math.round(p % 60)).padStart(2, '0')}"/km`; }
function viewRun() {
  const g = goals(), wk = weekStats(weekStart(Date.now()));
  const ms = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), month = S.runs.filter(r => r.date >= ms);
  const mk = month.reduce((a, r) => a + r.km, 0), msec = month.reduce((a, r) => a + r.sec, 0);
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  app.innerHTML = `
    <header class="lt"><h1>Course</h1></header>
    <div class="card pad runsum">
      <div class="rsfig">${figureSVG('run', 'iri')}</div>
      <div><p class="eyebrow">Cette semaine</p><p class="bignum c-a3">${countEl(wk.km, 1)}<small> / ${g.km} km</small></p>
      <div class="pbar cyan"><i data-w="${Math.min(100, wk.km / g.km * 100)}"></i></div></div>
    </div>
    <div class="grid2">
      <div class="card pad mini"><span class="k">Ce mois</span><b>${countEl(mk, 1)} km</b></div>
      <div class="card pad mini"><span class="k">Allure moyenne</span><b>${mk ? pace(mk, msec) : '—'}</b></div>
    </div>
    <form class="card pad" id="runF">
      <h3>Nouvelle course</h3>
      <div class="row2"><label>Distance (km)<input name="km" inputmode="decimal" required placeholder="5"></label>
      <label>Temps<input name="t" required placeholder="25:30"></label></div>
      <label>Date<input name="d" type="date" class="date" value="${today.toISOString().slice(0, 10)}"></label>
      <p class="preview" id="runPrev"></p>
      <button class="btn">Enregistrer la course</button>
    </form>
    ${S.runs.length ? `<h3 class="sec">Mes courses</h3><div class="card list">${S.runs.slice(0, 50).map(r => `<div class="li">${figureSVG('run', 'mini')}<div><b>${kg(r.km)} km · ${dur(r.sec)}</b><span class="muted small">${dstr(r.date)} · ${pace(r.km, r.sec)} · ${r.kcal} kcal</span></div><button class="link danger" data-delrun="${r.id}">✕</button></div>`).join('')}</div>` : ''}`;
  requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-w]').forEach(b => (b.style.width = b.dataset.w + '%'))));
  const f = $('#runF');
  const prev = () => { const km = num(f.km.value), sec = parseTime(f.t.value); $('#runPrev').innerHTML = km > 0 && sec > 0 ? `<span>${pace(km, sec)}</span><span>${kcalFor(runMet(km, sec), sec / 60)} kcal</span>` : ''; };
  f.km.oninput = prev; f.t.oninput = prev;
  f.onsubmit = ev => {
    ev.preventDefault();
    if (busy(ev)) return;
    const km = num(f.km.value), sec = parseTime(f.t.value);
    if (!(km > 0 && sec > 0)) return toast('Distance ou temps invalide (ex. 25:30)');
    const d = new Date(f.d.value + 'T12:00'), date = isNaN(d) ? Date.now() : d.getTime();
    const id = newId(), r = { date, km, sec, kcal: kcalFor(runMet(km, sec), sec / 60) };
    S.runs.unshift({ id, ...r }); S.runs.sort((a, b) => b.date - a.date); save(doc(sub('runs'), id), r);
    postActivity(`a couru ${kg(km)} km en ${dur(sec)} (${pace(km, sec)})`);
    toast('Course enregistrée'); render();
  };
  $$('[data-delrun]').forEach(b => b.onclick = () => {
    if (!confirm('Supprimer cette course ?')) return;
    deleteDoc(doc(sub('runs'), b.dataset.delrun)).catch(() => {}); S.runs = S.runs.filter(r => r.id !== b.dataset.delrun); render();
  });
}

/* ================= Suivi ================= */
function periodFilter(arr) {
  const p = S.period, now = Date.now();
  if (p === 'all') return arr;
  if (p === '3m') return arr.filter(x => x.date > now - 92 * DAY);
  if (p === '12m') return arr.filter(x => x.date > now - 365 * DAY);
  return arr.filter(x => new Date(x.date).getFullYear() === +p);
}
function periodChips(arr) {
  const years = [...new Set(arr.map(x => new Date(x.date).getFullYear()))].sort();
  const opts = [['3m', '3 mois'], ['12m', '1 an'], ...years.map(y => [String(y), String(y)]), ['all', 'Tout']];
  return `<div class="seg">${opts.map(([k, l]) => `<button class="${S.period === k ? 'on' : ''}" data-period="${k}">${l}</button>`).join('')}</div>`;
}
const weightedDone = () => [...new Set(S.workouts.flatMap(w => w.ex.map(e => e.exId)))].filter(id => exType(id) !== 'c');
const MFIELDS = [['bras', 'Bras'], ['poitrine', 'Poitrine'], ['taille', 'Taille'], ['hanches', 'Hanches'], ['cuisse', 'Cuisse']];

function viewSuivi(sub) {
  if (sub) return viewSuiviDetail(sub);
  const g = goals(), wsNow = weekStart(Date.now()), wk = weekStats(wsNow), st = streak();
  const w30 = S.weights.filter(w => w.date > Date.now() - 30 * DAY), wTrend = S.weights.length > 1 ? S.weights[0].weight - (w30[w30.length - 1] || S.weights[1]).weight : 0;
  const top = weightedDone().map(id => ({ id, n: exHistory(id).length })).sort((a, b) => b.n - a.n)[0];
  const topVals = top ? exHistory(top.id).slice(0, 12).reverse().map(h => Math.max(...h.sets.map(s => score(top.id, s)))) : [];
  const recPRs = S.workouts.flatMap(w => w.ex.flatMap(e => e.sets.filter(s => s.pr).map(s => ({ id: e.exId, s, d: w.date })))).slice(0, 1)[0];
  const ms = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(), monthN = S.workouts.filter(w => w.date >= ms).length;
  app.innerHTML = `
    <header class="lt"><div><p class="eyebrow">Semaine du ${dshort(wsNow)}</p><h1>Suivi</h1></div></header>
    <div class="card pad activity">
      <div class="actrow">${rings([wk.sessions / g.sessions, wk.kcal / g.kcal, wk.km / g.km], 150, 17, 3)}
        <div class="legend">
          <div><span class="k">Séances</span><b class="c-a1">${countEl(wk.sessions)}/${g.sessions}</b></div>
          <div><span class="k">Calories</span><b class="c-a2">${countEl(wk.kcal)}/${int(g.kcal)}</b></div>
          <div><span class="k">Course</span><b class="c-a3">${countEl(wk.km, 1)}/${g.km} km</b></div>
        </div></div>
      <p class="k mt">Minutes d’entraînement</p>${weekBars(wsNow)}
      <p class="muted small legend2"><i class="lg m"></i>muscu <i class="lg c"></i>course · ${mins(wk.sec)} min cette semaine</p>
    </div>
    <a class="card pad streakcard" href="#suivi/regularite"><span class="flame ${st.n ? 'on' : ''}">${I.flame}</span>
      <div><b>${st.n ? `${st.n} semaine${st.n > 1 ? 's' : ''} d’affilée` : 'Lance ta série'}</b><span class="muted small">${st.cur ? 'Objectif de la semaine atteint !' : `Encore ${Math.max(0, g.sessions - wk.sessions)} séance${g.sessions - wk.sessions > 1 ? 's' : ''} cette semaine`}</span></div>${I.chevR}</a>
    <div class="grid2">
      <a class="card pad tilec" href="#suivi/poids"><span class="k">Poids</span><b>${S.weights[0] ? `${countEl(S.weights[0].weight, 1)}<small> kg</small>` : '—'}</b>
        <span class="small ${wTrend < 0 ? 'c-a3' : wTrend > 0 ? 'c-a1' : 'muted'}">${wTrend ? `${wTrend > 0 ? '+' : ''}${kg(wTrend)} kg sur 30 j` : 'stable'}</span>${spark(S.weights.slice(0, 20).reverse().map(w => w.weight), 'var(--a2)')}</a>
      <a class="card pad tilec" href="#suivi/force"><span class="k">Force</span><b class="sm">${top ? esc(exName(top.id)) : '—'}</b><span class="muted small">${top ? 'ton exo le plus fait' : 'fais une séance'}</span>${spark(topVals)}</a>
      <a class="card pad tilec" href="#suivi/records"><span class="k">Records</span><b>${countEl(S.workouts.reduce((a, w) => a + (w.prs || 0), 0))}</b><span class="muted small">${recPRs ? `dernier : ${esc(exName(recPRs.id))}` : 'pas encore'}</span></a>
      <a class="card pad tilec" href="#suivi/mesures"><span class="k">Mensurations</span><b>${S.measures[0]?.taille ? `${kg(S.measures[0].taille)}<small> cm</small>` : '—'}</b><span class="muted small">${S.measures[0] ? 'tour de taille' : 'ajouter'}</span></a>
    </div>
    <a class="card pad rowlink" href="#suivi/historique">${I.clock}<div><b>Historique</b><span class="muted small">${S.workouts.length} séance${S.workouts.length > 1 ? 's' : ''} enregistrée${S.workouts.length > 1 ? 's' : ''}</span></div>${I.chevR}</a>
    <a class="card pad rowlink" href="#suivi/bilan">${I.trophy}<div><b>Bilan du mois</b><span class="muted small">${monthN} séance${monthN > 1 ? 's' : ''} en ${new Date().toLocaleDateString('fr-FR', { month: 'long' })}</span></div>${I.chevR}</a>`;
}

function viewSuiviDetail(sub) {
  const back = `<a class="back" href="#suivi">${I.chevL}Suivi</a>`;
  let title = '', body = '';
  if (sub === 'poids') {
    title = 'Poids';
    const pts = periodFilter(S.weights).map(w => ({ x: w.date, y: w.weight })).reverse();
    const lw = S.weights[0]?.weight || S.profile.weight || 75;
    body = `<form class="card pad wquick" id="wF"><p class="eyebrow">Pesée du jour</p>
      <div class="wq"><button type="button" class="wq-b" data-wstep="-0.1">${I.minus}</button><div class="wq-v"><input name="w" inputmode="decimal" value="${kg(lw)}" required><span>kg</span></div><button type="button" class="wq-b" data-wstep="0.1">${I.plus}</button></div>
      <button class="btn lime">Enregistrer ma pesée</button></form>
      <div class="card pad">${periodChips(S.weights)}${areaChart(pts, ' kg', 'var(--a2)')}</div>
      <div class="card list">${S.weights.slice(0, 30).map(w => `<div class="li"><div><b>${kg(w.weight)} kg</b><span class="muted small">${dstr(w.date)}</span></div><button class="link danger" data-del="weights" data-id="${w.id}">✕</button></div>`).join('')}</div>`;
  } else if (sub === 'force') {
    title = 'Force';
    const done = weightedDone();
    if (!S.forceEx || !done.includes(S.forceEx)) S.forceEx = done[0];
    const id = S.forceEx, t = id ? exType(id) : 'w', hist = id ? exHistory(id) : [];
    const pts = periodFilter(hist.map(h => ({ date: h.date, sets: h.sets }))).map(h => ({ x: h.date, y: Math.round(Math.max(...h.sets.map(s => score(id, s)))) })).reverse();
    body = done.length ? `<div class="card pad"><select id="forceSel">${done.map(x => `<option value="${x}" ${x === id ? 'selected' : ''}>${esc(exName(x))}</option>`).join('')}</select>
      <div class="forcehead">${figureSVG(EX[id]?.p)}<div><span class="k">Record</span><b class="c-a1">${bestSet(id) ? esc(fmtSet(id, bestSet(id))) : '—'}</b></div></div>
      ${periodChips(hist)}${areaChart(pts, t === 'w' ? ' kg' : t === 's' ? ' s' : ' reps')}
      <p class="muted small">${t === 'w' ? 'Force estimée : charge max théorique sur 1 répétition, calculée à partir de ta meilleure série.' : 'Meilleure série de chaque séance.'}</p></div>
      <div class="card list">${hist.slice(0, 15).map(h => `<div class="li"><div><b>${esc(setsLine(id, h.sets))}</b><span class="muted small">${dstr(h.date)}</span></div></div>`).join('')}</div>`
      : '<div class="card pad"><p class="muted">Fais ta première séance pour voir tes courbes.</p></div>';
  } else if (sub === 'records') {
    title = 'Records';
    body = `<div class="card list">${weightedDone().map(id => { const b = bestSet(id); return b ? `<a class="li" href="#suivi/force" data-fx="${id}">${figureSVG(EX[id]?.p, 'mini')}<div><b>${esc(exName(id))}</b></div><b class="c-a1">${esc(fmtSet(id, b))}</b></a>` : ''; }).join('') || '<p class="muted small pad">Pas encore de record.</p>'}</div>`;
  } else if (sub === 'mesures') {
    title = 'Mensurations';
    const last = S.measures[0], prev = S.measures[1];
    body = `<form class="card pad" id="mF"><h3>Nouvelle mesure (cm)</h3><div class="row3">${MFIELDS.map(([k, l]) => `<label>${l}<input name="${k}" inputmode="decimal"></label>`).join('')}</div><button class="btn">Enregistrer</button></form>
      ${last ? `<div class="grid2">${MFIELDS.filter(([k]) => last[k]).map(([k, l]) => { const d = prev?.[k] ? last[k] - prev[k] : null; return `<div class="card pad mini"><span class="k">${l}</span><b>${kg(last[k])}<small> cm</small></b>${d ? `<span class="small ${d > 0 ? 'c-a1' : 'c-a3'}">${d > 0 ? '+' : ''}${kg(d)} cm</span>` : ''}</div>`; }).join('')}</div>` : ''}
      <div class="card list">${S.measures.slice(0, 20).map(m => `<div class="li"><div><b class="small">${MFIELDS.filter(([k]) => m[k]).map(([k, l]) => `${l} ${kg(m[k])}`).join(' · ')}</b><span class="muted small">${dstr(m.date)}</span></div><button class="link danger" data-del="measures" data-id="${m.id}">✕</button></div>`).join('') || '<p class="muted small pad">Aucune mesure.</p>'}</div>`;
  } else if (sub === 'historique') {
    title = 'Historique';
    body = S.workouts.slice(0, 60).map(w => `<details class="card pad hist"><summary><div><b>${esc(w.sessionName)}</b><span class="muted small">${dstr(w.date)} · ${dur(w.duration)} · ${w.kcal} kcal${w.prs ? ` · ${w.prs} record(s)` : ''}</span></div>${I.down}</summary>
      ${w.ex.map(e => `<div class="hx"><span>${esc(exName(e.exId))}</span><b>${esc(setsLine(e.exId, e.sets))}</b></div>`).join('')}
      <button class="link danger" data-del="workouts" data-id="${w.id}">Supprimer cette séance</button></details>`).join('') || '<div class="card pad"><p class="muted">Aucune séance enregistrée.</p></div>';
  } else if (sub === 'regularite') {
    title = 'Régularité';
    const st = streak(), end = weekStart(Date.now()) + 7 * DAY, weeks = 18;
    let cells = '';
    for (let d = 0; d < 7; d++) for (let w = 0; w < weeks; w++) {
      const s = end - (weeks - w) * 7 * DAY + d * DAY, e = s + DAY;
      const m = S.workouts.some(x => x.date >= s && x.date < e), c = S.runs.some(x => x.date >= s && x.date < e);
      cells += `<i class="${m && c ? 'mc' : m ? 'm' : c ? 'c' : ''} ${s > Date.now() ? 'fut' : ''}" style="--d:${(w * 7 + d) * 6}ms"></i>`;
    }
    const perWeek = Array.from({ length: 8 }, (_, i) => weekStats(end - (i + 1) * 7 * DAY).sessions);
    body = `<div class="card pad streakbig"><span class="flame big ${st.n ? 'on' : ''}">${I.flame}</span><p class="bignum">${countEl(st.n)}</p><p class="muted">semaine${st.n > 1 ? 's' : ''} d’affilée à ${goals().sessions} séances ou plus</p></div>
      <div class="card pad"><div class="heat" style="grid-template-columns:repeat(${weeks},1fr)">${cells}</div>
      <p class="muted small legend2"><i class="lg m"></i>muscu <i class="lg c"></i>course <i class="lg mc"></i>les deux</p>
      <p>Moyenne sur 8 semaines : <b class="c-a1">${kg(perWeek.reduce((a, b) => a + b, 0) / 8)}</b> séances par semaine</p></div>`;
  } else if (sub === 'bilan') {
    title = 'Bilan du mois';
    const d = new Date(), ms = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    const w = S.workouts.filter(x => x.date >= ms), r = S.runs.filter(x => x.date >= ms), mois = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const B = { s: w.length, t: w.reduce((a, x) => a + (x.tonnage || 0), 0), p: w.reduce((a, x) => a + (x.prs || 0), 0), km: r.reduce((a, x) => a + x.km, 0), k: w.reduce((a, x) => a + x.kcal, 0) + r.reduce((a, x) => a + x.kcal, 0), h: w.reduce((a, x) => a + x.duration, 0) };
    body = `<div class="card pad bilan"><p class="eyebrow">${mois}</p>${figureSVG('squat', 'big iri')}
      <div class="stats3"><div><b>${countEl(B.s)}</b><span>séances</span></div><div><b>${countEl(Math.round(B.h / 60))}</b><span>minutes</span></div><div><b>${countEl(B.t)}</b><span>kg soulevés</span></div></div>
      <div class="stats3"><div><b>${countEl(B.p)}</b><span>records</span></div><div><b>${countEl(B.km, 1)}</b><span>km courus</span></div><div><b>${countEl(B.k)}</b><span>kcal</span></div></div>
      <button class="btn" id="shareBilan">${I.share} Partager</button></div>`;
    S._bilan = `Mon bilan Deeps de ${mois} : ${B.s} séances, ${int(B.t)} kg soulevés, ${B.p} records, ${kg(B.km)} km courus, ${int(B.k)} kcal.`;
  }
  app.innerHTML = `<header class="lt detail">${back}<h1>${title}</h1></header>${body}`;
  $$('[data-period]').forEach(b => b.onclick = () => { S.period = b.dataset.period; render(); });
  $$('[data-fx]').forEach(a => a.addEventListener('click', () => (S.forceEx = a.dataset.fx)));
  $('#forceSel')?.addEventListener('change', e => { S.forceEx = e.target.value; render(); });
  $$('[data-wstep]').forEach(b => b.onclick = () => {
    const inp = $('#wF [name=w]'), v = Math.round((num(inp.value) + num(b.dataset.wstep)) * 10) / 10;
    inp.value = kg(v); const box = $('.wq-v'); box.classList.remove('tick'); void box.offsetWidth; box.classList.add('tick'); haptic(1);
  });
  $('#wF')?.addEventListener('submit', e => {
    e.preventDefault(); if (busy(e)) return; const v = num(e.target.w.value); if (!v) return;
    const prev = S.weights[0]?.weight, id = newId(), entry = { date: Date.now(), weight: v };
    S.weights.unshift({ id, ...entry }); save(doc(sub_('weights'), id), entry); S.profile.weight = v; saveProfile();
    const d = prev ? Math.round((v - prev) * 10) / 10 : 0;
    banner('Pesée enregistrée', prev ? (d === 0 ? 'Stable par rapport à la dernière fois' : `${d > 0 ? '+' : ''}${kg(d)} kg depuis la dernière pesée`) : `${kg(v)} kg`); haptic(2);
    render();
  });
  $('#mF')?.addEventListener('submit', e => {
    e.preventDefault(); if (busy(e)) return; const f = e.target, m = { date: Date.now() }; let any = false;
    MFIELDS.forEach(([k]) => { const v = num(f[k].value); if (v) { m[k] = v; any = true; } });
    if (!any) return toast('Remplis au moins une mesure');
    const id = newId(); S.measures.unshift({ id, ...m }); save(doc(sub_('measures'), id), m); render();
  });
  $$('[data-del]').forEach(b => b.onclick = ev => {
    ev.preventDefault(); if (!confirm('Supprimer ?')) return; const coll = b.dataset.del, id = b.dataset.id;
    deleteDoc(doc(sub_(coll), id)).catch(() => {}); S[coll] = S[coll].filter(x => x.id !== id); render();
  });
  $('#shareBilan')?.addEventListener('click', async () => {
    if (navigator.share) { try { await navigator.share({ title: 'Mon bilan Deeps', text: S._bilan }); } catch {} }
    else { await navigator.clipboard?.writeText(S._bilan); toast('Bilan copié'); }
  });
}
const sub_ = sub;

/* ================= Profil ================= */
function resizePhoto(file) {
  return new Promise((ok, ko) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const S2 = 192, c = document.createElement('canvas'); c.width = c.height = S2;
      const m = Math.min(img.width, img.height), ctx = c.getContext('2d');
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S2, S2);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = ko; img.src = url;
  });
}
function viewProfile() {
  const p = S.profile, g = goals(), st = streak();
  app.innerHTML = `
    <header class="lt"><h1>Profil</h1></header>
    <div class="card pad profhead">
      <label class="avedit">${avatar(p.photo, p.name, 92)}<span class="camb">${I.camera}</span><input type="file" accept="image/*" id="photoIn" hidden></label>
      <h2>${esc(p.name)}</h2><p class="muted small">Code pote ${esc(p.code)}</p>
      <div class="stats3"><div><b>${countEl(S.workouts.length)}</b><span>séances</span></div><div><b>${countEl(st.n)}</b><span>semaines de série</span></div><div><b>${countEl(S.runs.reduce((a, r) => a + r.km, 0), 0)}</b><span>km courus</span></div></div>
    </div>
    <form class="card pad" id="gF"><h3>Objectifs de la semaine</h3>
      <div class="row3"><label class="c-a1">Séances<input name="sessions" type="number" inputmode="numeric" min="1" max="14" value="${g.sessions}"></label>
      <label class="c-a2">Calories<input name="kcal" type="number" inputmode="numeric" min="100" step="50" value="${g.kcal}"></label>
      <label class="c-a3">Course (km)<input name="km" inputmode="decimal" value="${g.km}"></label></div>
      <button class="btn">Enregistrer les objectifs</button></form>
    <a class="card pad rowlink" href="#programme">${I.swap}<div><b>Mon programme</b><span class="muted small">${p.program.sessions.map(s => esc(s.name)).join(' · ') || 'Vide'}</span></div>${I.chevR}</a>
    <form class="card pad" id="pF"><h3>Mes infos</h3>
      <label>Prénom ou pseudo<input name="name" value="${esc(p.name)}" maxlength="24"></label>
      <div class="row2"><label>Sexe<select name="sex"><option value="H" ${p.sex === 'H' ? 'selected' : ''}>Homme</option><option value="F" ${p.sex === 'F' ? 'selected' : ''}>Femme</option></select></label>
      <label>Âge<input name="age" type="number" value="${p.age}"></label></div>
      <div class="row2"><label>Taille (cm)<input name="height" type="number" value="${p.height}"></label>
      <label>Cycle (semaines)<input name="cw" type="number" min="1" max="16" value="${p.program.cycleWeeks || 4}"></label></div>
      <button class="btn ghost">Enregistrer</button></form>
    <p class="muted small center">${esc(S.user.email)}</p>
    <button class="link danger" id="logout">Se déconnecter</button>`;
  $('#photoIn').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { p.photo = await resizePhoto(f); saveProfile(); savePublic(); toast('Photo mise à jour'); render(); } catch { toast('Image illisible'); }
  };
  $('#gF').onsubmit = e => {
    e.preventDefault(); const f = e.target;
    p.goals = { sessions: Math.max(1, +f.sessions.value || 4), kcal: Math.max(100, +f.kcal.value || 2000), km: Math.max(0.5, num(f.km.value) || 10) };
    saveProfile(); toast('Objectifs enregistrés');
  };
  $('#pF').onsubmit = e => {
    e.preventDefault(); const f = e.target;
    Object.assign(p, { name: f.name.value.trim() || p.name, sex: f.sex.value, age: +f.age.value || p.age, height: +f.height.value || p.height });
    p.program.cycleWeeks = Math.max(1, +f.cw.value || 4);
    saveProfile(); savePublic(); toast('Profil enregistré'); render();
  };
  $('#logout').onclick = () => { if (confirm('Se déconnecter ?')) signOut(auth); };
}

/* ================= Éditeur de programme ================= */
let draft = null;
function viewProgram() {
  if (!draft) draft = clone(S.profile.program);
  app.innerHTML = `
    <header class="lt detail"><a class="back" href="#profil" id="cancelProg">${I.chevL}Profil</a><h1>Programme</h1></header>
    <div class="card pad"><p class="small muted">Charger un modèle (remplace le programme actuel)</p><div class="seg wrap">${Object.entries(TEMPLATES).filter(([k]) => k !== 'vide').map(([k, t]) => `<button data-tpl="${k}">${esc(t.label)}</button>`).join('')}</div></div>
    ${draft.sessions.map((s, si) => `<div class="card pad prog" data-si="${si}">
      <div class="inline"><input data-sname value="${esc(s.name)}"><select data-scat><option value="haut" ${s.cat === 'haut' ? 'selected' : ''}>Haut</option><option value="bas" ${s.cat === 'bas' ? 'selected' : ''}>Bas</option><option value="full" ${s.cat === 'full' ? 'selected' : ''}>Complet</option><option value="bonus" ${s.cat === 'bonus' ? 'selected' : ''}>Bonus</option></select></div>
      ${s.ex.map((e, ei) => { const t = exType(e.exId); return `<div class="pex" data-ei="${ei}">
        <button class="pname" data-swap>${figureSVG(EX[e.exId]?.p, 'mini')}<span>${esc(exName(e.exId))}</span></button>
        <div class="pnums">${t === 'c' ? `<span class="muted small">${esc(EX[e.exId]?.d || '')}</span>` : `<input data-k="sets" inputmode="numeric" value="${e.sets}"><span>×</span><input data-k="min" inputmode="numeric" value="${e.min}"><span>à</span><input data-k="max" inputmode="numeric" value="${e.max}"><span>${t === 's' ? 's' : ''}</span>`}</div>
        <div class="pmove"><button data-up aria-label="Monter">${I.up}</button><button data-down aria-label="Descendre">${I.down}</button><button data-del aria-label="Supprimer">✕</button></div></div>`; }).join('')}
      <div class="addrow"><button class="pill ghost" data-addex>${I.plus}<span>Exercice</span></button><button class="pill ghost" data-addcore>${I.core}<span>Abdos / étir.</span></button></div>
      <button class="link danger" data-delsess>Supprimer la séance</button>
    </div>`).join('')}
    <button class="btn ghost" id="addSess">${I.plus} Ajouter une séance</button>
    <button class="btn" id="saveProg">Enregistrer le programme</button>
    <p class="muted small center">Les séances « Bonus » sont facultatives et ne comptent pas dans la rotation.</p>`;
  const sync = () => $$('.prog').forEach(c => {
    const s = draft.sessions[+c.dataset.si];
    s.name = c.querySelector('[data-sname]').value.trim() || s.name; s.cat = c.querySelector('[data-scat]').value;
    $$('.pex', c).forEach(r => { const e = s.ex[+r.dataset.ei]; $$('[data-k]', r).forEach(i => { e[i.dataset.k] = Math.max(1, Math.round(num(i.value)) || 1); }); if (e.max < e.min) e.max = e.min; });
  });
  $$('.prog').forEach(c => c.addEventListener('click', ev => {
    const s = draft.sessions[+c.dataset.si], r = ev.target.closest('.pex'), ei = r ? +r.dataset.ei : -1, act = a => ev.target.closest(`[${a}]`);
    const addTo = id => { s.ex.push({ exId: id, ...defaultTarget(id) }); render(); };
    if (act('data-swap')) { sync(); return pickExercise(id => { s.ex[ei] = { exId: id, ...(exType(id) === exType(s.ex[ei].exId) ? s.ex[ei] : defaultTarget(id)), exId: id }; render(); }); }
    if (act('data-up') && ei > 0) { sync(); [s.ex[ei - 1], s.ex[ei]] = [s.ex[ei], s.ex[ei - 1]]; return render(); }
    if (act('data-down') && ei < s.ex.length - 1) { sync(); [s.ex[ei + 1], s.ex[ei]] = [s.ex[ei], s.ex[ei + 1]]; return render(); }
    if (act('data-del')) { sync(); s.ex.splice(ei, 1); return render(); }
    if (act('data-addex')) { sync(); return pickExercise(addTo); }
    if (act('data-addcore')) { sync(); return pickExercise(addTo, ['abdos', 'etirements'], 'Abdos et étirements'); }
    if (act('data-delsess') && confirm(`Supprimer « ${s.name} » ?`)) { sync(); draft.sessions.splice(+c.dataset.si, 1); return render(); }
  }));
  $$('[data-tpl]').forEach(b => b.onclick = () => { if (!confirm('Remplacer ton programme par ce modèle ?')) return; draft.sessions = clone(TEMPLATES[b.dataset.tpl].sessions); draft.template = b.dataset.tpl; draft.next = 0; render(); });
  $('#addSess').onclick = () => { sync(); draft.sessions.push({ id: newId(), name: 'Nouvelle séance', cat: 'haut', ex: [] }); render(); };
  $('#saveProg').onclick = () => {
    sync();
    draft.sessions = draft.sessions.filter(s => s.ex.length || confirm(`« ${s.name} » est vide. La garder ?`));
    S.profile.program = { ...draft, cycleStart: draft.cycleStart || Date.now() };
    if ((S.profile.program.next || 0) >= mainSessions().length) S.profile.program.next = 0;
    saveProfile(); draft = null; toast('Programme enregistré'); location.hash = '#accueil';
  };
  $('#cancelProg').onclick = () => { draft = null; };
}
window.addEventListener('hashchange', () => { if (location.hash !== '#programme') draft = null; });

/* ================= iPhone : bug iOS du clavier =================
   Dans une appli ajoutée à l'écran d'accueil, iOS rétrécit la zone d'affichage (~59 px) la première fois
   que le clavier s'ouvre et ne la remet jamais à la bonne taille : bande noire en bas, barre remontée.
   Solution connue : une fois le clavier fermé, on cache la page une fraction de seconde puis on la
   réaffiche, ce qui oblige iOS à recalculer la vraie hauteur. */
let maxH = window.innerHeight;
function safeTop() { const p = document.createElement('div'); p.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:env(safe-area-inset-top);visibility:hidden'; document.body.appendChild(p); const h = p.offsetHeight; p.remove(); return h; }
function adaptNav() {
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const portrait = matchMedia('(orientation: portrait)').matches, full = portrait ? screen.height : screen.width;
  // iOS a déjà retiré le bas de l'écran (zone de la barre d'accueil) : inutile d'ajouter une marge en plus
  document.documentElement.classList.toggle('vp-short', !!standalone && full - window.innerHeight > 30 && safeTop() > 0);
}
adaptNav();
function healViewport() {
  if (document.activeElement?.matches?.('input, select, textarea')) return;
  maxH = Math.max(maxH, window.innerHeight);
  window.scrollTo(0, 0);
  if (window.innerHeight >= maxH - 4) return;
  const top = app.scrollTop;
  document.body.style.display = 'none';
  void document.body.offsetHeight; // force le recalcul
  document.body.style.display = '';
  app.scrollTop = top;
  maxH = Math.max(maxH, window.innerHeight);
  adaptNav();
}
document.addEventListener('focusout', () => setTimeout(healViewport, 140));
window.addEventListener('resize', () => { if (!document.activeElement?.matches?.('input, select, textarea')) { maxH = Math.max(maxH, window.innerHeight); adaptNav(); } });
window.addEventListener('orientationchange', () => { maxH = 0; setTimeout(() => { maxH = window.innerHeight; }, 400); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(healViewport, 200); });

/* ================= Hors connexion ================= */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

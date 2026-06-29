// @ts-nocheck
/* =====================================================================
   CS MANAGER — game engine (ported verbatim from the original single-file
   build). All game LOGIC is unchanged; only the DOM/render layer was
   replaced by a thin hook bridge so React owns presentation.
   ===================================================================== */

/* ---------- React bridge ---------- */
let _notify = () => {};
let _toast = (_m: string) => {};
let _modal: any = null;
export function setNotify(fn: () => void) { _notify = fn; }
export function setToast(fn: (m: string) => void) { _toast = fn; }
export function getState() { return G; }
export function getMatch() { return M; }
export function getModal() { return _modal; }
export function openModal(m: any) { _modal = m; _notify(); }
export function closeModal() { _modal = null; _notify(); }
function render() { _notify(); }
function toast(m: string) { _toast(m); }

/* ---------- utils ---------- */
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
const fmtMoney = v => { const a = Math.abs(v); let s = a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? (a / 1e3).toFixed(0) + 'k' : a.toFixed(0); return (v < 0 ? '-' : '') + '$' + s; };
const flag = c => ({ fr: '🇫🇷', ru: '🇷🇺', ua: '🇺🇦', ba: '🇧🇦', il: '🇮🇱', lv: '🇱🇻', sk: '🇸🇰', dk: '🇩🇰', se: '🇸🇪', br: '🇧🇷', us: '🇺🇸', ca: '🇨🇦', mn: '🇲🇳', fi: '🇫🇮', ee: '🇪🇪', no: '🇳🇴', pl: '🇵🇱', de: '🇩🇪', cz: '🇨🇿', gt: '🇬🇹', ro: '🇷🇴', lt: '🇱🇹', tr: '🇹🇷', kz: '🇰🇿', au: '🇦🇺', uk: '🇬🇧', sr: '🇷🇸', es: '🇪🇸', pt: '🇵🇹', ar: '🇦🇷', za: '🇿🇦', bg: '🇧🇬', cn: '🇨🇳', by: '🇧🇾' })[c] || '🏳️';
export { fmtMoney, flag, clamp, hash, rnd };

/* ---------------- TRAITS ---------------- */
export const TRAITS = {
  prodigio: { n: 'Prodígio', d: 'Jovem com teto altíssimo. Evolui rápido até os 22.', good: true },
  estrela: { n: 'Estrela', d: 'Carisma e holofote. Ego cresce rápido e exige protagonismo.', good: null },
  sangueFrio: { n: 'Sangue-frio', d: '+15% de clutch e desempenho em rounds decisivos.', good: true },
  cerebro: { n: 'Cérebro Tático', d: 'Eleva o QI tático de todo o time (IGL nato).', good: true },
  maestro: { n: 'Maestro da Utility', d: 'Granadas e setups que valem rounds.', good: true },
  aimGod: { n: 'Mira Cirúrgica', d: 'Duelos de aim quase imbatíveis no pico.', good: true },
  liderNato: { n: 'Líder Nato', d: '+moral do elenco e segura crises de vestiário.', good: true },
  clutchKing: { n: 'Rei do Clutch', d: 'Vence 1vX impossíveis e vira partidas.', good: true },
  pavioCurto: { n: 'Pavio Curto', d: 'Tilta fácil. Pode explodir em derrotas e brigas.', good: false },
  festeiro: { n: 'Festeiro', d: 'Adora a noite. Risco de aprontar antes de campeonato.', good: false },
  vidro: { n: 'Corpo de Vidro', d: 'Propenso a lesões (pulso, costas).', good: false },
  ego: { n: 'Ego Inflado', d: 'Acha que carrega o time. Exige salário e protagonismo.', good: false },
  mudo: { n: 'Comunicação Fraca', d: '-comunicação. Atrapalha química em rosters internacionais.', good: false },
  clutchMinister: { n: 'Ministro do Clutch', d: 'Calmo sob pressão, raramente entra em pânico.', good: true },
  veterano: { n: 'Veterano', d: 'Experiência de palco. Não treme em Major.', good: true },
  hardcarry: { n: 'Hard Carry', d: 'Quando esquenta, ganha o mapa sozinho.', good: true },
  igl: { n: 'Cérebro de IGL', d: 'Chamadas que counteram o adversário.', good: true },
  inconsistente: { n: 'Montanha-russa', d: 'Picos absurdos e apagões inexplicáveis.', good: false },
  workhorse: { n: 'Operário', d: 'Joga pro time, segura bomba, dá espaço.', good: true }
};

export const ROLES = ['AWP', 'IGL', 'Entry', 'Support', 'Lurker', 'Rifler', 'Clutcher'];
export const ROLEW = {
  AWP: { aim: 1.1, spray: .7, awp: 1.6, mov: 1, util: .7, qi: 1, clutch: 1.1, cons: 1, lead: .8, comm: 1, react: 1.3, stam: 1 },
  IGL: { aim: .85, spray: .9, awp: .7, mov: .9, util: 1.2, qi: 1.6, clutch: 1, cons: 1.1, lead: 1.6, comm: 1.5, react: .9, stam: 1 },
  Entry: { aim: 1.3, spray: 1.2, awp: .6, mov: 1.3, util: .9, qi: .9, clutch: .9, cons: .9, lead: .8, comm: 1.1, react: 1.4, stam: 1.1 },
  Support: { aim: .95, spray: 1, awp: .7, mov: .9, util: 1.5, qi: 1.1, clutch: .9, cons: 1.2, lead: 1, comm: 1.2, react: .95, stam: 1 },
  Lurker: { aim: 1.1, spray: 1, awp: .7, mov: 1.1, util: 1, qi: 1.2, clutch: 1.3, cons: 1, lead: .9, comm: .9, react: 1.1, stam: 1 },
  Rifler: { aim: 1.3, spray: 1.3, awp: .6, mov: 1.1, util: .9, qi: .95, clutch: 1, cons: 1, lead: .8, comm: 1, react: 1.2, stam: 1 },
  Clutcher: { aim: 1.1, spray: 1, awp: .7, mov: 1, util: .9, qi: 1.1, clutch: 1.5, cons: 1, lead: .9, comm: .9, react: 1.1, stam: 1 }
};
export const ATTRS = [['aim', 'Mira', 'tec'], ['spray', 'Spray', 'tec'], ['awp', 'AWP', 'tec'], ['mov', 'Movimentação', 'tec'], ['util', 'Utility', 'tec'],
['qi', 'QI Tático', 'men'], ['clutch', 'Clutch', 'men'], ['cons', 'Consistência', 'men'], ['lead', 'Liderança', 'men'], ['comm', 'Comunicação', 'men'],
['react', 'Reflexo', 'fis'], ['stam', 'Stamina', 'fis']];

function deriveAttrs(p) {
  const r = seeded(hash(p.n + 'salt'));
  const w = ROLEW[p.roles[0]] || ROLEW.Rifler;
  const o = {};
  ATTRS.forEach(([k]) => {
    let base = p.sk * (0.90 + (w[k] - 1) * 0.28);
    base += (r() * 10 - 5);
    o[k] = clamp(Math.round(base), 20, 99);
  });
  const t = p.tr || [];
  if (t.includes('aimGod')) { o.aim = clamp(o.aim + 10); o.spray = clamp(o.spray + 6); }
  if (t.includes('sangueFrio') || t.includes('clutchKing') || t.includes('clutchMinister')) { o.clutch = clamp(o.clutch + 12); }
  if (t.includes('cerebro') || t.includes('igl')) { o.qi = clamp(o.qi + 10); o.lead = clamp(o.lead + 8); }
  if (t.includes('maestro')) { o.util = clamp(o.util + 12); }
  if (t.includes('liderNato')) { o.lead = clamp(o.lead + 10); o.comm = clamp(o.comm + 6); }
  if (t.includes('mudo')) { o.comm = clamp(o.comm - 15); }
  if (t.includes('veterano')) { o.cons = clamp(o.cons + 8); o.qi = clamp(o.qi + 5); }
  if (p.roles[0] === 'AWP') o.awp = clamp(Math.max(o.awp, p.sk + rnd(-3, 4)));
  if (p.ov_awp) o.awp = p.ov_awp;
  return o;
}
function overall(p) {
  const a = p.attrs;
  const tec = (a.aim + a.spray + a.awp * (p.roles.includes('AWP') ? 1 : .4) + a.mov + a.util) / (p.roles.includes('AWP') ? 5 : 4.4);
  const men = (a.qi + a.clutch + a.cons + a.lead + a.comm) / 5;
  const fis = (a.react + a.stam) / 2;
  return Math.round(tec * 0.45 + men * 0.4 + fis * 0.15);
}
function rollPotential(p) {
  const base = p.sk; let room;
  if (p.tr.includes('prodigio')) room = rnd(6, 16);
  else if (p.age <= 19) room = rnd(4, 14);
  else if (p.age <= 22) room = rnd(1, 8);
  else if (p.age <= 25) room = rnd(-1, 4);
  else if (p.age <= 28) room = rnd(-2, 2);
  else room = rnd(-6, 0);
  return clamp(base + room, 40, 99);
}
function projectedOv(p) { const c = { ...p, sk: p.potential }; c.attrs = deriveAttrs(c); return overall(c); }
function valueOf(p) {
  const ov = p.ov !== undefined ? p.ov : overall(p);
  let v = 150000 * Math.pow(2, (ov - 60) / 6);
  const a = p.age;
  const ym = a <= 18 ? 1.7 : a <= 20 ? 1.5 : a <= 22 ? 1.3 : a <= 24 ? 1.12 : a <= 26 ? 1 : a <= 28 ? 0.82 : a <= 30 ? 0.62 : a <= 32 ? 0.42 : 0.28;
  v *= ym;
  if (p.potential && p.potential > p.sk) v *= 1 + Math.min((p.potential - p.sk) / 40, 0.7);
  if (p.recentForm) v *= clamp(1 + p.recentForm * 0.18, 0.7, 1.35);
  return Math.max(40000, Math.round(v / 10000) * 10000);
}

/* ---------------- PLAYER DATABASE ---------------- */
export const DB = {
 '2025': {
  label: 'CS2 — Temporada 2025', startYear: 2025,
  teams: [
   { name: 'Vitality', country: 'fr', rep: 97, budget: 9000000, players: [
     { n: 'apEX', nat: 'fr', age: 31, sk: 78, roles: ['IGL', 'Entry'], tr: ['igl', 'liderNato', 'pavioCurto'] },
     { n: 'ZywOo', nat: 'fr', age: 25, sk: 95, roles: ['AWP', 'Lurker', 'Rifler'], tr: ['aimGod', 'sangueFrio', 'hardcarry'], ov_awp: 97 },
     { n: 'ropz', nat: 'ee', age: 25, sk: 90, roles: ['Lurker', 'Rifler', 'Support'], tr: ['cons', 'veterano', 'clutchMinister'] },
     { n: 'flameZ', nat: 'il', age: 22, sk: 89, roles: ['Entry', 'Rifler'], tr: ['aimGod', 'prodigio'] },
     { n: 'mezii', nat: 'uk', age: 27, sk: 84, roles: ['Support', 'AWP', 'Rifler'], tr: ['maestro', 'workhorse'] },
   ] },
   { name: 'Spirit', country: 'ru', rep: 95, budget: 6500000, players: [
     { n: 'donk', nat: 'ru', age: 18, sk: 96, roles: ['Rifler', 'Entry', 'Lurker'], tr: ['aimGod', 'prodigio', 'hardcarry'] },
     { n: 'sh1ro', nat: 'ru', age: 24, sk: 90, roles: ['AWP', 'Lurker'], tr: ['sangueFrio', 'cons'], ov_awp: 92 },
     { n: 'zont1x', nat: 'ru', age: 20, sk: 85, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'chopper', nat: 'ru', age: 27, sk: 79, roles: ['IGL', 'Support'], tr: ['igl', 'veterano'] },
     { n: 'magixx', nat: 'ru', age: 22, sk: 82, roles: ['Support', 'Rifler'], tr: ['maestro', 'workhorse'] },
   ] },
   { name: 'Falcons', country: 'sr', rep: 93, budget: 11000000, players: [
     { n: 'NiKo', nat: 'ba', age: 28, sk: 92, roles: ['Rifler', 'IGL', 'Lurker'], tr: ['aimGod', 'veterano', 'ego'] },
     { n: 'm0NESY', nat: 'ru', age: 20, sk: 93, roles: ['AWP', 'Lurker'], tr: ['aimGod', 'prodigio', 'estrela'], ov_awp: 95 },
     { n: 'TeSeS', nat: 'dk', age: 25, sk: 84, roles: ['Entry', 'Rifler'], tr: ['workhorse'] },
     { n: 'kyousuke', nat: 'ru', age: 19, sk: 83, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'Magisk', nat: 'dk', age: 27, sk: 83, roles: ['Support', 'Lurker'], tr: ['veterano', 'maestro'] },
   ] },
   { name: 'MOUZ', country: 'de', rep: 90, budget: 5000000, players: [
     { n: 'torzsi', nat: 'de', age: 24, sk: 86, roles: ['AWP', 'Lurker'], tr: ['sangueFrio'], ov_awp: 88 },
     { n: 'xertioN', nat: 'il', age: 22, sk: 85, roles: ['Entry', 'Rifler'], tr: ['prodigio', 'hardcarry'] },
     { n: 'Spinx', nat: 'il', age: 25, sk: 86, roles: ['Lurker', 'Rifler', 'Support'], tr: ['cons', 'workhorse'] },
     { n: 'Brollan', nat: 'se', age: 24, sk: 83, roles: ['Rifler', 'Entry'], tr: ['veterano'] },
     { n: 'Jimpphat', nat: 'fi', age: 20, sk: 84, roles: ['Rifler', 'AWP', 'Lurker'], tr: ['prodigio'] },
   ] },
   { name: 'Natus Vincere', country: 'ua', rep: 91, budget: 6000000, players: [
     { n: 'Aleksib', nat: 'fi', age: 28, sk: 78, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro', 'veterano'] },
     { n: 'b1t', nat: 'ua', age: 23, sk: 86, roles: ['Rifler', 'Lurker', 'Entry'], tr: ['cons', 'sangueFrio'] },
     { n: 'w0nderful', nat: 'ua', age: 21, sk: 87, roles: ['AWP', 'Lurker'], tr: ['prodigio', 'aimGod'], ov_awp: 89 },
     { n: 'jL', nat: 'lt', age: 24, sk: 87, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 'iM', nat: 'ro', age: 26, sk: 82, roles: ['Lurker', 'Rifler'], tr: ['clutchMinister'] },
   ] },
   { name: 'FaZe', country: 'us', rep: 89, budget: 7000000, players: [
     { n: 'karrigan', nat: 'dk', age: 35, sk: 74, roles: ['IGL', 'Support'], tr: ['cerebro', 'igl', 'veterano', 'liderNato'] },
     { n: 'rain', nat: 'no', age: 31, sk: 80, roles: ['Entry', 'Rifler'], tr: ['veterano', 'workhorse'] },
     { n: 'frozen', nat: 'sk', age: 23, sk: 86, roles: ['Rifler', 'Lurker'], tr: ['aimGod', 'cons'] },
     { n: 'broky', nat: 'lv', age: 25, sk: 85, roles: ['AWP', 'Lurker'], tr: ['cons'], ov_awp: 87 },
     { n: 'EliGE', nat: 'us', age: 28, sk: 84, roles: ['Rifler', 'Entry'], tr: ['veterano', 'hardcarry'] },
   ] },
   { name: 'G2', country: 'de', rep: 87, budget: 6500000, players: [
     { n: 'huNter-', nat: 'ba', age: 29, sk: 83, roles: ['Rifler', 'Lurker', 'Support'], tr: ['veterano', 'cons'] },
     { n: 'malbsMd', nat: 'gt', age: 22, sk: 85, roles: ['AWP', 'Rifler', 'Entry'], tr: ['prodigio', 'hardcarry'], ov_awp: 85 },
     { n: 'hyped', nat: 'us', age: 21, sk: 80, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'rallen', nat: 'se', age: 24, sk: 81, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'Snax', nat: 'pl', age: 31, sk: 75, roles: ['IGL', 'Support'], tr: ['igl', 'veterano'] },
   ] },
   { name: 'FURIA', country: 'br', rep: 86, budget: 4500000, players: [
     { n: 'FalleN', nat: 'br', age: 34, sk: 76, roles: ['IGL', 'AWP', 'Support'], tr: ['igl', 'veterano', 'liderNato'], ov_awp: 80 },
     { n: 'yuurih', nat: 'br', age: 26, sk: 85, roles: ['Rifler', 'Lurker'], tr: ['cons', 'hardcarry'] },
     { n: 'KSCERATO', nat: 'br', age: 26, sk: 86, roles: ['Rifler', 'Lurker', 'Clutcher'], tr: ['sangueFrio', 'clutchKing'] },
     { n: 'YEKINDAR', nat: 'lv', age: 25, sk: 84, roles: ['Entry', 'Rifler'], tr: ['hardcarry', 'pavioCurto'] },
     { n: 'molodoy', nat: 'kz', age: 20, sk: 84, roles: ['AWP', 'Lurker'], tr: ['prodigio'], ov_awp: 86 },
   ] },
   { name: 'The MongolZ', country: 'mn', rep: 88, budget: 4000000, players: [
     { n: '910', nat: 'mn', age: 24, sk: 80, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
     { n: 'bLitz', nat: 'mn', age: 22, sk: 81, roles: ['Rifler', 'Entry'], tr: ['cons'] },
     { n: 'Senzu', nat: 'mn', age: 20, sk: 86, roles: ['AWP', 'Lurker'], tr: ['prodigio', 'aimGod'], ov_awp: 88 },
     { n: 'mzinho', nat: 'mn', age: 21, sk: 85, roles: ['Rifler', 'Lurker', 'Clutcher'], tr: ['hardcarry', 'sangueFrio'] },
     { n: 'Techno4K', nat: 'mn', age: 22, sk: 81, roles: ['Support', 'Rifler'], tr: ['maestro'] },
   ] },
   { name: 'Astralis', country: 'dk', rep: 82, budget: 4000000, players: [
     { n: 'device', nat: 'dk', age: 30, sk: 84, roles: ['AWP', 'Lurker'], tr: ['veterano', 'sangueFrio', 'estrela'], ov_awp: 86 },
     { n: 'stavn', nat: 'dk', age: 24, sk: 83, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'jabbi', nat: 'dk', age: 23, sk: 81, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 'Staehr', nat: 'dk', age: 21, sk: 80, roles: ['Rifler', 'Support'], tr: ['prodigio'] },
     { n: 'HooXi', nat: 'dk', age: 28, sk: 72, roles: ['IGL', 'Support'], tr: ['igl', 'liderNato'] },
   ] },
   { name: 'Liquid', country: 'us', rep: 80, budget: 4500000, players: [
     { n: 'NAF', nat: 'ca', age: 27, sk: 82, roles: ['Lurker', 'Rifler', 'Support'], tr: ['cons', 'veterano'] },
     { n: 'Twistzz', nat: 'ca', age: 26, sk: 84, roles: ['Rifler', 'Lurker'], tr: ['aimGod', 'cons'] },
     { n: 'NertZ', nat: 'il', age: 24, sk: 80, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 'ultimate', nat: 'uk', age: 24, sk: 78, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 80 },
     { n: 'siuhy', nat: 'pl', age: 22, sk: 78, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
   ] },
   { name: 'Heroic', country: 'dk', rep: 78, budget: 3500000, players: [
     { n: 'LNZ', nat: 'se', age: 22, sk: 80, roles: ['IGL', 'Rifler'], tr: ['igl'] },
     { n: 'SunPayus', nat: 'es', age: 26, sk: 85, roles: ['AWP', 'Lurker'], tr: ['cons'], ov_awp: 86 },
     { n: 'xfl0ud', nat: 'tr', age: 22, sk: 82, roles: ['Entry', 'Rifler'], tr: ['prodigio', 'hardcarry'] },
     { n: 'yxngstxr', nat: 'se', age: 21, sk: 81, roles: ['Rifler', 'Lurker'], tr: ['prodigio'] },
     { n: 'tN1R', nat: 'by', age: 24, sk: 80, roles: ['Rifler', 'Support'], tr: ['cons'] },
   ] },
   { name: 'Aurora', country: 'tr', rep: 81, budget: 3800000, players: [
     { n: 'XANTARES', nat: 'tr', age: 30, sk: 84, roles: ['Entry', 'Rifler'], tr: ['hardcarry', 'aimGod'] },
     { n: 'MAJ3R', nat: 'tr', age: 34, sk: 74, roles: ['IGL', 'Support'], tr: ['igl', 'veterano', 'liderNato'] },
     { n: 'woxic', nat: 'tr', age: 26, sk: 84, roles: ['AWP', 'Lurker'], tr: ['hardcarry', 'inconsistente'], ov_awp: 86 },
     { n: 'jottAA', nat: 'tr', age: 23, sk: 81, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'Wicadia', nat: 'tr', age: 22, sk: 83, roles: ['Rifler', 'Entry'], tr: ['prodigio', 'hardcarry'] },
   ] },
   { name: 'BetBoom', country: 'ru', rep: 79, budget: 3600000, players: [
     { n: 'Boombl4', nat: 'ru', age: 26, sk: 80, roles: ['IGL', 'Entry'], tr: ['igl', 'liderNato'] },
     { n: 'Ax1Le', nat: 'ru', age: 26, sk: 85, roles: ['Rifler', 'Lurker'], tr: ['hardcarry', 'aimGod'] },
     { n: 'zorte', nat: 'ru', age: 27, sk: 80, roles: ['AWP', 'Lurker'], tr: ['hardcarry'], ov_awp: 81 },
     { n: 's1ren', nat: 'ru', age: 23, sk: 81, roles: ['Entry', 'Rifler'], tr: ['prodigio', 'hardcarry'] },
     { n: 'Magnojez', nat: 'ru', age: 20, sk: 79, roles: ['Support', 'Rifler'], tr: ['prodigio'] },
   ] },
   { name: 'Virtus.pro', country: 'ru', rep: 80, budget: 4000000, players: [
     { n: 'electroNic', nat: 'ru', age: 27, sk: 85, roles: ['Rifler', 'Lurker'], tr: ['hardcarry', 'veterano', 'cons'] },
     { n: 'FL1T', nat: 'ua', age: 24, sk: 82, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'fame', nat: 'ru', age: 22, sk: 82, roles: ['Entry', 'Rifler'], tr: ['hardcarry', 'prodigio'] },
     { n: 'mir', nat: 'ru', age: 25, sk: 80, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 83 },
     { n: 'Perfecto', nat: 'ru', age: 25, sk: 79, roles: ['Support', 'Clutcher'], tr: ['maestro', 'clutchMinister'] },
   ] },
   /* Cloud9 saiu do CS2 em fev/2025 — sem line real; squad de remanescentes/CIS livres. */
   { name: 'Cloud9', country: 'ru', rep: 74, budget: 3700000, players: [
     { n: 'interz', nat: 'ru', age: 26, sk: 77, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
     { n: 'HeavyGod', nat: 'il', age: 22, sk: 80, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 80 },
     { n: 'ICY', nat: 'kz', age: 19, sk: 81, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'sdy', nat: 'ua', age: 24, sk: 79, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'swiftik', nat: 'ru', age: 22, sk: 77, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
   ] },
   { name: 'GamerLegion', country: 'se', rep: 76, budget: 3000000, players: [
     { n: 'REZ', nat: 'se', age: 25, sk: 81, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
     { n: 'ztr', nat: 'fr', age: 19, sk: 81, roles: ['Rifler', 'Entry'], tr: ['prodigio', 'hardcarry'] },
     { n: 'Tauson', nat: 'dk', age: 19, sk: 82, roles: ['AWP', 'Rifler'], tr: ['prodigio'], ov_awp: 84 },
     { n: 'sl3nd', nat: 'cz', age: 22, sk: 78, roles: ['Lurker', 'Rifler'], tr: ['cons'] },
     { n: 'PR', nat: 'pt', age: 28, sk: 73, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
   { name: 'paiN', country: 'br', rep: 74, budget: 2600000, players: [
     { n: 'biguzera', nat: 'br', age: 27, sk: 74, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
     { n: 'nqz', nat: 'br', age: 23, sk: 80, roles: ['AWP', 'Lurker'], tr: ['hardcarry'], ov_awp: 82 },
     { n: 'snow', nat: 'br', age: 21, sk: 78, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'kauez', nat: 'br', age: 20, sk: 79, roles: ['Rifler', 'Entry'], tr: ['prodigio', 'hardcarry'] },
     { n: 'lux', nat: 'br', age: 24, sk: 73, roles: ['Support', 'Lurker'], tr: ['workhorse'] },
   ] },
   { name: 'Complexity', country: 'us', rep: 73, budget: 2800000, players: [
     { n: 'hallzerk', nat: 'no', age: 25, sk: 80, roles: ['AWP', 'Lurker'], tr: ['hardcarry'], ov_awp: 82 },
     { n: 'JT', nat: 'za', age: 29, sk: 74, roles: ['IGL', 'Support'], tr: ['igl', 'liderNato'] },
     { n: 'Grim', nat: 'us', age: 25, sk: 78, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'floppy', nat: 'us', age: 26, sk: 79, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
     { n: 'cxzi', nat: 'us', age: 21, sk: 76, roles: ['Support', 'Rifler'], tr: ['prodigio'] },
   ] },
   { name: '9z', country: 'ar', rep: 70, budget: 2200000, players: [
     { n: 'dav1deuS', nat: 'ar', age: 25, sk: 78, roles: ['AWP', 'Lurker'], tr: ['hardcarry'], ov_awp: 80 },
     { n: 'MartinezSa', nat: 'ar', age: 21, sk: 75, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'Falowww', nat: 'br', age: 23, sk: 75, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'Tomi', nat: 'ar', age: 22, sk: 74, roles: ['Rifler', 'Support'], tr: [] },
     { n: 'Try', nat: 'ar', age: 24, sk: 71, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
   { name: 'Fnatic', country: 'uk', rep: 74, budget: 2700000, players: [
     { n: 'blameF', nat: 'dk', age: 26, sk: 82, roles: ['Rifler', 'IGL', 'Clutcher'], tr: ['hardcarry', 'liderNato', 'clutchKing'] },
     { n: 'KRIMZ', nat: 'se', age: 29, sk: 79, roles: ['Support', 'Lurker'], tr: ['veterano', 'cons'] },
     { n: 'jambo', nat: 'uk', age: 22, sk: 78, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'MATYS', nat: 'pl', age: 19, sk: 80, roles: ['AWP', 'Lurker'], tr: ['prodigio'], ov_awp: 82 },
     { n: 'kyuubii', nat: 'fr', age: 21, sk: 76, roles: ['Support', 'Rifler'], tr: [] },
   ] },
   { name: 'ENCE', country: 'fi', rep: 73, budget: 2600000, players: [
     { n: 'gla1ve', nat: 'dk', age: 30, sk: 75, roles: ['IGL', 'Support'], tr: ['cerebro', 'igl', 'veterano'] },
     { n: 'goofy', nat: 'lt', age: 22, sk: 78, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'podii', nat: 'fi', age: 21, sk: 79, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'kyf', nat: 'fi', age: 20, sk: 77, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 79 },
     { n: 'maNkz', nat: 'fi', age: 24, sk: 73, roles: ['Support', 'Rifler'], tr: ['workhorse'] },
   ] },
   { name: 'Eternal Fire', country: 'tr', rep: 72, budget: 2400000, players: [
     { n: 'Calyx', nat: 'tr', age: 30, sk: 75, roles: ['Rifler', 'Lurker'], tr: ['veterano'] },
     { n: 'can', nat: 'tr', age: 21, sk: 78, roles: ['Entry', 'Rifler'], tr: ['prodigio', 'hardcarry'] },
     { n: 'hardstyl3r', nat: 'tr', age: 23, sk: 74, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'paz', nat: 'tr', age: 22, sk: 76, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 78 },
     { n: 'xicor', nat: 'tr', age: 21, sk: 74, roles: ['Support', 'Rifler'], tr: [] },
   ] },
   { name: 'Lynn Vision', country: 'cn', rep: 71, budget: 2300000, players: [
     { n: 'Starry', nat: 'cn', age: 23, sk: 78, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
     { n: 'EmiyaSama', nat: 'cn', age: 25, sk: 75, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
     { n: 'Westmelon', nat: 'cn', age: 22, sk: 77, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 79 },
     { n: 'z4kr', nat: 'cn', age: 21, sk: 76, roles: ['Rifler', 'Lurker'], tr: ['prodigio'] },
     { n: 'Moseyuh', nat: 'cn', age: 24, sk: 74, roles: ['Support', 'Rifler'], tr: ['maestro'] },
   ] },
   { name: 'TYLOO', country: 'cn', rep: 70, budget: 2200000, players: [
     { n: 'Mercury', nat: 'cn', age: 22, sk: 77, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
     { n: 'JamYoung', nat: 'cn', age: 24, sk: 78, roles: ['AWP', 'Lurker'], tr: ['hardcarry'], ov_awp: 80 },
     { n: 'Attacker', nat: 'cn', age: 26, sk: 75, roles: ['Rifler', 'Lurker'], tr: ['veterano'] },
     { n: 'qz', nat: 'cn', age: 21, sk: 73, roles: ['Support', 'Rifler'], tr: [] },
     { n: 'Jee', nat: 'cn', age: 23, sk: 72, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
   { name: 'Imperial', country: 'br', rep: 69, budget: 2000000, players: [
     { n: 'VINI', nat: 'br', age: 24, sk: 77, roles: ['Rifler', 'Lurker'], tr: ['hardcarry'] },
     { n: 'decenty', nat: 'br', age: 22, sk: 75, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'noway', nat: 'br', age: 23, sk: 76, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 78 },
     { n: 'felp', nat: 'br', age: 28, sk: 73, roles: ['Support', 'Lurker'], tr: ['veterano'] },
     { n: 'robko', nat: 'cz', age: 21, sk: 72, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
   { name: 'SAW', country: 'pt', rep: 68, budget: 1900000, players: [
     { n: 'story', nat: 'pt', age: 21, sk: 79, roles: ['Rifler', 'Entry'], tr: ['prodigio', 'hardcarry'] },
     { n: 'rmn', nat: 'pt', age: 27, sk: 73, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'ewjerkz', nat: 'pt', age: 23, sk: 75, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 77 },
     { n: 'Ag1l', nat: 'pt', age: 24, sk: 73, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'MUTiRiS', nat: 'pt', age: 25, sk: 72, roles: ['Support', 'Rifler'], tr: ['maestro'] },
   ] },
   { name: 'M80', country: 'us', rep: 67, budget: 1800000, players: [
     { n: 'slaxz-', nat: 'de', age: 24, sk: 75, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'reck', nat: 'us', age: 22, sk: 74, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 's1n', nat: 'ca', age: 23, sk: 75, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 77 },
     { n: 'swisher', nat: 'us', age: 27, sk: 71, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'Lake', nat: 'us', age: 21, sk: 74, roles: ['Rifler', 'Support'], tr: ['prodigio'] },
   ] },
   { name: 'Monte', country: 'ua', rep: 69, budget: 2000000, players: [
     { n: 'woro2k', nat: 'ua', age: 24, sk: 79, roles: ['Rifler', 'Lurker'], tr: ['hardcarry'] },
     { n: 'DemQQ', nat: 'ua', age: 26, sk: 74, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'Krad', nat: 'ua', age: 21, sk: 77, roles: ['AWP', 'Lurker'], tr: ['prodigio'], ov_awp: 79 },
     { n: 'brnz4n', nat: 'ua', age: 22, sk: 76, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
     { n: 'leky', nat: 'sk', age: 23, sk: 73, roles: ['Support', 'Rifler'], tr: [] },
   ] },
   { name: 'B8', country: 'ua', rep: 66, budget: 1700000, players: [
     { n: 'esenthial', nat: 'ua', age: 23, sk: 76, roles: ['IGL', 'Rifler'], tr: ['igl', 'hardcarry'] },
     { n: 'npl', nat: 'ua', age: 24, sk: 75, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'ali1', nat: 'ua', age: 21, sk: 75, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 77 },
     { n: 'shalfey', nat: 'ua', age: 20, sk: 74, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'tonyblack', nat: 'ua', age: 25, sk: 71, roles: ['Support', 'Lurker'], tr: ['maestro'] },
   ] },
   { name: 'Wildcard', country: 'us', rep: 64, budget: 1500000, players: [
     { n: 'susp', nat: 'us', age: 23, sk: 74, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
     { n: 'JBa', nat: 'us', age: 22, sk: 73, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'Nopa', nat: 'fi', age: 24, sk: 74, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 76 },
     { n: 'Phantom', nat: 'us', age: 21, sk: 73, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'vsm', nat: 'ca', age: 25, sk: 70, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
   { name: 'Rare Atom', country: 'cn', rep: 65, budget: 1600000, players: [
     { n: 'Summer', nat: 'cn', age: 25, sk: 76, roles: ['Rifler', 'Lurker'], tr: ['hardcarry'] },
     { n: 'ChildKing', nat: 'cn', age: 23, sk: 74, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'kaze', nat: 'cn', age: 28, sk: 77, roles: ['AWP', 'Lurker'], tr: ['veterano', 'hardcarry'], ov_awp: 79 },
     { n: 'Macho', nat: 'cn', age: 22, sk: 72, roles: ['Support', 'Rifler'], tr: [] },
     { n: 'nodios', nat: 'cn', age: 24, sk: 71, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
  ]
 },
 '2019': {
  label: 'CS:GO — Era de Ouro 2019', startYear: 2019,
  teams: [
   { name: 'Astralis', country: 'dk', rep: 98, budget: 5000000, players: [
     { n: 'gla1ve', nat: 'dk', age: 24, sk: 84, roles: ['IGL', 'Support'], tr: ['cerebro', 'igl', 'liderNato'] },
     { n: 'device', nat: 'dk', age: 24, sk: 92, roles: ['AWP', 'Lurker'], tr: ['sangueFrio', 'cons', 'estrela'], ov_awp: 94 },
     { n: 'dupreeh', nat: 'dk', age: 26, sk: 88, roles: ['Entry', 'Rifler'], tr: ['hardcarry', 'veterano'] },
     { n: 'Magisk', nat: 'dk', age: 21, sk: 88, roles: ['Rifler', 'Lurker'], tr: ['cons', 'clutchKing'] },
     { n: 'Xyp9x', nat: 'dk', age: 24, sk: 82, roles: ['Support', 'Clutcher'], tr: ['clutchMinister', 'maestro'] },
   ] },
   { name: 'Natus Vincere', country: 'ua', rep: 92, budget: 3500000, players: [
     { n: 's1mple', nat: 'ua', age: 22, sk: 97, roles: ['AWP', 'Rifler', 'Lurker'], tr: ['aimGod', 'hardcarry', 'estrela', 'sangueFrio'], ov_awp: 98 },
     { n: 'electronic', nat: 'ru', age: 21, sk: 90, roles: ['Rifler', 'Lurker'], tr: ['cons', 'hardcarry'] },
     { n: 'Boombl4', nat: 'ru', age: 21, sk: 78, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'Perfecto', nat: 'ru', age: 19, sk: 78, roles: ['Support', 'Lurker'], tr: ['prodigio', 'maestro'] },
     { n: 'flamie', nat: 'ru', age: 22, sk: 80, roles: ['Rifler', 'AWP'], tr: ['inconsistente'] },
   ] },
   { name: 'Team Liquid', country: 'us', rep: 90, budget: 3500000, players: [
     { n: 'EliGE', nat: 'us', age: 22, sk: 90, roles: ['Rifler', 'Entry'], tr: ['hardcarry', 'aimGod'] },
     { n: 'Twistzz', nat: 'ca', age: 20, sk: 88, roles: ['Rifler', 'Lurker'], tr: ['aimGod', 'cons'] },
     { n: 'NAF', nat: 'ca', age: 21, sk: 86, roles: ['Lurker', 'Support', 'Clutcher'], tr: ['cons', 'clutchKing'] },
     { n: 'nitr0', nat: 'us', age: 25, sk: 79, roles: ['IGL', 'Support'], tr: ['igl', 'liderNato'] },
     { n: 'Stewie2K', nat: 'us', age: 21, sk: 82, roles: ['Entry', 'Rifler'], tr: ['hardcarry', 'pavioCurto'] },
   ] },
   { name: 'Vitality', country: 'fr', rep: 85, budget: 3000000, players: [
     { n: 'ZywOo', nat: 'fr', age: 19, sk: 94, roles: ['AWP', 'Rifler', 'Lurker'], tr: ['aimGod', 'prodigio', 'hardcarry'], ov_awp: 96 },
     { n: 'apEX', nat: 'fr', age: 25, sk: 80, roles: ['IGL', 'Entry'], tr: ['igl', 'liderNato', 'pavioCurto'] },
     { n: 'RpK', nat: 'fr', age: 31, sk: 78, roles: ['Support', 'Rifler'], tr: ['veterano', 'workhorse'] },
     { n: 'ALEX', nat: 'uk', age: 24, sk: 77, roles: ['IGL', 'Rifler'], tr: ['cerebro'] },
     { n: 'NBK-', nat: 'fr', age: 27, sk: 78, roles: ['Lurker', 'Support'], tr: ['veterano'] },
   ] },
   { name: 'MIBR', country: 'br', rep: 84, budget: 2800000, players: [
     { n: 'FalleN', nat: 'br', age: 28, sk: 85, roles: ['AWP', 'IGL', 'Support'], tr: ['igl', 'veterano', 'liderNato'], ov_awp: 88 },
     { n: 'coldzera', nat: 'br', age: 24, sk: 88, roles: ['Lurker', 'Rifler'], tr: ['hardcarry', 'clutchKing'] },
     { n: 'fer', nat: 'br', age: 27, sk: 85, roles: ['Entry', 'Rifler'], tr: ['hardcarry', 'pavioCurto'] },
     { n: 'TACO', nat: 'br', age: 24, sk: 74, roles: ['Support'], tr: ['workhorse', 'maestro'] },
     { n: 'kng', nat: 'br', age: 24, sk: 80, roles: ['Rifler', 'Entry'], tr: ['pavioCurto', 'hardcarry'] },
   ] },
   { name: 'FaZe', country: 'us', rep: 86, budget: 4000000, players: [
     { n: 'NiKo', nat: 'ba', age: 22, sk: 93, roles: ['Rifler', 'IGL', 'Lurker'], tr: ['aimGod', 'hardcarry', 'estrela'] },
     { n: 'rain', nat: 'no', age: 25, sk: 84, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 'GuardiaN', nat: 'sk', age: 32, sk: 82, roles: ['AWP', 'Lurker'], tr: ['veterano', 'sangueFrio'], ov_awp: 85 },
     { n: 'olofmeister', nat: 'se', age: 27, sk: 80, roles: ['Support', 'Lurker'], tr: ['veterano', 'clutchKing'] },
     { n: 'AdreN', nat: 'kz', age: 27, sk: 75, roles: ['IGL', 'Support'], tr: ['igl'] },
   ] },
   { name: 'mousesports', country: 'de', rep: 83, budget: 2500000, players: [
     { n: 'ropz', nat: 'ee', age: 19, sk: 86, roles: ['Lurker', 'Rifler'], tr: ['prodigio', 'cons'] },
     { n: 'karrigan', nat: 'dk', age: 29, sk: 76, roles: ['IGL', 'Support'], tr: ['cerebro', 'igl', 'liderNato'] },
     { n: 'woxic', nat: 'tr', age: 20, sk: 84, roles: ['AWP', 'Lurker'], tr: ['hardcarry', 'inconsistente'], ov_awp: 86 },
     { n: 'frozen', nat: 'sk', age: 17, sk: 82, roles: ['Rifler', 'Entry'], tr: ['prodigio', 'aimGod'] },
     { n: 'chrisJ', nat: 'de', age: 25, sk: 76, roles: ['Support', 'AWP'], tr: ['veterano'] },
   ] },
   { name: 'ENCE', country: 'fi', rep: 80, budget: 2200000, players: [
     { n: 'allu', nat: 'fi', age: 27, sk: 80, roles: ['AWP', 'Lurker'], tr: ['veterano', 'sangueFrio'], ov_awp: 83 },
     { n: 'Aleksib', nat: 'fi', age: 22, sk: 76, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
     { n: 'sergej', nat: 'fi', age: 20, sk: 83, roles: ['Rifler', 'Entry'], tr: ['hardcarry', 'prodigio'] },
     { n: 'Aerial', nat: 'fi', age: 23, sk: 75, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'xseveN', nat: 'fi', age: 25, sk: 74, roles: ['Support', 'Rifler'], tr: ['workhorse'] },
   ] },
   { name: 'EG', country: 'us', rep: 82, budget: 2600000, players: [
     { n: 'CeRq', nat: 'bg', age: 19, sk: 85, roles: ['AWP', 'Lurker'], tr: ['prodigio', 'aimGod'], ov_awp: 87 },
     { n: 'Brehze', nat: 'us', age: 21, sk: 86, roles: ['Rifler', 'Lurker'], tr: ['hardcarry', 'cons'] },
     { n: 'tarik', nat: 'us', age: 23, sk: 78, roles: ['Entry', 'IGL'], tr: ['liderNato', 'pavioCurto'] },
     { n: 'stanislaw', nat: 'ca', age: 26, sk: 77, roles: ['IGL', 'Support'], tr: ['igl', 'cerebro'] },
     { n: 'Ethan', nat: 'us', age: 21, sk: 79, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
   ] },
   { name: 'fnatic', country: 'se', rep: 79, budget: 2400000, players: [
     { n: 'KRIMZ', nat: 'se', age: 24, sk: 84, roles: ['Support', 'Lurker', 'Clutcher'], tr: ['cons', 'clutchMinister'] },
     { n: 'flusha', nat: 'se', age: 26, sk: 80, roles: ['Lurker', 'IGL'], tr: ['cerebro', 'veterano'] },
     { n: 'Brollan', nat: 'se', age: 17, sk: 80, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'Golden', nat: 'se', age: 26, sk: 74, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'JW', nat: 'se', age: 24, sk: 80, roles: ['AWP', 'Entry'], tr: ['inconsistente', 'hardcarry'], ov_awp: 83 },
   ] },
   { name: 'NRG/100T', country: 'us', rep: 78, budget: 2300000, players: [
     { n: 'nitr0', nat: 'us', age: 25, sk: 78, roles: ['IGL', 'Support'], tr: ['igl'] },
     { n: 'daps', nat: 'ca', age: 27, sk: 72, roles: ['IGL', 'Support'], tr: ['cerebro'] },
     { n: 'FugLy', nat: 'us', age: 22, sk: 75, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 'nahtE', nat: 'us', age: 21, sk: 76, roles: ['Rifler', 'Lurker'], tr: ['cons'] },
     { n: 'cele', nat: 'us', age: 22, sk: 74, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 77 },
   ] },
   { name: 'Renegades', country: 'au', rep: 77, budget: 2000000, players: [
     { n: 'jks', nat: 'au', age: 24, sk: 82, roles: ['Rifler', 'Lurker'], tr: ['cons', 'hardcarry'] },
     { n: 'Liazz', nat: 'au', age: 21, sk: 78, roles: ['Support', 'Clutcher'], tr: ['clutchKing'] },
     { n: 'Gratisfaction', nat: 'au', age: 22, sk: 75, roles: ['Entry', 'Rifler'], tr: ['hardcarry'] },
     { n: 'AZR', nat: 'au', age: 27, sk: 72, roles: ['IGL', 'Support'], tr: ['igl', 'liderNato'] },
     { n: 'jkaem', nat: 'no', age: 25, sk: 76, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 79 },
   ] },
  ]
 }
};

export const FA_NAMES = {
 '2025': ['nicoodoz', 'Maden', 'Krad', 'swisher', 'floppy', 'JT', 'dav1deuS', 'Lucky', 'headtr1ck', 'nin9', 'demho', 'bodyy', 'redux', 'Buzz', 'degster', 'nilo', 'nawwk', 'Jackinho'],
 '2019': ['suNny', 'hampus', 'Plopski', 'REZ', 'draken', 'dennis', 'Lekr0', 'f0rest', 'GeT_RiGhT', 'Xizt', 'mertz', 'tabseN', 'kioShiMa', 'ScreaM', 'RUSH', 'autimatic', 'shox', 'kennyS', 'ALEX', 'smooya']
};

function buildCalendar(year) {
  const T = [
   { name: 'IEM Katowice', city: 'Katowice', country: 'pl', m: 1, d: 5, len: 9, tier: 1, prize: 1000000, minRank: 8 },
   { name: 'ESL Pro League S1', city: 'Malta', country: 'es', m: 3, d: 8, len: 14, tier: 1, prize: 850000, minRank: 14 },
   { name: 'PGL Major (Spring)', city: 'Copenhagen', country: 'dk', m: 4, d: 20, len: 12, tier: 1, prize: 1250000, minRank: 16, major: true },
   { name: 'IEM Dallas', city: 'Dallas', country: 'us', m: 5, d: 25, len: 6, tier: 2, prize: 250000, minRank: 12 },
   { name: 'BLAST Spring Final', city: 'London', country: 'uk', m: 6, d: 12, len: 5, tier: 1, prize: 425000, minRank: 8 },
   { name: 'IEM Cologne', city: 'Cologne', country: 'de', m: 7, d: 23, len: 9, tier: 1, prize: 1000000, minRank: 10 },
   { name: 'Gamers8 / Riyadh', city: 'Riyadh', country: 'sr', m: 8, d: 24, len: 7, tier: 1, prize: 1500000, minRank: 8 },
   { name: 'ESL Pro League S2', city: 'Stockholm', country: 'se', m: 9, d: 15, len: 14, tier: 1, prize: 850000, minRank: 14 },
   { name: 'IEM Rio', city: 'Rio de Janeiro', country: 'br', m: 10, d: 10, len: 7, tier: 2, prize: 250000, minRank: 14 },
   { name: 'PGL Major (Fall)', city: 'Shanghai', country: 'mn', m: 11, d: 1, len: 12, tier: 1, prize: 1250000, minRank: 16, major: true },
   { name: 'BLAST World Final', city: 'Singapore', country: 'mn', m: 11, d: 28, len: 6, tier: 1, prize: 1000000, minRank: 8 },
  ];
  return T.map(t => ({ ...t, date: new Date(year, t.m, t.d), end: new Date(year, t.m, t.d + t.len) }));
}

/* ---------- GAME STATE ---------- */
let G: any = null;
let M: any = null;
export const MAPS = ['Mirage', 'Inferno', 'Nuke', 'Ancient', 'Anubis', 'Dust2', 'Train'];
export const VERSION = '1.7.0';
let G_scratchCountry = 'br';

/* ---------- INFRA SEED (do mundo real) ----------
   Cada org nasce com infraestrutura própria (pesquisa HLTV/imprensa/sites das orgs),
   em vez de todas iguais. hq/treino 0-5; analista/psico/nutri/fisio/midia 0-3.
   Astralis (pioneira em sports science), Liquid (Alienware facility), Vitality
   (Stade de France), Falcons (orçamento saudita) e FURIA (salas de fisio/psico)
   nascem fortes; orgs regionais menores nascem enxutas. */
const INFRA_DEFAULT = { hq: 1, treino: 1, psico: 0, nutri: 0, analista: 0, fisio: 0, midia: 0 };
const INFRA_SEED = {
  // Elite
  'Vitality':      { hq: 5, treino: 5, analista: 3, psico: 3, nutri: 3, fisio: 3, midia: 3 },
  'Liquid':        { hq: 5, treino: 5, analista: 3, psico: 3, nutri: 3, fisio: 3, midia: 3 },
  'Team Liquid':   { hq: 5, treino: 5, analista: 3, psico: 3, nutri: 3, fisio: 3, midia: 3 },
  'Astralis':      { hq: 4, treino: 5, analista: 3, psico: 3, nutri: 3, fisio: 3, midia: 2 },
  'Falcons':       { hq: 5, treino: 4, analista: 3, psico: 3, nutri: 3, fisio: 3, midia: 3 },
  // Strong
  'Natus Vincere': { hq: 5, treino: 4, analista: 3, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'FaZe':          { hq: 4, treino: 3, analista: 2, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'G2':            { hq: 4, treino: 3, analista: 3, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'MOUZ':          { hq: 4, treino: 4, analista: 3, psico: 2, nutri: 2, fisio: 2, midia: 2 },
  'mousesports':   { hq: 4, treino: 4, analista: 3, psico: 2, nutri: 2, fisio: 2, midia: 2 },
  'FURIA':         { hq: 4, treino: 4, analista: 3, psico: 3, nutri: 2, fisio: 3, midia: 3 },
  'Spirit':        { hq: 4, treino: 4, analista: 3, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'The MongolZ':   { hq: 3, treino: 3, analista: 2, psico: 2, nutri: 1, fisio: 1, midia: 3 },
  // Mid
  'Aurora':        { hq: 3, treino: 3, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'BetBoom':       { hq: 3, treino: 3, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'Virtus.pro':    { hq: 4, treino: 3, analista: 2, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'Cloud9':        { hq: 4, treino: 3, analista: 2, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'Fnatic':        { hq: 4, treino: 3, analista: 2, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'fnatic':        { hq: 4, treino: 3, analista: 2, psico: 2, nutri: 2, fisio: 2, midia: 3 },
  'Heroic':        { hq: 3, treino: 3, analista: 3, psico: 2, nutri: 1, fisio: 1, midia: 2 },
  'ENCE':          { hq: 3, treino: 3, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'Complexity':    { hq: 4, treino: 3, analista: 2, psico: 2, nutri: 2, fisio: 2, midia: 2 },
  'Eternal Fire':  { hq: 3, treino: 3, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'paiN':          { hq: 3, treino: 3, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 3 },
  'GamerLegion':   { hq: 3, treino: 3, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  // Lean
  'MIBR':          { hq: 3, treino: 2, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 3 },
  'Imperial':      { hq: 2, treino: 2, analista: 2, psico: 1, nutri: 1, fisio: 1, midia: 3 },
  '9z':            { hq: 2, treino: 2, analista: 1, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'EG':            { hq: 3, treino: 2, analista: 1, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'NRG/100T':      { hq: 3, treino: 2, analista: 1, psico: 1, nutri: 1, fisio: 1, midia: 2 },
  'TYLOO':         { hq: 2, treino: 2, analista: 1, psico: 1, nutri: 0, fisio: 0, midia: 2 },
  'Rare Atom':     { hq: 2, treino: 2, analista: 1, psico: 0, nutri: 0, fisio: 0, midia: 1 },
  'Lynn Vision':   { hq: 2, treino: 2, analista: 1, psico: 0, nutri: 0, fisio: 0, midia: 1 },
  'Monte':         { hq: 2, treino: 2, analista: 1, psico: 0, nutri: 0, fisio: 0, midia: 1 },
  'B8':            { hq: 2, treino: 2, analista: 1, psico: 0, nutri: 0, fisio: 0, midia: 2 },
  'Wildcard':      { hq: 2, treino: 2, analista: 1, psico: 1, nutri: 0, fisio: 0, midia: 1 },
  'M80':           { hq: 2, treino: 2, analista: 1, psico: 1, nutri: 0, fisio: 0, midia: 2 },
  'SAW':           { hq: 2, treino: 2, analista: 1, psico: 0, nutri: 0, fisio: 0, midia: 1 },
  'Renegades':     { hq: 2, treino: 2, analista: 1, psico: 0, nutri: 0, fisio: 0, midia: 1 },
};
function seedInfra(name) { const s = INFRA_SEED[name]; return s ? { ...s } : { ...INFRA_DEFAULT }; }

/* ---------- LINEUPS (tempo-de-casa real p/ semear química) ----------
   since = ano de formação do core; recent = reforços (anos de casa); stab = estabilidade.
   Usado só na criação do jogo p/ dar tempo-junto inicial realista a cada dupla. */
const LINEUPS = {
  '2025': {
    'Vitality':      { since: 2021, stab: 'high',   recent: { ropz: 0.4, mezii: 1.7, flameZ: 1.9 } },
    'Spirit':        { since: 2022, stab: 'high',   recent: { sh1ro: 1.5, donk: 1.5, zont1x: 1.5 } },
    'Falcons':       { since: 2025, stab: 'medium', recent: { m0NESY: 0.2, kyousuke: 0.05 } },
    'MOUZ':          { since: 2022, stab: 'high',   recent: { Spinx: 0.4, Brollan: 1.4 } },
    'Natus Vincere': { since: 2023, stab: 'high',   recent: { w0nderful: 1.5 } },
    'FaZe':          { since: 2021, stab: 'medium', recent: { EliGE: 0.4, frozen: 1.5 } },
    'G2':            { since: 2025, stab: 'low',    recent: {} },
    'FURIA':         { since: 2022, stab: 'medium', recent: { molodoy: 1, YEKINDAR: 1, FalleN: 1 } },
    'The MongolZ':   { since: 2023, stab: 'high',   recent: { Senzu: 1.5 } },
    'Astralis':      { since: 2023, stab: 'medium', recent: { device: 0.5 } },
    'Liquid':        { since: 2024, stab: 'low',    recent: { NertZ: 0.4, siuhy: 0.3, ultimate: 1 } },
    'Heroic':        { since: 2024, stab: 'medium', recent: { SunPayus: 0.05, tN1R: 0.05 } }, // trio ex-Sangal desde 2024
    'Aurora':        { since: 2023, stab: 'high',   recent: {} },
    'BetBoom':       { since: 2023, stab: 'medium', recent: { Boombl4: 0.05, Ax1Le: 0.05, Magnojez: 0.8 } }, // zorte+s1ren core 2023
    'Virtus.pro':    { since: 2022, stab: 'medium', recent: { electroNic: 1, mir: 0.2, Perfecto: 0.1 } },
    'Cloud9':        { since: 2024, stab: 'low',    recent: { HeavyGod: 0.5, ICY: 0.4, sdy: 0.2, swiftik: 0.2 } }, // remontagem CIS
  },
  '2019': {
    'Astralis':      { since: 2016, stab: 'high',   recent: { Magisk: 1.5 } },
    'Natus Vincere': { since: 2017, stab: 'medium', recent: { Boombl4: 0.6 } },
    'Team Liquid':   { since: 2016, stab: 'high',   recent: { NAF: 1, Stewie2K: 0.5 } },
    'Vitality':      { since: 2018, stab: 'medium', recent: { ALEX: 0.5 } },
    'MIBR':          { since: 2015, stab: 'low',    recent: { kng: 0.4 } },
    'FaZe':          { since: 2017, stab: 'low',    recent: { AdreN: 0.2 } },
    'mousesports':   { since: 2017, stab: 'low',    recent: { karrigan: 0.3, woxic: 0.3, frozen: 0.3 } },
    'ENCE':          { since: 2018, stab: 'medium', recent: {} },
    'EG':            { since: 2017, stab: 'high',   recent: { tarik: 0.6, stanislaw: 0.1 } },
    'fnatic':        { since: 2017, stab: 'low',    recent: { Golden: 0.3, flusha: 0.3 } },
    'NRG/100T':      { since: 2018, stab: 'medium', recent: {} },
    'Renegades':     { since: 2015, stab: 'medium', recent: { jkaem: 1, Liazz: 0.3, Gratisfaction: 0.3 } },
  },
};

export function newGameFromTeam(eraKey, teamIdx, clubName, diff) {
  const era = DB[eraKey];
  const startY = era.startYear;
  const BUDGET_SCALE = 0.30;
  const world = era.teams.map((t, i) => {
    const players = t.players.map(p => buildPlayer(p));
    return { id: i, name: t.name, country: t.country, rep: t.rep, budget: Math.round(t.budget * BUDGET_SCALE), roster: players, coach: makeCoach(t.name),
      infra: seedInfra(t.name),
      morale: 65, points: Math.round(t.rep * 10 + rnd(-30, 30)), isUser: false, history: [] };
  });
  let userTeamObj;
  if (teamIdx >= 0) { userTeamObj = world[teamIdx]; userTeamObj.isUser = true; if (clubName) userTeamObj.name = clubName; }
  else {
    const budgets = { facil: 1100000, normal: 650000, dificil: 300000 };
    const fa = makeFreeAgents(eraKey, 12);
    const roster = fa.sort((a, b) => overall(b) - overall(a)).slice(0, 5);
    userTeamObj = { id: world.length, name: clubName || 'Nova Org', country: G_scratchCountry || 'br', rep: 40,
      budget: budgets[diff] || 1500000, roster, coach: makeCoach('staff'),
      infra: { hq: 1, treino: 0, psico: 0, nutri: 0, analista: 0, fisio: 0, midia: 0 }, morale: 60, points: 120, isUser: true, history: [] };
    world.push(userTeamObj);
  }
  if (teamIdx >= 0) { const mult = { facil: 1.6, normal: 1, dificil: .6 }[diff] || 1; userTeamObj.budget = Math.round(userTeamObj.budget * mult); }

  G = {
    era: eraKey, year: startY, date: new Date(startY, 0, 2),
    diff, world, userId: userTeamObj.id,
    calendar: buildCalendar(startY),
    freeAgents: makeFreeAgents(eraKey, 16),
    news: [], chemistry: {}, pendingEvent: null,
    season: 1, nextTournamentDone: new Set(),
    transferLog: [], seenEasterEggs: [], negotiations: []
  };
  world.forEach(t => initChemistry(t, eraKey, startY)); // semeia tempo-de-casa real p/ todos
  pushNews('serio', 'Imprensa', `${userTeamObj.name} inicia a temporada ${startY}. Expectativa de torcida nas alturas.`);
  pushNews('torcida', 'Torcida', pick([`bora ${userTeamObj.name}!! ano do título eu sinto no ar 🐐`, `se nao ganhar major eu paro de assistir (mentira, nunca paro)`, `confia no processo, confia`]));
  scheduleNext();
  G.slotName = 'slot_' + (G.date.getTime());
  saveLocal();
  render();
}
export function setScratchCountry(c) { G_scratchCountry = c; }

function rollMapAff(name) {
  const r = seeded(hash(name + 'maps'));
  const sh = MAPS.slice().sort(() => r() - 0.5); const o = {}; MAPS.forEach(m => o[m] = 0);
  const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
  o[sh[0]] = ri(7, 13); o[sh[1]] = ri(3, 8);
  o[sh[sh.length - 1]] = -ri(7, 13); o[sh[sh.length - 2]] = -ri(3, 8);
  return o;
}
function buildPlayer(raw) {
  const p = { ...raw, id: hash(raw.n + raw.nat + raw.age + (raw.sk || '')), roles: [...raw.roles], tr: [...(raw.tr || [])] };
  p.attrs = deriveAttrs(p);
  p.ov = overall(p);
  p.mapAff = rollMapAff(raw.n);
  p.recentRatings = [];
  p.recentForm = 0;
  p.salarySchedule = null;
  p.potential = rollPotential(p);
  p.growthRate = +(0.4 + Math.random() * 1.0).toFixed(2);
  p.peakAge = rnd(23, 29);
  p.declineAge = Math.max(p.peakAge + 1, rnd(27, 36));
  p.declineRate = +(0.5 + Math.random() * 1.6).toFixed(2);
  p.contract = rnd(1, 3);
  p.value = valueOf(p);
  p.salary = Math.round((p.value * 0.011 + 8000) / 1000) * 1000;
  p.buyout = Math.round(p.value * (p.tr.includes('estrela') ? 5 : p.contract >= 3 ? 4 : 3.2));
  p.ego = clamp((p.tr.includes('estrela') ? 70 : p.tr.includes('ego') ? 75 : 45) + (p.ov - 70) + rnd(-8, 8));
  p.morale = rnd(60, 80);
  p.form = rnd(-10, 15);
  p.frustration = 0;
  p.injuredDays = 0;
  p.profitShare = p.tr.includes('estrela') ? rnd(2, 5) : 0;
  p.prizeShare = rnd(8, 15);
  return p;
}
function makeCoach(seed) {
  const names = ['XTQZZZ', 'zonic', 'rejin', 'blameF-coach', 'THREAT', 'pita', 'elmapuddy', 'kassad', 'C0M', 'Hepa', 'seized', 'syrson', 'dav1d', 'B1ad3', 'ash'];
  const r = seeded(hash(seed + 'coach'));
  return { name: names[Math.floor(r() * names.length)], tactic: 55 + Math.floor(r() * 35), motivation: 50 + Math.floor(r() * 40), scouting: 50 + Math.floor(r() * 40) };
}
function makeFreeAgents(eraKey, n) {
  const pool = FA_NAMES[eraKey] || FA_NAMES['2025'];
  const nats = eraKey === '2025' ? ['fr', 'dk', 'se', 'us', 'br', 'ua', 'ru', 'fi', 'pl', 'de', 'il', 'tr'] : ['se', 'dk', 'us', 'br', 'fr', 'ua', 'ru', 'fi', 'no', 'ca'];
  const roles = ROLES.slice();
  const out = []; const used = new Set();
  for (let i = 0; i < n; i++) {
    let nm = pick(pool); let g = 0; while (used.has(nm) && g++ < 20) nm = pick(pool); if (used.has(nm)) nm = nm + '-' + i; used.add(nm);
    const r1 = pick(roles); const roleSet = [r1]; if (Math.random() > .5) roleSet.push(pick(roles.filter(x => x !== r1)));
    const sk = rnd(58, 80);
    out.push(buildPlayer({ n: nm, nat: pick(nats), age: rnd(17, 30), sk, roles: [...new Set(roleSet)], tr: Math.random() > .5 ? [pick(['cons', 'hardcarry', 'prodigio', 'maestro', 'workhorse', 'inconsistente', 'veterano'])] : [] }));
  }
  return out;
}

/* ---------------- CHEMISTRY ----------------
   Química agora é VIVA e ancorada no mundo real. Cada dupla tem:
     valor = BASE(estrutural) + DUO_REAL + BÔNUS_TEMPO_JUNTOS + HUMOR_ACUMULADO
   - BASE: nacionalidade, língua, sinergia de função, traits, ego (estático).
   - DUO_REAL: tabela de duplas reais (pesquisa HLTV/Liquipedia).
   - TEMPO_JUNTO: curva de familiaridade com retorno decrescente; cresce no save.
   - HUMOR: deriva semanal por traits/idioma + choques de resultado (vitória/derrota).
   O estado evolutivo por dupla fica em team.chemState[key] = { td: diasJuntos, mood }.    */
const LANG_FAM = { ru: 'sl', ua: 'sl', pl: 'sl', cz: 'sl', sk: 'sl', sr: 'sl', bg: 'sl', kz: 'sl', by: 'sl', dk: 'sc', se: 'sc', no: 'sc', fi: 'sc', ee: 'sc', us: 'en', ca: 'en', uk: 'en', au: 'en', br: 'pt', pt: 'pt', fr: 'fr', es: 'es', ar: 'es' };

/* Duplas reais — sinergia documentada (very strong=+16, strong=+9, fraca=-6).
   Chave por apelido, ordem-independente. Vale tanto pra 2025 quanto 2019;
   um par só conta quando os dois estão no mesmo time. */
const DUOS = {
  // ---- 2025 ----
  'apEX|ZywOo': 16, 'ZywOo|flameZ': 9, 'ropz|mezii': 9,
  'sh1ro|chopper': 16, 'chopper|magixx': 9, 'donk|sh1ro': 16,
  'NiKo|m0NESY': 16, 'TeSeS|Magisk': 9,
  'torzsi|xertioN': 9, 'Spinx|Brollan': 9,
  'Aleksib|jL': 9, 'w0nderful|b1t': 9,
  'karrigan|rain': 16, 'karrigan|broky': 9, 'frozen|broky': 9,
  'huNter-|Snax': 9, 'malbsMd|SunPayus': 9,
  'KSCERATO|yuurih': 16, 'FalleN|molodoy': 9, 'KSCERATO|YEKINDAR': 9,
  '910|bLitz': 16, 'mzinho|Senzu': 9,
  'stavn|jabbi': 16, 'device|HooXi': 9,
  'NAF|Twistzz': 16, 'siuhy|ultimate': 9,
  'LNZ|yxngstxr': 16, 'SunPayus|xfl0ud': 9,
  'zorte|s1ren': 16, 'Boombl4|Ax1Le': 9, 'Magnojez|zorte': 9,
  'XANTARES|woxic': 16, 'XANTARES|MAJ3R': 9,
  'FL1T|fame': 16, 'electroNic|FL1T': 9,
  'Ax1Le|interz': 16,
  // ---- 2019 ----
  'dupreeh|Xyp9x': 16, 'gla1ve|device': 16, 'device|Magisk': 9, 'gla1ve|Xyp9x': 9,
  's1mple|electronic': 16, 'Boombl4|s1mple': 9, 's1mple|flamie': -6,
  'EliGE|Twistzz': 16, 'EliGE|nitr0': 16, 'nitr0|Stewie2K': 9, 'NAF|EliGE': 9,
  'NBK-|apEX': 16, 'ALEX|ZywOo': 9, 'NBK-|ZywOo': -6,
  'FalleN|fer': 16, 'FalleN|coldzera': 16, 'coldzera|fer': 9, 'TACO|FalleN': 9, 'kng|FalleN': -6,
  'NiKo|rain': 16, 'GuardiaN|NiKo': 9, 'olofmeister|rain': 9,
  'karrigan|ropz': 9, 'ropz|chrisJ': 9, 'woxic|karrigan': 9, 'frozen|ropz': -6,
  'Aleksib|sergej': 16, 'allu|Aleksib': 9, 'Aleksib|xseveN': 9, 'allu|sergej': 9,
  'CeRq|Brehze': 16, 'stanislaw|Brehze': 9, 'tarik|stanislaw': 9, 'Ethan|Brehze': 9,
  'KRIMZ|flusha': 16, 'KRIMZ|JW': 16, 'Golden|KRIMZ': 9, 'Brollan|JW': -6,
  'daps|Ethan': 9, 'daps|FugLy': -6,
  'AZR|jks': 16, 'jks|Liazz': 9, 'jkaem|jks': 9, 'AZR|Gratisfaction': -6,
};
function duoMod(a, b) { return DUOS[a.n + '|' + b.n] ?? DUOS[b.n + '|' + a.n] ?? 0; }

/* tempo junto -> bônus de química (familiaridade, retorno decrescente, teto ~13) */
function tenureBonus(days) { const yrs = Math.max(0, days) / 365; return Math.round(13 * (1 - Math.exp(-yrs / 1.6))); }

/* compatibilidade estrutural + duo real (parte estática da química) */
function structuralChem(a, b) {
  let c = 50;
  if (a.nat === b.nat) c += 14; else c -= 4;
  if (LANG_FAM[a.nat] && LANG_FAM[a.nat] === LANG_FAM[b.nat] && a.nat !== b.nat) c += 7;
  const ra = a.roles[0], rb = b.roles[0];
  const syn = [['Entry', 'Support'], ['AWP', 'Lurker'], ['IGL', 'Support'], ['Entry', 'AWP'], ['Lurker', 'Rifler']];
  if (syn.some(s => (s[0] === ra && s[1] === rb) || (s[1] === ra && s[0] === rb))) c += 10;
  if (ra === rb && (ra === 'IGL' || ra === 'AWP')) c -= 14;
  if (a.ego > 70 && b.ego > 70) c -= 12;
  if (a.tr.includes('liderNato') || b.tr.includes('liderNato')) c += 6;
  if (a.tr.includes('mudo') || b.tr.includes('mudo')) c -= 6;
  if (a.tr.includes('pavioCurto') && b.tr.includes('pavioCurto')) c -= 8;
  c += duoMod(a, b);
  const r = seeded(hash(a.n + b.n)); c += Math.round(r() * 6 - 3);
  return c;
}

/* deriva passiva por SEMANA (idioma/país + traits + ego) — sinal de pra onde a dupla caminha */
function chemClimate(a, b) {
  let c = 0;
  if (a.nat === b.nat) c += 0.40;
  else if (LANG_FAM[a.nat] && LANG_FAM[a.nat] === LANG_FAM[b.nat]) c += 0.15;
  else c -= 0.12;
  if (a.tr.includes('pavioCurto') && b.tr.includes('pavioCurto')) c -= 0.5;
  ['liderNato', 'workhorse', 'veterano', 'clutchMinister'].forEach(t => { if (a.tr.includes(t) || b.tr.includes(t)) c += 0.12; });
  if ((a.tr.includes('mudo') || b.tr.includes('mudo')) && a.nat !== b.nat) c -= 0.35;
  if (a.ego > 70 && b.ego > 70) c -= 0.40;
  return clamp(c, -0.85, 0.85);
}

const pairKey = (a, b) => a.n + '|' + b.n;
function pairState(team, a, b, create) {
  if (!team.chemState) team.chemState = {};
  let st = team.chemState[pairKey(a, b)] || team.chemState[pairKey(b, a)];
  if (!st && create) { st = { td: 0, mood: 0 }; team.chemState[pairKey(a, b)] = st; }
  return st;
}
function pairValue(a, b, st) {
  let c = structuralChem(a, b);
  if (st) { c += tenureBonus(st.td); c += st.mood; }
  return Math.round(clamp(c, 5, 99)); // sempre inteiro de 2 algarismos (mood interno segue float)
}
function computeChemistry(team) {
  const r = team.roster.filter(p => !p.benched);
  const m = {}; let tot = 0, cnt = 0;
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const a = r[i], b = r[j];
    const st = pairState(team, a, b, true); // duplas novas nascem frias (td=0)
    const c = pairValue(a, b, st);
    m[pairKey(a, b)] = c; tot += c; cnt++;
  }
  team.chemPairs = m;
  team.chemistry = cnt ? Math.round(tot / cnt) : 50;
  return team.chemistry;
}

/* semeia o tempo-de-casa real no início do jogo a partir de LINEUPS (pesquisa) */
function initChemistry(team, eraKey, startYear) {
  team.chemState = {};
  const info = (LINEUPS[eraKey] || {})[team.name];
  const since = info ? info.since : startYear;          // sem dado -> nasce frio
  const recent = (info && info.recent) || {};
  const stabBias = info ? ({ high: 2, medium: 0, low: -2 }[info.stab] ?? 0) : 0;
  const r = team.roster.filter(p => !p.benched);
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const a = r[i], b = r[j];
    const ta = recent[a.n] != null ? recent[a.n] : (startYear - since);
    const tb = recent[b.n] != null ? recent[b.n] : (startYear - since);
    const yrs = Math.max(0, Math.min(ta, tb));          // juntos só desde o mais recente
    team.chemState[pairKey(a, b)] = { td: Math.round(yrs * 365), mood: stabBias };
  }
  computeChemistry(team);
}

/* avança o entrosamento N dias: tempo-junto cresce, humor deriva pelo clima da dupla */
function evolveChemistry(team, days) {
  const r = team.roster.filter(p => !p.benched);
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const a = r[i], b = r[j];
    const st = pairState(team, a, b, true);
    st.td += days;
    st.mood = clamp(st.mood + chemClimate(a, b) * (days / 7), -15, 15);
  }
  computeChemistry(team);
}

/* choque de resultado: vencer junto melhora, perder feio piora (só o quinteto que jogou) */
function chemResultShock(team, won, mapsDiff) {
  const r = startingFive(team);
  const mag = (won ? 1 : -1) * (1 + Math.min(mapsDiff, 2)) * 0.6;
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const st = pairState(team, r[i], r[j], true);
    st.mood = clamp(st.mood + mag, -15, 15);
  }
  computeChemistry(team);
}

/* ---------------- state helpers ---------------- */
const userTeam = () => G.world.find(t => t.isUser);
export { userTeam };
function teamStrength(team, opts: any = {}) {
  const five = startingFive(team);
  if (!five.length) return 30;
  let s = five.reduce((a, p) => a + effectiveOv(p), 0) / five.length;
  s += (computeChemistry(team) - 50) * 0.18;
  s += (team.morale - 60) * 0.12;
  s += (team.infra.treino * 0.4 + team.infra.analista * 0.3 + team.infra.psico * 0.25 + team.coach.tactic * 0.06); // infra pesa menos que química (swing ~2-3 pts)
  if (team.isUser && G && G.activeTournament) s += clamp((G.activeTournament.userMom || 0) * 0.4, -3, 3);
  if (opts.tacticBonus) s += opts.tacticBonus;
  return s;
}
function effectiveOv(p) { let o = p.ov + (p.form || 0) * 0.4 + (p.morale - 65) * 0.08; if (p.injuredDays > 0) o -= 20; return clamp(o, 20, 99); }
function teamMapStrength(team, map) { const f = startingFive(team); if (!f.length) return 0; return f.reduce((a, p) => a + ((p.mapAff && p.mapAff[map]) || 0), 0) / f.length; }
function teamMapPool(team) { return MAPS.map(m => ({ m, v: teamMapStrength(team, m) })).sort((a, b) => b.v - a.v); }
function teamStyleAff(team) {
  const f = startingFive(team); let agg = 0, tac = 0, util = 0, disc = 0;
  f.forEach(p => { const t = p.tr;
    if (t.includes('hardcarry') || t.includes('pavioCurto')) agg++; if (t.includes('aimGod')) agg += 0.5; if (p.roles[0] === 'Entry') agg += 0.5;
    if (t.includes('cerebro') || t.includes('igl')) tac++; if (p.roles.includes('IGL')) tac += 0.5;
    if (t.includes('maestro')) util++; if (p.roles[0] === 'Support') util += 0.5;
    if (t.includes('veterano') || t.includes('cons') || t.includes('clutchMinister')) disc++; });
  return { agg, tac, util, disc, aggPref: clamp(45 + agg * 7 - disc * 5, 25, 80) };
}
function styleFit(u, opp, tac, agg) {
  const sa = teamStyleAff(u); let f;
  if (tac === 'aggressive' || tac === 'contact') { f = 0.45 + sa.agg * 0.16; const gap = Math.abs(agg - sa.aggPref) / 100; f *= (1 - gap * 0.85); }
  else if (tac === 'tactical') { f = 0.55 + sa.tac * 0.14 + sa.util * 0.07; }
  else if (tac === 'anti') { f = 0.45 + sa.tac * 0.10 + (u.infra.analista * 0.16); }
  else if (tac === 'eco-heavy') { f = 0.65 + sa.disc * 0.09; }
  else { f = 0.85 - Math.abs(agg - 50) / 100 * 0.4; }
  const os = teamStyleAff(opp);
  if (tac === 'anti' && os.tac > os.agg) f += 0.2;
  if ((tac === 'aggressive' || tac === 'contact') && os.disc >= os.agg) f += 0.15;
  if (tac === 'tactical' && os.agg > os.tac) f += 0.15;
  return clamp(f, 0.3, 1.55);
}
function startingFive(team) { const act = team.roster.filter(p => !p.benched && p.injuredDays <= 0); return act.slice(0, 5); }

/* ---------------- NEWS ---------------- */
let NEWS_ID = 1;
function pushNews(type, who, txt, detail?) {
  G.news.unshift({ id: NEWS_ID++, type, who, txt, detail: detail || '', date: fmtDate(G.date), day: G.date.getTime() });
  if (G.news.length > 160) G.news.pop();
}
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDate = d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export { MONTHS, fmtDate, DAYS };

/* ---------- TIME / DAY ADVANCE ---------- */
function scheduleNext() { G.nextStop = findNextStop(); }
function findNextStop() {
  const upcoming = G.calendar.filter(t => t.date >= stripTime(G.date) && !G.nextTournamentDone.has(t.name + t.date.getFullYear()));
  upcoming.sort((a, b) => a.date - b.date);
  return upcoming[0] || null;
}
const stripTime = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export { findNextStop, stripTime };

function advanceDay(toStop) {
  if (G.pendingEvent) { _notify(); return; }
  let guard = 0;
  do {
    stepOneDay();
    if (G.pendingEvent) { render(); return; }
    if (G.matchToday) { render(); return; }
    guard++;
  } while (toStop && !atStop() && guard < 400);
  render();
}
function atStop() {
  const ns = findNextStop();
  if (!ns) return false;
  return sameDay(G.date, ns.date);
}
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

function stepOneDay() {
  G.date = new Date(G.date.getTime() + 86400000);
  if (G.date.getMonth() === 0 && G.date.getDate() === 1) {
    G.year = G.date.getFullYear();
    G.calendar = G.calendar.concat(buildCalendar(G.year));
    G.season++;
    pushNews('serio', 'Imprensa', `Vira o ano! Temporada ${G.year} começa. Janela de transferências de inverno aberta.`);
    ageAndDevelop();
  }
  if (G.date.getDate() === 1) { monthlyFinance(); developPlayers(); }
  resolveNegotiations();
  replenishAITeams();
  userTeam().roster.forEach(p => { if (p.injuredDays > 0) { p.injuredDays--; if (p.injuredDays === 0) pushNews('bom', 'Médico', `${p.n} se recuperou e está liberado para jogar.`); } });
  driftForm();
  G.world.forEach(t => evolveChemistry(t, 1)); // entrosamento evolui dia a dia
  frustrationTick();
  maybeRandomEvent();
  const t = G.calendar.find(t => sameDay(G.date, t.date) && !G.nextTournamentDone.has(t.name + t.date.getFullYear()));
  if (t) {
    if (qualifies(userTeam(), t)) {
      G.matchToday = { tournament: t };
    } else {
      simulateTournamentOthers(t);
      G.nextTournamentDone.add(t.name + t.date.getFullYear());
      pushNews('serio', 'Imprensa', `${t.name} começou sem ${userTeam().name} — fora por ranking (top ${t.minRank}). Foco no próximo ciclo.`);
    }
  }
  scheduleNext();
}

function isWindowOpen() { const m = G.date.getMonth(); return m === 0 || m === 5 || m === 6; }
export { isWindowOpen };
function ageAndDevelop() {
  G.world.forEach(team => team.roster.forEach(p => { p.age++; p.value = valueOf(p);
    if (p.contract > 0) p.contract--;
    if (p.salarySchedule && p.salarySchedule.length) { const idx = p.salarySchedule.length - Math.max(1, p.contract + 1); if (p.salarySchedule[idx] != null) p.salary = p.salarySchedule[idx]; }
  }));
  const u = userTeam();
  u.roster.filter(p => p.contract <= 1).forEach(p => pushNews(p.contract <= 0 ? 'ruim' : 'serio', 'Contratos', `${p.n} ${p.contract <= 0 ? 'está com contrato EXPIRADO — renove já ou ele pode sair de graça.' : 'entra no último ano de contrato.'}`, `Vá à ficha do jogador › Renovar contrato para oferecer uma progressão salarial. Jogadores com contrato vencido têm valor de venda menor e podem assinar com rivais.`));
  u.roster.forEach(p => { if (p.contract <= 0) { p.frustration = clamp(p.frustration + 25); } });
}
function developPlayers() {
  const u = userTeam(); const risers = [], fallers = [];
  G.world.forEach(team => {
    const tf = team.isUser ? (1 + team.infra.treino * 0.18) : 1;
    team.roster.forEach(p => {
      const before = p.ov; let changed = false;
      if (p.age < p.peakAge && p.sk < p.potential) {
        const gap = p.potential - p.sk;
        const step = gap * 0.035 * p.growthRate * tf;
        if (step > 0.02) { p.sk = Math.min(p.potential, p.sk + step); changed = true; }
      } else if (p.age >= p.declineAge) {
        const step = (p.declineRate / 12) * (1 + (p.age - p.declineAge) * 0.15);
        p.sk = Math.max(35, p.sk - step); changed = true;
      }
      if (changed) { p.attrs = deriveAttrs(p); p.ov = overall(p); p.value = valueOf(p);
        if (team.isUser) { if (p.ov > before) risers.push(p); else if (p.ov < before) fallers.push(p); } }
    });
  });
  if (u.trainMap) { const tf = 0.35 + u.infra.treino * 0.12; let gained = false;
    startingFive(u).forEach(p => { if (!p.mapAff) return; if (Math.random() < tf && (p.mapAff[u.trainMap] || 0) < 14) { p.mapAff[u.trainMap] = Math.min(14, (p.mapAff[u.trainMap] || 0) + (Math.random() < 0.65 ? 1 : 0.5)); gained = true; } });
    if (gained && Math.random() < 0.4) pushNews('serio', 'Treino', `🎯 Treino de ${u.trainMap}: o time evoluiu um pouco no mapa.`, `Foco de treino em ${u.trainMap}. A evolução é gradual e nem todo jogador responde igual — alguns têm mais facilidade que outros.`); }
  if (risers.length) pushNews('bom', 'Desenvolvimento', `📈 Em evolução: ${[...new Set(risers.map(p => p.n))].join(', ')}.`,
    `Jovens e atletas no auge subindo de nível${u.infra.treino > 0 ? ' (centro de treino acelerando o processo)' : ''}. Cada um evolui no seu ritmo até atingir o teto individual.`);
  if (fallers.length) pushNews('serio', 'Desenvolvimento', `📉 Em declínio: ${[...new Set(fallers.map(p => p.n))].join(', ')}.`,
    `O tempo cobra. Estes jogadores passaram da idade de declínio e começam a perder atributos. Considere renovar o elenco.`);
}
function driftForm() {
  userTeam().roster.forEach(p => {
    p.form = clamp((p.form || 0) + rnd(-3, 3), -25, 25);
    if (p.tr.includes('inconsistente') && Math.random() < .15) p.form = clamp(p.form + rnd(-15, 15), -25, 25);
  });
}
function frustrationTick() {
  const u = userTeam();
  u.roster.forEach(p => {
    let f = 0;
    if (p.benched) f += 1.2;
    if (p.salary < p.value * 0.015) f += 0.6;
    if (u.morale < 45) f += 0.8;
    if (p.tr.includes('ego') || p.tr.includes('estrela')) f += 0.4;
    if (p.morale > 72) f -= 0.8;
    p.frustration = clamp((p.frustration || 0) + f - 0.5, 0, 100);
    if (p.frustration > 55 && !p.demandPending && Math.random() < .1) { makeDemand(p); }
    if (p.frustration >= 90 && !p.wantsOut) {
      p.wantsOut = true;
      pushNews('ruim', 'Vestiário', `${p.n} pediu para deixar o time. A relação se desgastou demais.`);
    }
  });
}
function makeDemand(p) {
  const opts = [];
  if (p.salary < p.value * 0.025) opts.push({ k: 'salario', txt: `${p.n} quer um aumento salarial (de ${fmtMoney(p.salary)} para ${fmtMoney(Math.round(p.salary * 1.4))}/mês).` });
  if (p.benched) opts.push({ k: 'titular', txt: `${p.n} exige voltar ao time titular.` });
  if (p.ego > 65) opts.push({ k: 'protagonismo', txt: `${p.n} quer mais protagonismo: ser o astro das jogadas e da mídia.` });
  if (!opts.length) opts.push({ k: 'salario', txt: `${p.n} quer renegociar o contrato com melhores condições.` });
  const d = pick(opts); p.demandPending = d;
  pushNews('ruim', 'Vestiário', d.txt + ' (resolva em Elenco › ficha do jogador)');
}

/* ---------------- FINANCE ---------------- */
function sponsorIncome(team) {
  const rank = team.rank || 30;
  return Math.round(team.rep * 1800 + Math.max(0, (25 - rank)) * 6000 + team.infra.midia * 20000);
}
function monthlyFinance() {
  recalcRanking();
  G.world.forEach(t => { if (!t.isUser) {
    const wages = t.roster.reduce((a, p) => a + p.salary, 0);
    t.budget = Math.max(0, t.budget + sponsorIncome(t) - Math.round(wages * 0.9) - 25000);
  } });
  const u = userTeam();
  const wages = u.roster.reduce((a, p) => a + p.salary, 0) + 10000 * (1 + u.infra.midia);
  const staffCost = (u.infra.psico + u.infra.nutri + u.infra.analista + u.infra.fisio) * 9000 + 15000;
  const sponsor = sponsorIncome(u) + rnd(-6000, 10000);
  const net = sponsor - wages - staffCost;
  u.budget += net;
  pushNews(net >= 0 ? 'bom' : 'ruim', 'Financeiro', `Fechamento do mês: ${net >= 0 ? '+' : ''}${fmtMoney(net)}. Caixa: ${fmtMoney(u.budget)}.`,
    `Receita de patrocínios: ${fmtMoney(sponsor)}\nFolha salarial: ${fmtMoney(wages)}\nStaff/operação: ${fmtMoney(staffCost)}\nResultado do mês: ${net >= 0 ? '+' : ''}${fmtMoney(net)}\nCaixa após fechamento: ${fmtMoney(u.budget)}\n\nDica: patrocínio cresce com reputação, ranking e setor de mídia. Premiações de campeonato são o maior salto de caixa.`);
  if (u.budget < -150000) pushNews('ruim', 'Diretoria', `⚠️ Caixa no vermelho!`, `A diretoria está pressionando por cortes ou venda de jogadores. Vender um atleta valorizado ou cortar salários resolve o rombo.`);
}

/* ---------------- RANKING ---------------- */
function recalcRanking() {
  G.world.sort((a, b) => b.points - a.points);
  G.world.forEach((t, i) => t.rank = i + 1);
}
function qualifies(team, t) { recalcRanking(); return team.rank <= t.minRank; }
export { recalcRanking, qualifies, teamStrength, computeChemistry, startingFive, teamMapPool, teamMapStrength, teamStyleAff, effectiveOv };

/* ---------------- RANDOM EVENTS ---------------- */
function maybeRandomEvent() {
  if (G.matchToday || G.pendingEvent) return;
  if (G.lastEventDay && (G.date - G.lastEventDay) < 86400000 * 26) return;
  if (Math.random() > 0.05) return;
  G.lastEventDay = G.date;
  const u = userTeam(); const roster = u.roster;
  const pool = [
    () => { const p = pick(roster); if (p.tr.includes('festeiro') || Math.random() < .4) {
      G.pendingEvent = { title: '🌃 Foi pra night!', text: `${p.n} foi flagrado de madrugada numa balada poucos dias antes do campeonato. A torcida tá em polvorosa.`,
        choices: [
          { t: 'Multar e botar pra treinar dobrado', fn: () => { p.form = clamp(p.form - 8); p.morale = clamp(p.morale - 6); u.morale = clamp(u.morale + 4); pushNews('evento', 'Vestiário', `${p.n} foi multado. Disciplina restaurada, mas o clima esquentou.`); } },
          { t: 'Passar pano (somos família)', fn: () => { p.morale = clamp(p.morale + 8); p.frustration = clamp(p.frustration - 10); u.morale = clamp(u.morale - 3); if (Math.random() < .3) { p.form = clamp(p.form - 12); } pushNews('evento', 'Bastidores', `Você passou pano. ${p.n} agradeceu... resta saber se rende em quadra.`); } }
        ] };
    } },
    () => { const p = pick(roster); G.pendingEvent = { title: '🤒 Jogador doente', text: `${p.n} acordou com febre e mal-estar. O médico recomenda descanso.`,
      choices: [
        { t: 'Descansar (poupar)', fn: () => { p.injuredDays = rnd(3, 7); pushNews('evento', 'Médico', `${p.n} vai ficar ${p.injuredDays} dias de molho.`); } },
        { t: 'Forçar a presença', fn: () => { p.form = clamp(p.form - 10); p.morale = clamp(p.morale - 5); if (Math.random() < .4) p.injuredDays = rnd(5, 10); pushNews('evento', 'Médico', `${p.n} jogou doente. Risco de piorar.`); } }
      ] }; },
    () => { const p = roster.find(x => x.tr.includes('vidro')) || pick(roster); G.pendingEvent = { title: '🩼 Lesão', text: `${p.n} sentiu dores ${pick(['no pulso', 'nas costas', 'no ombro'])} durante o treino.`,
      choices: [
        { t: 'Tratar com o fisio', fn: () => { const d = u.infra.fisio > 0 ? rnd(4, 8) : rnd(8, 16); p.injuredDays = d; pushNews('evento', 'Fisio', `${p.n} fora por ~${d} dias. ${u.infra.fisio > 0 ? 'Fisio acelerou a recuperação.' : 'Sem fisio no clube, recuperação mais lenta.'}`); } },
        { t: 'Ignorar e seguir', fn: () => { p.injuredDays = rnd(12, 24); p.form = clamp(p.form - 15); pushNews('ruim', 'Médico', `Decisão arriscada: ${p.n} agravou a lesão (${p.injuredDays} dias).`); } }
      ] }; },
    () => { const amount = Math.round((rnd(500, 1100) + (u.rep || 60) * 6) * 1000 / 10000) * 10000; u.budget += amount;
      pushNews('bom', 'Diretoria', `💰 Novo patrocinador máster: +${fmtMoney(amount)} no caixa!`,
      `A diretoria fechou um contrato de patrocínio máster (cota principal de camisa/naming).\nEntrada imediata: ${fmtMoney(amount)}.\nCaixa após o aporte: ${fmtMoney(u.budget)}.\n\nOrganizações de maior reputação atraem cotas mais altas — continuar vencendo valoriza a marca e abre patrocínios maiores no futuro.`);
      G.lastEventDay = G.date; },
    () => { const drop = Math.round(rnd(100, 350) * 1000); u.budget -= drop; G.pendingEvent = { title: '📉 Crise econômica', text: `O mercado de esports esfriou e um patrocinador rompeu o contrato. Perda de ${fmtMoney(drop)}.`, choices: [{ t: 'Entendido', fn: () => {} }] }; },
    () => { G.pendingEvent = { title: '🏢 Mudança de dono', text: `A organização foi comprada por um novo investidor. Ele promete aporte — mas quer resultados rápidos.`, choices: [
      { t: 'Aceitar o aporte e a pressão', fn: () => { u.budget += 600000; u.morale = clamp(u.morale - 4); pushNews('evento', 'Diretoria', `Aporte de ${fmtMoney(600000)} recebido. A régua subiu.`); } },
      { t: 'Pedir paciência ao novo dono', fn: () => { u.budget += 200000; pushNews('evento', 'Diretoria', `Aporte modesto, mas com expectativas alinhadas.`); } }
    ] }; },
    () => { const p = pick(roster); G.pendingEvent = { title: '💥 Atrito no vestiário', text: `${p.n} e ${pick(roster.filter(x => x !== p) || roster).n} bateram boca no treino sobre chamadas de estratégia.`, choices: [
      { t: 'Levar pro psicólogo', fn: () => { u.morale = clamp(u.morale + (u.infra.psico > 0 ? 8 : 2)); pushNews('evento', 'Bastidores', u.infra.psico > 0 ? 'O psicólogo mediou e o clima melhorou.' : 'Sem psicólogo, a conversa foi improvisada.'); } },
      { t: 'Deixar resolverem sozinhos', fn: () => { if (Math.random() < .5) { u.morale = clamp(u.morale - 7); computeChemistry(u); } else { u.morale = clamp(u.morale + 3); } pushNews('evento', 'Bastidores', 'Eles que se entendam...'); } }
    ] }; },
    () => { eggEvent(); }
  ];
  pick(pool)();
}
function eggEvent() {
  const eggs = [
    { title: '🐭 "Just go fast"', text: 'Um analista anônimo deixou um bilhete na mesa: "às vezes a melhor tática é só ir rápido e confiar no aim". Filosofia ou preguiça?' },
    { title: '🔫 One tap, one kill', text: 'Um veterano da casa contou pros novatos a lenda do clutch impossível de 1v5 que decidiu um Major. Os jovens ficaram inspirados.', fn: () => { userTeam().morale = clamp(userTeam().morale + 5); } },
    { title: '🥤 "Aspas no chat"', text: 'A torcida começou um meme com sua organização que viralizou. Engajamento nas redes explodiu.', fn: () => { userTeam().budget += 80000; } },
    { title: '🧱 Wallbang da sorte', text: 'No treino, um jogador acertou um wallbang absurdo de olhos quase fechados. Viraram piada interna pro resto do ano.' },
    { title: '🐐 GOAT talk', text: 'Um podcast colocou seu astro na conversa de GOAT. O ego subiu junto com a moral.', fn: () => { const s = userTeam().roster.sort((a, b) => b.ov - a.ov)[0]; if (s) { s.ego = clamp(s.ego + 6); s.morale = clamp(s.morale + 6); } } }
  ];
  const e = pick(eggs);
  if (!G.seenEasterEggs.includes(e.title)) { G.seenEasterEggs.push(e.title); }
  G.pendingEvent = { title: e.title + ' (easter egg)', text: e.text, choices: [{ t: 'Hahaha bom demais', fn: () => { e.fn && e.fn(); } }] };
}
export function resolveEvent(i) {
  const ev = G.pendingEvent; if (!ev) return;
  ev.choices[i].fn();
  G.pendingEvent = null; saveLocal(); render();
}

/* ---------------- TOURNAMENTS — others sim ---------------- */
function simulateTournamentOthers(t) {
  const field = G.world.filter(x => x.rank <= t.minRank && !x.isUser).slice(0, Math.min(t.minRank, 16));
  field.map(team => ({ team, s: teamStrength(team) + rnd(-12, 12) })).sort((a, b) => b.s - a.s).forEach((o, i) => {
    const gain = Math.round((t.tier === 1 ? 90 : 55) * (1 - i / (field.length + 1)));
    o.team.points += gain;
  });
  recalcRanking();
}

/* ---------------- TOURNAMENT BRACKET ENGINE ---------------- */
function tFormat(t) { return { field: 8, groupBo: 1, semiBo: 3, finalBo: t.major ? 5 : 3 }; }
function stageLabelT(at) { return at.stage === 'groups' ? 'Fase de Grupos (MD1)' : at.stage === 'playoffs' ? (at.poRound === 'final' ? 'Grande Final' : 'Semifinais (MD' + at.fmt.semiBo + ')') : 'Encerrado'; }
function startTournament(t) {
  recalcRanking();
  const fmt = tFormat(t);
  let pool = G.world.filter(x => !x.isUser && x.rank <= Math.max(t.minRank, 8)).sort((a, b) => a.rank - b.rank);
  if (pool.length < fmt.field - 1) pool = G.world.filter(x => !x.isUser).sort((a, b) => a.rank - b.rank);
  let others = [];
  if (pool.length <= fmt.field - 1) others = pool.slice(0, fmt.field - 1);
  else { const seen = new Set(); for (let i = 0; i < fmt.field - 1; i++) { let idx = Math.round(i * (pool.length - 1) / (fmt.field - 2)); while (seen.has(idx)) idx = (idx + 1) % pool.length; seen.add(idx); others.push(pool[idx]); } }
  const field = [userTeam(), ...others];
  const seededArr = field.slice().sort((a, b) => teamStrength(b) - teamStrength(a));
  const gA = [], gB = []; seededArr.forEach((tm, i) => (i % 2 === 0 ? gA : gB).push(tm));
  if (!gA.includes(userTeam())) { const sw = gA.find(x => !x.isUser); gA[gA.indexOf(sw)] = userTeam(); gB[gB.indexOf(userTeam())] = sw; }
  const groupResults = {}; field.forEach(tm => groupResults[tm.id] = { w: 0, l: 0, rd: 0 });
  G.activeTournament = {
    tName: t.name, tId: t.name + t.date.getFullYear(), year: t.date.getFullYear(), tier: t.tier, major: !!t.major,
    prize: t.prize, city: t.city, country: t.country, t,
    fmt, stage: 'groups', gA: gA.map(x => x.id), gB: gB.map(x => x.id), groupResults,
    userGroupQueue: gA.filter(x => !x.isUser).map(x => x.id),
    userMom: 0, placement: null, placementLabel: null, log: [], po: null, poRound: null,
    userSemiOpp: null, userFinalOpp: null, _currentTask: null, userKDA: {}
  };
}
function findTeamById(id) { return G.world.find(t => t.id == id); }
function nextUserTask() {
  const at = G.activeTournament; if (!at) return null;
  if (at.stage === 'groups' && at.userGroupQueue.length) return { kind: 'group', oppId: at.userGroupQueue[0], bo: at.fmt.groupBo, label: 'Fase de Grupos' };
  if (at.stage === 'playoffs') {
    if (at.poRound === 'semi' && at.userSemiOpp != null) return { kind: 'po', oppId: at.userSemiOpp, bo: at.fmt.semiBo, label: 'Semifinal' };
    if (at.poRound === 'final' && at.userFinalOpp != null) return { kind: 'po', oppId: at.userFinalOpp, bo: at.fmt.finalBo, label: 'Grande Final' };
  }
  return null;
}
export function playNextTournamentMatch() {
  const at = G.activeTournament; const task = nextUserTask(); if (!task) { _notify(); return; }
  at._currentTask = task;
  openMatchSetup(findTeamById(task.oppId), at.t, { stage: task.label, bo: task.bo });
}
function simMapAI(a, b) {
  const sa = teamStrength(a), sb = teamStrength(b); let ua = 0, ub = 0, guard = 0;
  while (!((ua >= 13 || ub >= 13) && Math.abs(ua - ub) >= 1) && guard++ < 60) {
    const diff = sa - sb + (Math.random() + Math.random() + Math.random() - 1.5) * 5;
    const p = clamp(1 / (1 + Math.pow(10, -diff / 22)), 0.15, 0.85);
    if (Math.random() < p) ua++; else ub++;
  }
  return { aWon: ua > ub, rd: ua - ub };
}
function simSeriesAI(a, b, bo) { const need = Math.floor(bo / 2) + 1; let aw = 0, bw = 0, rd = 0, g = 0; while (aw < need && bw < need && g++ < 9) { const r = simMapAI(a, b); if (r.aWon) aw++; else bw++; rd += r.rd; } return { aWon: aw > bw, rd }; }
function bumpGroup(aId, bId, aWon, rd) { const r = G.activeTournament.groupResults; if (aWon) { r[aId].w++; r[bId].l++; } else { r[aId].l++; r[bId].w++; } r[aId].rd += rd; r[bId].rd -= rd; }
function groupStanding(ids) { return ids.map(id => ({ id, ...G.activeTournament.groupResults[id] })).sort((x, y) => y.w - x.w || y.rd - x.rd || (hash(x.id + '') % 7) - (hash(y.id + '') % 7)); }
function simGroupAIMatches(ids) { for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = findTeamById(ids[i]), b = findTeamById(ids[j]); if (a.isUser || b.isUser) continue; const r = simMapAI(a, b); bumpGroup(a.id, b.id, r.aWon, r.rd); } }
function applySeriesEffects(won) { const u = userTeam(); u.morale = clamp(u.morale + (won ? 4 : -3)); u.roster.forEach(p => p.form = clamp(p.form + (won ? rnd(0, 3) : rnd(-3, 1)), -25, 25)); }
function onSeriesComplete(won, usMaps, themMaps) {
  const at = G.activeTournament; const task = at._currentTask; const opp = findTeamById(task.oppId);
  applySeriesEffects(won);
  at.userMom = clamp(at.userMom + (won ? 2 : -2), -6, 6);
  if (at.stage === 'groups') {
    bumpGroup(userTeam().id, opp.id, won, usMaps - themMaps);
    at.userGroupQueue.shift();
    at.log.push(`Grupos: ${won ? 'V' : 'D'} vs ${opp.name} (${usMaps}-${themMaps})`);
    if (at.userGroupQueue.length === 0) finishGroupStage();
  } else if (at.poRound === 'semi') {
    at.po.semis[at.userSemiIdx].winner = won ? userTeam().id : opp.id;
    at.log.push(`Semi: ${won ? 'V' : 'D'} vs ${opp.name} (${usMaps}-${themMaps})`);
    if (won) {
      const os = at.po.semis[at.otherSemiIdx]; const w = simSeriesAI(findTeamById(os.a), findTeamById(os.b), at.fmt.semiBo);
      os.winner = w.aWon ? os.a : os.b;
      at.po.final = { a: userTeam().id, b: os.winner, winner: null };
      at.userFinalOpp = os.winner; at.poRound = 'final';
    } else finishTournament(4, '3º–4º lugar (semifinal)');
  } else if (at.poRound === 'final') {
    at.po.final.winner = won ? userTeam().id : opp.id;
    at.log.push(`Final: ${won ? 'V' : 'D'} (${usMaps}-${themMaps})`);
    finishTournament(won ? 1 : 2, won ? 'CAMPEÃO 🏆' : 'Vice-campeão');
  }
}
function finishGroupStage() {
  const at = G.activeTournament;
  simGroupAIMatches(at.gA); simGroupAIMatches(at.gB);
  const sa = groupStanding(at.gA), sb = groupStanding(at.gB);
  at.standA = sa.map(x => x.id); at.standB = sb.map(x => x.id);
  const uid = userTeam().id; const uPos = sa.findIndex(x => x.id === uid);
  if (uPos > 1) { finishTournament(5, `Fase de grupos (${uPos + 1}º do Grupo A)`); return; }
  const A1 = sa[0].id, A2 = sa[1].id, B1 = sb[0].id, B2 = sb[1].id;
  at.po = { semis: [{ a: A1, b: B2, winner: null }, { a: A2, b: B1, winner: null }], final: { a: null, b: null, winner: null } };
  at.stage = 'playoffs'; at.poRound = 'semi';
  at.userSemiIdx = at.po.semis.findIndex(s => s.a === uid || s.b === uid);
  const sm = at.po.semis[at.userSemiIdx]; at.userSemiOpp = sm.a === uid ? sm.b : sm.a;
  at.otherSemiIdx = at.userSemiIdx === 0 ? 1 : 0;
}
function finishTournament(placement, label) {
  const at = G.activeTournament; const t = at.t; const u = userTeam();
  at.placement = placement; at.placementLabel = label; at.stage = 'done';
  const base = at.tier === 1 ? 1 : 0.6;
  const pts = Math.round(({ 1: 240, 2: 160, 4: 100, 5: 55 }[placement] || 40) * base * (at.major ? 1.3 : 1));
  u.points += pts;
  const prize = Math.round(at.prize * ({ 1: 0.35, 2: 0.18, 4: 0.09, 5: 0.035 }[placement] || 0.02));
  const cut = u.roster.reduce((a, p) => a + (p.prizeShare || 0), 0);
  const net = Math.round(prize * (1 - Math.min(cut, 60) / 100)); u.budget += net;
  u.morale = clamp(u.morale + (placement === 1 ? 14 : placement === 2 ? 6 : placement <= 4 ? 2 : -4));
  const kda = at.userKDA || {}; const standouts = [];
  u.roster.forEach(p => { const e = kda[p.id]; if (!e || e.maps === 0) return;
    const kd = e.k / Math.max(1, e.d); const rating = clamp(0.72 + (kd - 1) * 0.55 + (placement <= 2 ? 0.06 : placement >= 5 ? -0.04 : 0), 0.45, 1.75);
    p.recentRatings = (p.recentRatings || []).concat(rating).slice(-3);
    const avg = p.recentRatings.reduce((a, b) => a + b, 0) / p.recentRatings.length;
    p.recentForm = clamp((avg - 1.0) * 2, -1, 1);
    p.ego = clamp(Math.round(p.ego + (rating - 1.0) * 9));
    p.value = valueOf(p);
    if (rating >= 1.25) standouts.push(p.n + ' (' + rating.toFixed(2) + ')'); });
  if (standouts.length) pushNews('serio', 'Cena', `📈 Destaques do ${at.tName}: ${standouts.join(', ')}. Valor de mercado e ego em alta — fique de olho em pedidos de renovação.`);
  u.history.push({ t: at.tName, year: at.year, result: placement === 1 ? '🏆' : placement === 2 ? 'Final' : placement <= 4 ? 'Top4' : 'Grupos', placement: label });
  const field = at.gA.concat(at.gB).map(id => findTeamById(id)).filter(x => !x.isUser);
  field.map(tm => ({ tm, s: teamStrength(tm) + rnd(-10, 10) })).sort((a, b) => b.s - a.s).forEach((o, i) => o.tm.points += Math.round((120 - i * 12) * base));
  recalcRanking();
  G.nextTournamentDone.add(at.tId);
  pushNews(placement <= 2 ? 'bom' : placement <= 4 ? 'serio' : 'ruim', 'Resultado', `${at.tName}: ${label}! +${pts} pts · prêmio ${fmtMoney(net)}.`,
    `Campanha em ${at.city}:\n${at.log.join('\n')}\n\nColocação: ${label}\nValve Ranking: +${pts} pts\nPrêmio líquido: ${fmtMoney(net)}`);
  if (placement === 1) pushNews('torcida', 'Torcida', pick(['CAMPEÃO PORRA!!! 🏆', 'É TÍTULO!!', 'chorando aqui, que time']));
  else if (placement >= 5) pushNews('torcida', 'Torcida', pick(['caímos no grupo de novo...', 'faltou atitude', 'ano que vem volta mais forte']));
  u.roster.forEach(p => p.form = clamp(p.form - travelCost(t), -25, 25));
  G.date = new Date(Math.max(G.date.getTime(), t.end.getTime()));
  scheduleNext();
}
export function getTournamentHubData() {
  const at = G.activeTournament; if (!at) return null;
  const task = at.stage === 'done' ? null : nextUserTask();
  return {
    at, task, stageLabel: stageLabelT(at),
    opp: task ? findTeamById(task.oppId) : null,
    groupA: groupStanding(at.gA).map(s => ({ ...s, team: findTeamById(s.id) })),
    groupB: groupStanding(at.gB).map(s => ({ ...s, team: findTeamById(s.id) })),
    po: at.po ? {
      semis: at.po.semis.map(s => ({ a: findTeamById(s.a), b: findTeamById(s.b), winner: s.winner != null ? findTeamById(s.winner) : null })),
      final: { a: at.po.final.a != null ? findTeamById(at.po.final.a) : null, b: at.po.final.b != null ? findTeamById(at.po.final.b) : null, winner: at.po.final.winner != null ? findTeamById(at.po.final.winner) : null }
    } : null
  };
}
export function enterTournament() {
  if (G.matchToday) { if (!G.activeTournament) startTournament(G.matchToday.tournament); saveLocal(); _notify(); }
}
export function exitTournament() { M = null; G.matchToday = null; G.activeTournament = null; saveLocal(); _notify(); }
export function seriesDone() { const s = M.series; const won = s.usMaps > s.themMaps; chemResultShock(userTeam(), won, Math.abs(s.usMaps - s.themMaps)); onSeriesComplete(won, s.usMaps, s.themMaps); M = null; saveLocal(); _notify(); }

/* ---------------- MATCH MODE ---------------- */
function openMatchSetup(opp, t, ctx) {
  // pre-fill from the team's tactical philosophy (Táticas screen), still editable in setup
  const tac = userTeam().tactics || {};
  M = { opp, t, ctx, phase: 'setup',
    score: { us: 0, them: 0 }, round: 0, side: Math.random() < .5 ? 'CT' : 'T',
    momentum: 0, history: [], speed: 600,
    tactic: tac.style || 'default', aggression: tac.aggression != null ? tac.aggression : 50,
    vetoByIGL: tac.vetoByIGL != null ? tac.vetoByIGL : true, map: null, timeoutsLeft: 4, finished: false,
    series: { bo: (ctx && ctx.bo) || 1, usMaps: 0, themMaps: 0, maps: [], label: (ctx && ctx.stage) || '' } };
  _notify();
}
function chooseMapByIGL() {
  const u = userTeam(); const played = (M && M.series && M.series.maps.map(m => m.map)) || [];
  const pool = teamMapPool(u).filter(x => !played.includes(x.m));
  const top = (pool.length ? pool : teamMapPool(u)).slice(0, 3);
  return (top[rnd(0, top.length - 1)] || { m: pick(MAPS) }).m;
}
function fitPct(u, opp, tac, agg) {
  const sf = styleFit(u, opp, tac, agg); let pct = 42 + sf * 24;
  const unc = (1 - scoutAcc()) * 18; const r = seeded(hash(opp.name + tac + 'fit')); const off = (r() * 2 - 1) * unc;
  return clamp(Math.round(pct + off), 20, 90);
}
export function scoutData(opp) {
  const u = userTeam(); const five = startingFive(opp);
  const star = five.slice().sort((a, b) => b.ov - a.ov)[0];
  const awp = five.find(p => p.roles.includes('AWP'));
  const igl = five.find(p => p.roles.includes('IGL'));
  const depth = (u.infra.analista + (u.coach.scouting > 70 ? 1 : 0)) >= 1;
  const os = teamStyleAff(opp);
  const playStyle = os.agg > os.tac + 1 ? 'agressivo/aim-heavy' : os.tac > os.agg + 1 ? 'tático/disciplinado' : 'equilibrado';
  const tacs = [['tactical', 'Tática'], ['aggressive', 'Agressiva'], ['anti', 'Anti-strat'], ['eco-heavy', 'Econômica'], ['default', 'Padrão']];
  const fits = tacs.map(([k, l]) => ({ k, l, pct: fitPct(u, opp, k, M ? M.aggression : 50) }));
  const pool = teamMapPool(opp);
  return {
    depth, playStyle,
    strength: band(teamStrength(opp), 14),
    star: { n: star.n, ov: band(star.ov, 12), hard: star.tr.includes('hardcarry') },
    awp: awp ? { n: awp.n, ov: band(awp.ov, 12) } : null,
    igl: igl ? { n: igl.n } : null,
    chem: depth ? band(computeChemistry(opp), 18) : null,
    morale: depth ? band(opp.morale, 18) : null,
    fits,
    mapBest: pool.slice(0, 2).map(x => x.m), mapWorst: pool.slice(-2).map(x => x.m)
  };
}
function initMatchPlayers(team) { return startingFive(team).map(p => ({ p, k: 0, d: 0, a: 0, tech: rnd(-6, 6), mental: rnd(-6, 6) })); }
export function beginMatch() {
  M.phase = 'live';
  M.round = 0; M.score = { us: 0, them: 0 }; M.history = []; M.momentum = 0;
  M.finished = false; M.usEco = 800; M.themEco = 800; M.talksLeft = 2; M.halfTalk = false; M.lastTalk = '';
  M.tacticFit = +(0.4 + Math.random() * 1.2).toFixed(2);
  M.usP = initMatchPlayers(userTeam());
  M.themP = initMatchPlayers(M.opp);
  _notify();
  M.timer = null;
  playLoop();
}
function playLoop() {
  if (M.paused || M.finished) return;
  M.timer = setTimeout(() => {
    if (!M || M.paused || M.finished) return;
    playRound();
    _notify();
    if (!M.finished) playLoop();
  }, M.speed);
}
function teamPerf(arr) { return arr.length ? arr.reduce((s, x) => s + x.tech + x.mental, 0) / arr.length : 0; }
function roundWinProb() {
  const u = userTeam(); const opp = M.opp;
  let us = teamStrength(u); let them = teamStrength(opp);
  const tac = M.tactic; const aggN = M.aggression;
  const sf = styleFit(u, opp, tac, aggN);
  const base = tac === 'default' ? 1.2 : tac === 'eco-heavy' ? (M.usEco < 2000 ? 3 : -1) : 3.2;
  const tacBonus = (base * sf - 1.2) * (M.tacticFit || 1);
  us += clamp(tacBonus, -4, 6);
  if (M.map) { us += teamMapStrength(u, M.map) * 0.22; them += teamMapStrength(opp, M.map) * 0.22; }
  us += clamp(M.momentum * 0.07, -6, 6); them -= clamp(M.momentum * 0.045, -4, 4);
  us += (M.usEco > 3500 ? 2 : M.usEco < 1200 ? -3 : 0);
  them += (M.themEco > 3500 ? 2 : M.themEco < 1200 ? -3 : 0);
  us += teamPerf(M.usP) * 0.10; them += teamPerf(M.themP) * 0.10;
  const noise = (Math.random() + Math.random() + Math.random() - 1.5) * 5.2;
  const diff = us - them + noise;
  let p = 1 / (1 + Math.pow(10, -diff / 22));
  return clamp(p, 0.15, 0.85);
}
function wpick(items, weightFn) { let tot = 0; const ws = items.map(it => { const w = Math.max(0.05, weightFn(it)); tot += w; return w; }); let r = Math.random() * tot; for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; }
function driftPerf() {
  const m = M.momentum, rev = 0.82;
  M.usP.forEach(x => { const p = x.p; let dt = rnd(-4, 4), dm = rnd(-4, 4) + Math.round(m * 0.012);
    if (p.tr.includes('inconsistente')) dt += rnd(-5, 5);
    if (p.tr.includes('pavioCurto') && m < -25) dm -= 3;
    if (p.tr.includes('sangueFrio') || p.tr.includes('clutchMinister')) dm = Math.max(dm, -2);
    if (p.tr.includes('cons')) dt = Math.round(dt * 0.6);
    x.tech = clamp(Math.round(x.tech * rev) + dt, -30, 30); x.mental = clamp(Math.round(x.mental * rev) + dm, -30, 30); });
  M.themP.forEach(x => { const p = x.p; let dt = rnd(-4, 4), dm = rnd(-4, 4) - Math.round(m * 0.012); if (p.tr.includes('inconsistente')) dt += rnd(-5, 5); x.tech = clamp(Math.round(x.tech * rev) + dt, -30, 30); x.mental = clamp(Math.round(x.mental * rev) + dm, -30, 30); });
}
function awardRound(winnerArr, loserArr) {
  [...winnerArr, ...loserArr].forEach(x => x._rk = 0);
  const loserDeaths = rnd(3, 5);
  const winnerDeaths = rnd(0, Math.min(4, loserDeaths - 1));
  const winnerKills = loserDeaths, loserKills = winnerDeaths;
  for (let i = 0; i < winnerKills; i++) { const x = wpick(winnerArr, it => it.p.attrs.aim + it.tech * 1.2); x.k++; x._rk++; if (Math.random() < 0.3) { const mates = winnerArr.filter(y => y !== x); if (mates.length) { wpick(mates, it => it.p.attrs.util + 10).a++; } } }
  for (let i = 0; i < loserKills; i++) { const x = wpick(loserArr, it => it.p.attrs.aim + it.tech * 1.2); x.k++; x._rk++; }
  for (let i = 0; i < loserDeaths; i++) { const x = wpick(loserArr, it => 120 - it.p.attrs.mov - it.mental); x.d++; }
  for (let i = 0; i < winnerDeaths; i++) { const x = wpick(winnerArr, it => 120 - it.p.attrs.mov - it.mental); x.d++; }
  const wTop = winnerArr.slice().sort((a, b) => b._rk - a._rk)[0];
  const lTop = loserArr.slice().sort((a, b) => b._rk - a._rk)[0];
  return { winnerKills, loserKills, winnerDeaths, wTop, lTop, survivors: 5 - winnerDeaths };
}
function roundEconLabel(eco) { return eco < 1400 ? 'eco' : eco < 3000 ? 'force-buy' : 'full-buy'; }
function narrateRound(win, info, ctx) {
  const u = ctx.u, opp = ctx.opp; const hero = (win ? info.wTop : info.lTop).p; const heroK = (win ? info.wTop : info.lTop)._rk;
  const villain = (win ? info.lTop : info.wTop).p; const usName = u.name, oppName = opp.name;
  const sc = `${M.score.us}-${M.score.them}`; const usEcoL = roundEconLabel(M.usEco);
  const matchPt = (M.score.us === 12 && win) || (M.score.them === 12 && !win);
  const pistol = (M.round === 1 || M.round === 13);
  if (heroK >= 5) return `🔥 ACE de ${hero.n}! Cinco abates e o round é ${win ? usName : oppName}! "${pick(['QUE JOGADA', 'inacreditável', 'tira ele da tela!', 'é monstruoso'])}"`;
  if (heroK === 4) return pick([`${hero.n} com um QUADRO-KILL gigante leva o round para ${win ? usName : oppName}!`, `4K de ${hero.n}! Segurou tudo sozinho. ${sc}`]);
  if (win && hero.tr.includes('clutchKing') && Math.random() < 0.3) return `🥶 CLUTCH! ${hero.n} no 1v${rnd(2, 3)}, sangue-frio absurdo e ${usName} vira o round! ${sc}`;
  if (!win && villain.tr.includes('clutchKing') && Math.random() < 0.25) return `${villain.n} segura o impossível no clutch e ${oppName} rouba o round. ${sc}`;
  if (pistol) return win ? pick([`PISTOL ROUND para ${usName}! ${hero.n} abre o placar com ${heroK}.`, `${usName} domina a pistola — ${hero.n} brilhando. ${sc}`])
                      : pick([`${oppName} leva a pistola com ${villain.n} afiado.`, `Pistol round dos rivais — ${oppName} larga na frente.`]);
  if (matchPt && win) return `🎯 MATCH POINT convertido! ${hero.n} fecha e ${usName} fatura o mapa!`;
  if (win && M.usEco < 1400 && M.themEco > 4000) return `💥 ROUND ECO HEROICO! ${usName} sem dinheiro derruba o full-buy — ${hero.n} com ${heroK}! "roubo descarado!" ${sc}`;
  if (!win && M.themEco < 1400) return `${usName} perde no anti-eco... ${villain.n} pune o save. ${sc}`;
  if (win) {
    return pick([
      `${hero.n} comanda (${heroK}K) e ${usName} fecha no ${usEcoL}. ${sc}`,
      `Execução limpa de ${usName} no ${pick(['bomb A', 'bomb B', 'meio'])} — ${hero.n} pega ${heroK}. ${sc}`,
      `${hero.n} abre o site e ${usName} ${pick(['planta e segura', 'retoma com utility', 'domina o pós-plant'])}. ${sc}`,
      `Trocas a favor de ${usName}! ${hero.n} ${heroK}K, ${oppName} sem resposta. ${sc}`,
      `${pick(['Que leitura', 'Jogada ensaiada', 'Default perfeito'])} — ${usName} converte. ${hero.n} em destaque. ${sc}`,
      info.survivors >= 4 ? `${usName} ganha sem perder ninguém! Domínio total. ${sc}` : `${usName} aguenta a pressão e leva. ${sc}`
    ]);
  } else {
    return pick([
      `${villain.n} (${oppName}) aparece com ${(win ? info.wTop : info.lTop)._rk || heroK}K e ${oppName} responde. ${sc}`,
      `${oppName} lê a jogada de ${usName} e retoma o site. ${sc}`,
      `Faltou trade pra ${usName}... ${villain.n} pune. ${sc}`,
      `${oppName} no controle do ${pick(['meio', 'mapa', 'tempo'])} — ${usName} no sufoco. ${sc}`,
      `${villain.n} segura o ${pick(['after-plant', 'retake', '1v2'])} e ${oppName} cresce. ${sc}`
    ]);
  }
}
function playRound() {
  M.round++;
  const u = userTeam(); const opp = M.opp;
  driftPerf();
  const p = roundWinProb();
  const win = Math.random() < p;
  let note = '', cls = win ? 'win' : 'lose';
  if (win) {
    M.score.us++; M.momentum = clamp(M.momentum + rnd(3, 7), -100, 100);
    M.usEco = Math.min(8000, M.usEco + rnd(2500, 4000)); M.themEco = Math.max(400, M.themEco - rnd(1200, 2200));
    const info = awardRound(M.usP, M.themP);
    note = narrateRound(true, info, { u, opp });
  } else {
    M.score.them++; M.momentum = clamp(M.momentum - rnd(3, 7), -100, 100);
    M.themEco = Math.min(8000, M.themEco + rnd(2500, 4000)); M.usEco = Math.max(400, M.usEco - rnd(1200, 2200));
    const info = awardRound(M.themP, M.usP);
    note = narrateRound(false, info, { u, opp });
  }
  M.history.unshift({ r: M.round, cls, note, score: `${M.score.us}-${M.score.them}` });
  const total = M.score.us + M.score.them;
  if ((M.score.us >= 13 || M.score.them >= 13) && Math.abs(M.score.us - M.score.them) >= 1) { endMatch(M.score.us > M.score.them); return; }
  if (total === 12) { M.side = M.side === 'CT' ? 'T' : 'CT'; M.usEco = 800; M.themEco = 800;
    M.history.unshift({ r: '½', cls: '', note: `Troca de lado — agora você joga ${M.side}. Pausado para ajustes.`, score: `${M.score.us}-${M.score.them}` });
    M.paused = true; M.halfTalk = true; M.talksLeft = 2; M.lastTalk = ''; clearTimeout(M.timer); }
}
function endMatch(won) {
  M.finished = true; clearTimeout(M.timer);
  const s = M.series || (M.series = { bo: 1, usMaps: 0, themMaps: 0, maps: [], label: '' });
  s.maps.push({ map: M.map, us: M.score.us, them: M.score.them, won });
  if (won) s.usMaps++; else s.themMaps++;
  userTeam().roster.forEach(p => p.form = clamp(p.form + (won ? rnd(0, 3) : rnd(-3, 1)), -25, 25));
  if (G.activeTournament) { const t = G.activeTournament.userKDA || (G.activeTournament.userKDA = {});
    M.usP.forEach(x => { const e = t[x.p.id] || (t[x.p.id] = { k: 0, d: 0, maps: 0 }); e.k += x.k; e.d += x.d; e.maps++; }); }
  _notify();
}
export function startNextMap() {
  const played = M.series.maps.map(m => m.map);
  const avail = MAPS.filter(m => !played.includes(m));
  M.map = pick(avail.length ? avail : MAPS);
  M.score = { us: 0, them: 0 }; M.round = 0; M.history = []; M.momentum = 0; M.side = Math.random() < .5 ? 'CT' : 'T';
  M.timeoutsLeft = 4; M.finished = false; M.paused = false; M.usEco = 800; M.themEco = 800;
  beginMatch();
}
function perfLabel(x) { const s = x.tech + x.mental; return s >= 14 ? ['Acima', '#46d178'] : s <= -14 ? ['Abaixo', '#f3564e'] : ['Dentro', '#c9d1d9']; }
export { perfLabel };
export function talkToPlayer(pid, dim) {
  if (M.talksLeft <= 0) { toast('Sem mais conversas neste intervalo. Peça outro timeout.'); return; }
  const x = M.usP.find(y => y.p.id == pid); if (!x) return;
  M.talksLeft--;
  const u = userTeam(); const psi = u.infra.psico; const p = x.p;
  let amt = rnd(6, 12) + (dim === 'mental' ? psi * 3 : Math.round(u.coach.tactic * 0.06));
  const roll = Math.random();
  if (p.tr.includes('pavioCurto') && roll < 0.32) { amt = -rnd(4, 9); M.lastTalk = `⚠️ ${p.n} não curtiu a cobrança e fechou a cara (${amt}).`; }
  else if (roll < 0.22) { amt = rnd(-1, 2); M.lastTalk = `${p.n} ouviu, mas pouca coisa mudou (${amt >= 0 ? '+' : ''}${amt}).`; }
  else M.lastTalk = `${p.n} ${dim === 'mental' ? 'recuperou a confiança 💪' : 'ajustou a leitura 🎯'} (+${amt}).`;
  if (dim === 'mental') x.mental = clamp(x.mental + amt, -30, 30); else x.tech = clamp(x.tech + amt, -30, 30);
  _notify();
}
/* match live controls */
export function setMatchSetup(partial) { Object.assign(M, partial); _notify(); }
export function startMatchMap() { if (M.vetoByIGL) M.map = chooseMapByIGL(); beginMatch(); }
export function leaveMatchSetup() { M = null; _notify(); }
export function setSpeed(v) { M.speed = v; _notify(); }
export function togglePause() { M.paused = !M.paused; if (!M.paused) { M.halfTalk = false; playLoop(); } _notify(); }
export function callTimeout() { if (M.timeoutsLeft > 0) { M.timeoutsLeft--; M.momentum = clamp(M.momentum + rnd(-1, 9)); M.tacticFit = clamp(M.tacticFit + (Math.random() * 0.4 - 0.12), 0.3, 1.7); M.paused = true; M.talksLeft = 2; M.halfTalk = false; M.lastTalk = ''; clearTimeout(M.timer); _notify(); } }
export function pepTalk() { const landed = Math.random() > 0.2; const mo = landed ? (userTeam().infra.psico > 0 ? rnd(6, 14) : rnd(2, 8)) : 0; M.momentum = clamp(M.momentum + mo); if (landed) M.usP.forEach(x => x.mental = clamp(x.mental + rnd(1, 5), -30, 30)); _notify(); return landed; }
export function setLiveTactic(t) { M.tactic = t; _notify(); }
export function setLiveAgg(v) { M.aggression = v; _notify(); }
export function seriesNeed() { return Math.floor(M.series.bo / 2) + 1; }

function travelCost(t) {
  const home = userTeam().country;
  const far = ['us', 'ca', 'br', 'mn', 'au', 'sr'];
  let c = 2;
  if (t.country !== home) c += 2;
  if (far.includes(t.country) && !far.includes(home)) c += 3;
  if (userTeam().infra.nutri > 0) c -= 2;
  return Math.max(1, c);
}

/* ---------------- TRANSFERS ---------------- */
function findPlayerById(id) {
  for (const t of G.world) { const p = t.roster.find(x => x.id == id); if (p) return p; }
  return G.freeAgents.find(x => x.id == id);
}
function ownerTeamOf(playerId) { return G.world.find(t => t.roster.some(p => p.id == playerId)); }
export { findPlayerById, findTeamById, ownerTeamOf };

export function startTransfer(player, fromTeam) {
  const u = userTeam();
  if (u.roster.length >= 7) { toast('Elenco cheio (máx 7). Dispense ou venda alguém antes.'); return; }
  if (G.negotiations.some(n => n.playerId == player.id && !['failed', 'done'].includes(n.stage))) { toast('Já existe uma negociação em andamento por esse jogador.'); return; }
  if (fromTeam) {
    if (!isWindowOpen()) { toast('Compra entre clubes só na janela (jan / jun / jul).'); return; }
    openModal({ type: 'clubOffer', playerId: player.id, teamId: fromTeam.id });
  } else {
    openModal({ type: 'contract', playerId: player.id, fromTeamId: null, negId: null });
  }
}
export function clubAsking(team, player) {
  const sorted = [...team.roster].sort((a, b) => b.ov - a.ov);
  const importance = sorted.indexOf(player);
  const isStar = importance === 0 || player.tr.includes('estrela');
  if (isStar) return { price: player.buyout, star: true };
  let mult = importance <= 2 ? 1.9 : 1.35;
  if (player.frustration > 55) mult *= 0.7;
  if (player.wantsOut) mult *= 0.6;
  return { price: Math.round(player.value * mult / 10000) * 10000, star: false };
}
export function submitClubOffer(player, team, fee, buyoutPaid) {
  const neg = { id: Date.now() + Math.floor(Math.random() * 999), playerId: player.id, playerName: player.n, playerNat: player.nat,
    fromTeamId: team.id, fromTeamName: team.name, fee, buyoutPaid, stage: 'clubPending',
    replyDate: G.date.getTime() + 86400000 * rnd(1, 2), terms: null };
  G.negotiations.push(neg);
  pushNews('serio', 'Mercado', `Proposta enviada: ${fmtMoney(fee)} por ${player.n} (${team.name}).`,
    `${buyoutPaid ? 'Você acionou a cláusula de rescisão — o clube é obrigado a liberar.' : 'Você ofereceu ' + fmtMoney(fee) + ' ao ' + team.name + '.'} Aguarde 1–2 dias pela resposta. Acompanhe em Mercado › Negociações.`);
  closeModal(); saveLocal(); render();
}
export function submitContract(playerId, fromTeamId, negId, terms) {
  const player = findPlayerById(playerId); if (!player) return;
  let neg = negId ? G.negotiations.find(n => n.id == negId) : null;
  if (neg) { neg.terms = terms; neg.stage = 'playerPending'; neg.replyDate = G.date.getTime() + 86400000 * rnd(1, 2); }
  else { neg = { id: Date.now() + Math.floor(Math.random() * 999), playerId: player.id, playerName: player.n, playerNat: player.nat,
    fromTeamId: null, fromTeamName: 'Agente livre', fee: terms.signing, buyoutPaid: false, stage: 'playerPending',
    terms, replyDate: G.date.getTime() + 86400000 * rnd(1, 2) }; G.negotiations.push(neg); }
  pushNews('serio', 'Mercado', `Proposta de contrato enviada a ${player.n}.`, `Salário ${fmtMoney(terms.salary)}/mês · ${terms.years} anos. Aguardando a decisão do jogador (1–2 dias).`);
  closeModal(); saveLocal(); render();
}
function resolveNegotiations() {
  if (!G.negotiations) G.negotiations = [];
  G.negotiations.forEach(neg => {
    if (['failed', 'done'].includes(neg.stage)) return;
    if (G.date.getTime() < neg.replyDate) return;
    if (neg.stage === 'clubPending') clubDecision(neg);
    else if (neg.stage === 'playerPending') playerDecision(neg);
  });
  G.negotiations = G.negotiations.filter(n => !['failed', 'done'].includes(n.stage) || (G.date.getTime() - n.replyDate) < 86400000 * 3);
}
function clubDecision(neg) {
  const team = findTeamById(neg.fromTeamId); const player = findPlayerById(neg.playerId);
  if (!team || !player || !team.roster.includes(player)) { neg.stage = 'failed'; pushNews('ruim', 'Mercado', `Negócio por ${neg.playerName} caiu — jogador indisponível.`); return; }
  if (neg.buyoutPaid || neg.fee >= player.buyout) { neg.acceptedFee = neg.fee; neg.stage = 'clubAccepted';
    pushNews('bom', 'Mercado', `${team.name} liberou ${player.n}! Negocie o contrato.`, `Cláusula/valor aceito: ${fmtMoney(neg.fee)}. Agora vá em Mercado › Negociações e proponha o contrato ao jogador.`); return; }
  const ask = clubAsking(team, player);
  if (neg.fee >= ask.price) { neg.acceptedFee = neg.fee; neg.stage = 'clubAccepted';
    pushNews('bom', 'Mercado', `${team.name} aceitou ${fmtMoney(neg.fee)} por ${player.n}!`, `Agora negocie o contrato com o jogador em Mercado › Negociações.`); }
  else if (!ask.star && neg.fee >= ask.price * 0.82) { neg.counterFee = ask.price; neg.stage = 'clubCountered';
    pushNews('serio', 'Mercado', `${team.name} fez contraproposta: ${fmtMoney(ask.price)} por ${player.n}.`, `Sua oferta de ${fmtMoney(neg.fee)} foi considerada baixa. O clube pede ${fmtMoney(ask.price)}. Aceite ou desista em Negociações.`); }
  else { neg.stage = 'failed';
    pushNews('ruim', 'Mercado', `${team.name} recusou a proposta por ${player.n}.`, `${ask.star ? 'O clube considera o jogador inegociável (só pela cláusula de ' + fmtMoney(player.buyout) + ').' : 'A oferta de ' + fmtMoney(neg.fee) + ' ficou muito abaixo do pedido (' + fmtMoney(ask.price) + ').'}`); }
}
export function acceptClubCounter(negId) {
  const neg = G.negotiations.find(n => n.id == negId); if (!neg) return;
  const u = userTeam();
  if (u.budget < neg.counterFee * 0.5) { toast('Contraproposta acima do seu caixa.'); return; }
  neg.fee = neg.counterFee; neg.acceptedFee = neg.counterFee; neg.stage = 'clubAccepted';
  pushNews('bom', 'Mercado', `Você aceitou a contraproposta de ${fmtMoney(neg.counterFee)} por ${neg.playerName}.`, `Agora proponha o contrato ao jogador.`);
  saveLocal(); render();
}
function playerDecision(neg) {
  const player = findPlayerById(neg.playerId); const u = userTeam();
  if (!player) { neg.stage = 'failed'; return; }
  const expected = Math.round(player.value * 0.013);
  const theirRank = neg.fromTeamId != null ? (findTeamById(neg.fromTeamId)?.rank || 30) : 30;
  const ambition = u.rank < theirRank ? 0.95 : u.rank > theirRank + 5 ? 1.35 : 1.12;
  const sal = neg.terms.salary;
  if (sal >= expected * 1.6 || sal >= expected * ambition) { neg.stage = 'ready'; completeTransfer(neg); }
  else if (sal >= expected * 0.85) { neg.wantSalary = Math.round(expected * ambition / 1000) * 1000; neg.stage = 'playerCountered';
    pushNews('serio', 'Mercado', `${player.n} pediu mais: ${fmtMoney(neg.wantSalary)}/mês.`, `O jogador topa vir, mas quer ${fmtMoney(neg.wantSalary)}/mês${u.rank > theirRank ? ' (seu time tem ranking abaixo do atual dele, então cobra prêmio)' : ''}. Aceite ou desista em Negociações.`); }
  else { neg.stage = 'failed';
    if (neg.fromTeamId != null && neg.acceptedFee) pushNews('ruim', 'Mercado', `${player.n} recusou o contrato. Negócio cancelado.`, `O salário (${fmtMoney(sal)}) ficou abaixo do que ${player.n} aceita (~${fmtMoney(expected)}). A liberação do clube se perdeu.`);
    else pushNews('ruim', 'Mercado', `${player.n} recusou sua proposta.`, `Ofereça um salário mais próximo de ${fmtMoney(expected)}/mês (ou acima, para convencer).`); }
}
export function acceptPlayerCounter(negId) {
  const neg = G.negotiations.find(n => n.id == negId); if (!neg) return;
  neg.terms.salary = neg.wantSalary; neg.stage = 'ready'; completeTransfer(neg); saveLocal(); render();
}
function completeTransfer(neg) {
  const u = userTeam(); const player = findPlayerById(neg.playerId);
  if (!player) { neg.stage = 'failed'; return; }
  const fee = neg.fromTeamId != null ? neg.acceptedFee : (neg.terms.signing || 0);
  if (u.budget < fee) { neg.stage = 'failed'; pushNews('ruim', 'Mercado', `Negócio por ${player.n} caiu: caixa insuficiente (${fmtMoney(fee)}).`); return; }
  if (u.roster.length >= 7) { neg.stage = 'failed'; pushNews('ruim', 'Mercado', `Elenco cheio — não foi possível registrar ${player.n}.`); return; }
  u.budget -= fee;
  const src = neg.fromTeamId != null ? findTeamById(neg.fromTeamId) : null;
  if (src) { src.roster = src.roster.filter(p => p.id !== player.id); src.budget += fee; }
  else { G.freeAgents = G.freeAgents.filter(p => p.id !== player.id); }
  player.salary = neg.terms.salary; player.contract = neg.terms.years; player.prizeShare = neg.terms.prize; player.profitShare = neg.terms.profit; player.buyout = neg.terms.buyout;
  player.frustration = 0; player.wantsOut = false; player.demandPending = null; player.benched = u.roster.filter(p => !p.benched).length >= 5;
  u.roster.push(player);
  computeChemistry(u);
  G.transferLog.unshift({ in: player.n, from: src ? src.name : 'Agente livre', price: fee, date: fmtDate(G.date) });
  neg.stage = 'done';
  pushNews('bom', 'Mercado', `✍️ ${u.name} contratou ${player.n}${src ? ' do ' + src.name : ' (agente livre)'} por ${fmtMoney(fee)}!`,
    `Salário ${fmtMoney(player.salary)}/mês · ${player.contract} anos · OV ${player.ov} (potencial ${potentialLabel(player)}).${src ? ' ' + src.name + ' agora precisa repor o elenco antes do próximo evento.' : ''}`);
  if (src) replenishTeam(src);
}
export function withdrawNegotiation(negId) {
  const neg = G.negotiations.find(n => n.id == negId); if (!neg) return;
  neg.stage = 'failed'; pushNews('serio', 'Mercado', `Você desistiu da negociação por ${neg.playerName}.`);
  saveLocal(); render();
}

/* ---------------- SCOUTING ---------------- */
function isOwned(p) { return userTeam().roster.some(x => x.id === p.id); }
function scoutAcc() { const u = userTeam(); const a = u.infra.analista || 0; const cs = (u.coach && u.coach.scouting) || 50;
  return clamp(0.28 + a * 0.18 + (cs > 72 ? 0.12 : cs > 58 ? 0.06 : 0), 0.28, 0.9); }
function band(val, maxErr, lo?, hi?) { lo = lo == null ? 1 : lo; hi = hi == null ? 99 : hi;
  const err = Math.max(0, Math.round(maxErr * (1 - scoutAcc())));
  return err === 0 ? ('' + Math.round(val)) : `${clamp(Math.round(val - err), lo, hi)}–${clamp(Math.round(val + err), lo, hi)}`; }
function moneyBand(val, frac) { const err = Math.round(val * frac * (1 - scoutAcc()));
  return err < 1000 ? fmtMoney(val) : `${fmtMoney(val - err)}–${fmtMoney(val + err)}`; }
function ovDisplay(p) { return isOwned(p) ? ('' + p.ov) : band(p.ov, 12); }
function potentialLabel(p) {
  const proj = projectedOv(p); const gap = proj - p.ov;
  if (isOwned(p)) return '~' + proj + (gap > 0 ? ` (+${gap})` : '');
  return band(proj, 14);
}
export { isOwned, ovDisplay, potentialLabel, band, moneyBand };

function replenishTeam(team) {
  let guard = 0;
  while (team.roster.length < 5 && guard++ < 6) {
    const aff = G.freeAgents.filter(p => p.value <= team.budget * 0.8).sort((a, b) => b.ov - a.ov);
    let p = aff[0];
    if (p) { G.freeAgents = G.freeAgents.filter(x => x !== p); }
    else { p = makeFreeAgents(G.era, 1)[0]; }
    p.benched = false; team.roster.push(p);
    pushNews('serio', 'Mercado', `${team.name} contratou ${p.n} para repor o elenco.`,
      `Após a saída de um titular, ${team.name} acertou com ${p.n} (${p.age}a, OV ${p.ov}) para estar completo no próximo campeonato.`);
  }
  computeChemistry(team);
}
function replenishAITeams() {
  G.world.forEach(t => { if (!t.isUser && t.roster.length < 5) replenishTeam(t); });
  if (G.freeAgents.length < 6) G.freeAgents = G.freeAgents.concat(makeFreeAgents(G.era, 8));
}
export function sellQuote(player) {
  const buyers = G.world.filter(t => !t.isUser && t.budget > player.value * 0.8).sort((a, b) => b.budget - a.budget);
  const buyer = buyers[0];
  const offer = buyer ? Math.round(player.value * (0.85 + Math.random() * 0.4)) : Math.round(player.value * 0.7);
  return { buyer, buyerName: buyer ? buyer.name : null, offer, canSell: isWindowOpen() && userTeam().roster.length > 5 };
}
export function doSell(playerId, offer, buyerId) {
  const u = userTeam(); const player = u.roster.find(p => p.id == playerId); if (!player) return;
  if (!isWindowOpen()) { toast('Venda só na janela (jan/jun/jul).'); return; }
  if (u.roster.length <= 5) { toast('Você precisa de pelo menos 5 jogadores.'); return; }
  const buyer = buyerId != null ? findTeamById(buyerId) : null;
  u.budget += offer; u.roster = u.roster.filter(p => p.id !== player.id);
  if (buyer) { buyer.budget -= offer; buyer.roster.push(player); } else G.freeAgents.push(player);
  computeChemistry(u);
  G.transferLog.unshift({ out: player.n, to: buyer ? buyer.name : 'Mercado', price: offer, date: fmtDate(G.date) });
  pushNews('serio', 'Mercado', `${player.n} deixou ${u.name} rumo a ${buyer ? buyer.name : 'mercado'} por ${fmtMoney(offer)}.`);
  closeModal(); saveLocal(); render();
}
export function releaseFee(player) { return Math.round(player.salary * player.contract * 6); }
export function doRelease(playerId) {
  const u = userTeam(); const player = u.roster.find(p => p.id == playerId); if (!player) return;
  if (u.roster.length <= 5) { toast('Precisa de no mínimo 5 jogadores.'); return; }
  const fee = releaseFee(player);
  u.budget -= fee; u.roster = u.roster.filter(p => p.id !== player.id); G.freeAgents.push(player);
  computeChemistry(u);
  pushNews('serio', 'Mercado', `${player.n} foi dispensado (rescisão ${fmtMoney(fee)}).`);
  closeModal(); saveLocal(); render();
}
export function resolveDemand(playerId, accept) {
  const u = userTeam(); const player = u.roster.find(p => p.id == playerId); if (!player) return;
  const d = player.demandPending;
  if (!d) { if (player.wantsOut) { player.wantsOut = false; } saveLocal(); render(); return; }
  if (accept) {
    if (d.k === 'salario') { const inc = Math.round(player.salary * 0.4); player.salary += inc; }
    if (d.k === 'titular') { player.benched = false; ensureFiveBench(); }
    if (d.k === 'protagonismo') { player.ego = clamp(player.ego + 4); player.morale = clamp(player.morale + 10); }
    player.frustration = clamp(player.frustration - 45); player.morale = clamp(player.morale + 10); player.wantsOut = false;
    pushNews('bom', 'Vestiário', `Você atendeu ${player.n}. Frustração aliviada.`);
  } else {
    player.frustration = clamp(player.frustration + 15); player.morale = clamp(player.morale - 8);
    pushNews('ruim', 'Vestiário', `Você negou o pedido de ${player.n}. O clima ficou tenso.`);
  }
  player.demandPending = null; computeChemistry(u); saveLocal(); render();
}
function ensureFiveBench() { const u = userTeam(); const act = u.roster.filter(p => !p.benched); if (act.length > 5) { act.slice(5).forEach(p => p.benched = true); } }
export function toggleBench(playerId) {
  const u = userTeam(); const p = u.roster.find(x => x.id == playerId); if (!p) return;
  p.benched = !p.benched; ensureFiveBench(); computeChemistry(u); saveLocal(); render();
}

/* ---------------- INFRA ---------------- */
export const INFRA = [
  { k: 'hq', n: 'HQ / Gaming House', max: 5, desc: 'Base do time. Eleva teto de moral e conforto.', cost: l => 200000 * l },
  { k: 'treino', n: 'Centro de Treino', max: 5, desc: 'Acelera evolução dos jogadores e a forma.', cost: l => 180000 * l },
  { k: 'analista', n: 'Analista', max: 3, desc: 'Dossiês de scouting mais profundos e anti-strats.', cost: l => 120000 * l },
  { k: 'psico', n: 'Psicólogo', max: 3, desc: 'Reduz tilt, melhora moral e pep talks.', cost: l => 100000 * l },
  { k: 'nutri', n: 'Nutricionista', max: 3, desc: 'Reduz fadiga de viagem e melhora stamina.', cost: l => 90000 * l },
  { k: 'fisio', n: 'Fisioterapeuta', max: 3, desc: 'Recuperação de lesões mais rápida.', cost: l => 90000 * l },
  { k: 'midia', n: 'Setor de Mídia', max: 3, desc: 'Aumenta receita de patrocínio e engajamento.', cost: l => 110000 * l },
];
export function upgradeInfra(k) {
  const u = userTeam(); const item = INFRA.find(x => x.k === k); const lvl = u.infra[k];
  if (lvl >= item.max) { toast('Nível máximo.'); return; }
  const cost = item.cost(lvl + 1);
  if (u.budget < cost) { toast('Caixa insuficiente.'); return; }
  u.budget -= cost; u.infra[k]++;
  pushNews('bom', 'Infraestrutura', `${item.n} melhorado para nível ${u.infra[k]} (${fmtMoney(cost)}).`);
  if (k === 'psico' || k === 'hq') u.morale = clamp(u.morale + 4);
  saveLocal(); render();
}

/* ---------------- contract renewal ---------------- */
export function renewAsk(p) {
  const expected = Math.round(p.value * 0.013 * clamp(1 + (p.recentForm || 0) * 0.25, 0.8, 1.4) / 1000) * 1000;
  const egoBump = p.ego > 70 ? 1.12 : 1;
  return Math.round(expected * egoBump / 1000) * 1000;
}
export function submitRenew(playerId, years, y1, step, buyout) {
  const u = userTeam(); const p = u.roster.find(x => x.id == playerId); if (!p) return false;
  const ask = renewAsk(p);
  const avg = y1 + step * (years - 1) / 2;
  if (avg < ask * 0.88) { toast(`${p.n} recusou: a média salarial (${fmtMoney(Math.round(avg))}) ficou abaixo do esperado (~${fmtMoney(ask)}).`); return false; }
  const sched = []; for (let i = 0; i < years; i++) sched.push(y1 + step * i);
  p.salarySchedule = sched; p.salary = sched[0]; p.contract = years; p.buyout = buyout;
  p.frustration = clamp(p.frustration - 40); p.morale = clamp(p.morale + 8); p.wantsOut = false; p.demandPending = null;
  pushNews('bom', 'Vestiário', `${p.n} renovou por ${years} ano(s)! Salário progressivo de ${fmtMoney(sched[0])} a ${fmtMoney(sched[sched.length - 1])}/mês.`, `Progressão acordada: ${sched.map((s, i) => 'Ano ' + (i + 1) + ': ' + fmtMoney(s)).join(' · ')}.`);
  closeModal(); saveLocal(); render(); return true;
}

/* ---------------- SAVE / LOAD ---------------- */
function serialize() {
  return JSON.stringify(G, function (k, v) { return this[k] instanceof Date ? { __d: this[k].getTime() } : (k === 'nextTournamentDone' && v instanceof Set ? { __set: [...v] } : v); });
}
function deserialize(str) {
  return JSON.parse(str, (k, v) => v && v.__d ? new Date(v.__d) : (v && v.__set ? new Set(v.__set) : v));
}
function saveLocal() {
  try {
    const slot = G.slotName || 'auto';
    const all = JSON.parse(localStorage.getItem('csm_saves') || '{}');
    all[slot] = { name: userTeam().name, date: fmtDate(G.date), data: serialize(), savedAt: Date.now() };
    localStorage.setItem('csm_saves', JSON.stringify(all));
  } catch (e) {}
}
export function downloadSave() {
  const blob = new Blob([serialize()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `csmanager_${userTeam().name.replace(/\s+/g, '')}_${fmtDate(G.date).replace(/\s+/g, '-')}.json`;
  a.click();
  toast('Save baixado! Guarde o arquivo .json para dar load depois.');
}
export function loadFromText(txt, slotName) {
  try { G = deserialize(txt); G.slotName = slotName || 'imported';
    if (!(G.nextTournamentDone instanceof Set)) G.nextTournamentDone = new Set(G.nextTournamentDone || []);
    G.world.forEach(t => { t.roster.forEach(p => { if (!p.attrs) p.attrs = deriveAttrs(p); }); });
    computeChemistry(userTeam()); scheduleNext(); render(); toast('Save carregado!');
  } catch (e) { toast('Arquivo de save inválido.'); }
}
export function listLocalSaves() { try { return Object.entries(JSON.parse(localStorage.getItem('csm_saves') || '{}')); } catch (e) { return []; } }
export function newGameReset() { G = null; M = null; render(); }
export function advance() { advanceDay(true); }
/** Persist a direct state mutation and re-render (used by UI controls that set tactics/trainMap). */
export function persist() { saveLocal(); render(); }

/* ---------------- display helpers ---------------- */
export function scaleColor(v) { return v >= 90 ? '#ff5230' : v >= 75 ? '#f5a623' : v >= 50 ? '#37b24d' : '#8a93a0'; }
export const ovColor = scaleColor; export const barColor = scaleColor;
export const ATTR_LABELS = { aim: 'Mira', spray: 'Controlo de Recuo', awp: 'AWP', mov: 'Movimentação', util: 'Granadas / Utility', qi: 'QI Tático', clutch: 'Clutch', cons: 'Consistência', lead: 'Liderança', comm: 'Comunicação', react: 'Reflexos', stam: 'Resistência' };
const fmVal = v => clamp(Math.round(v), 0, 99);
export { fmVal };
export function roleFit(p, role) { const w = ROLEW[role] || ROLEW.Rifler; let s = 0, t = 0; ATTRS.forEach(([k]) => { s += p.attrs[k] * w[k]; t += w[k]; }); return s / t; }
export function personality(p) {
  if (p.tr.includes('liderNato')) return 'Líder Nato';
  if (p.tr.includes('estrela') || p.tr.includes('ego')) return 'Ambicioso';
  if (p.tr.includes('pavioCurto')) return 'Temperamental';
  if (p.tr.includes('festeiro')) return 'Boémio';
  if (p.tr.includes('veterano')) return 'Profissional-modelo';
  if (p.tr.includes('clutchMinister') || p.tr.includes('sangueFrio')) return 'Frio sob pressão';
  return 'Equilibrado';
}
export function reputation(p) { return p.ov >= 88 ? 'Mundial' : p.ov >= 80 ? 'Continental' : p.ov >= 70 ? 'Nacional' : 'Regional'; }
export function radarAxes(p) {
  return [['Mira', p.attrs.aim], ['AWP', p.attrs.awp], ['Movim.', p.attrs.mov], ['Utility', p.attrs.util], ['Tática', p.attrs.qi], ['Clutch', p.attrs.clutch], ['Liderança', p.attrs.lead], ['Reflexo', p.attrs.react]];
}
export function prosCons(p) {
  const pros = [], cons = [];
  ATTRS.forEach(([k]) => { if (p.attrs[k] >= 85) pros.push(ATTR_LABELS[k]); else if (p.attrs[k] <= 46) cons.push(ATTR_LABELS[k]); });
  p.tr.forEach(t => { if (TRAITS[t]?.good === true) pros.push(TRAITS[t].n); else if (TRAITS[t]?.good === false) cons.push(TRAITS[t].n); });
  return { pros: [...new Set(pros)].slice(0, 7), cons: [...new Set(cons)].slice(0, 6) };
}
export function projectedOvOf(p) { return projectedOv(p); }


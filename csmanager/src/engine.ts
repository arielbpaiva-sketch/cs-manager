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
export function toast(m: string) { _toast(m); }

/* ---------- utils ---------- */
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
const fmtMoney = v => { const a = Math.abs(v); let s = a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? (a / 1e3).toFixed(0) + 'k' : a.toFixed(0); return (v < 0 ? '-' : '') + '$' + s; };
/* valor cheio com separador de milhar (pt-BR) — usado nas negociações, onde precisão importa */
const fmtFull = v => (v < 0 ? '-' : '') + '$' + Math.round(Math.abs(v || 0)).toLocaleString('pt-BR');
const flag = c => ({ fr: '🇫🇷', ru: '🇷🇺', ua: '🇺🇦', ba: '🇧🇦', il: '🇮🇱', lv: '🇱🇻', sk: '🇸🇰', dk: '🇩🇰', se: '🇸🇪', br: '🇧🇷', us: '🇺🇸', ca: '🇨🇦', mn: '🇲🇳', fi: '🇫🇮', ee: '🇪🇪', no: '🇳🇴', pl: '🇵🇱', de: '🇩🇪', cz: '🇨🇿', gt: '🇬🇹', ro: '🇷🇴', lt: '🇱🇹', tr: '🇹🇷', kz: '🇰🇿', au: '🇦🇺', at: '🇦🇹', nl: '🇳🇱', uk: '🇬🇧', sr: '🇷🇸', es: '🇪🇸', pt: '🇵🇹', ar: '🇦🇷', za: '🇿🇦', bg: '🇧🇬', cn: '🇨🇳', by: '🇧🇾' })[c] || '🏳️';
export { fmtMoney, fmtFull, flag, clamp, hash, rnd };

/* ---------------- TRAITS ---------------- */
export const TRAITS: Record<string, { n: string; d: string; good: boolean | null }> = {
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
export const ROLEW: Record<string, Record<string, number>> = {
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
/* multiplicador global do mercado: dinheiro disponível no mundo + aquecimento das últimas negociações.
   Fortemente clampado p/ não criar realimentação explosiva (valueOf → fee → valueOf). */
function marketMultiplier() {
  if (!G || !G.world) return 1;
  const totalMoney = G.world.reduce((s, t) => s + Math.max(0, t.budget || 0), 0);
  const baseline = G.marketBaseline || totalMoney || 1;
  const moneyF = Math.max(0.8, Math.min(1.4, totalMoney / baseline));               // + dinheiro no mercado → preços sobem
  const recentN = (G.transferLog || []).slice(0, 10).filter(x => x && x.price).length;
  const heatF = Math.max(0.9, Math.min(1.2, 0.9 + recentN * 0.03));                 // mercado aquecido (últimas negociações)
  return Math.max(0.8, Math.min(1.45, moneyF * heatF));
}
function valueOf(p) {
  const ov = p.ov !== undefined ? p.ov : overall(p);
  let v = 150000 * Math.pow(2, (ov - 60) / 6);                                       // base exponencial por OV
  const a = p.age;
  const ym = a <= 18 ? 1.7 : a <= 20 ? 1.5 : a <= 22 ? 1.3 : a <= 24 ? 1.12 : a <= 26 ? 1 : a <= 28 ? 0.82 : a <= 30 ? 0.62 : a <= 32 ? 0.42 : 0.28;
  v *= ym;
  if (p.potential && p.potential > p.sk) v *= 1 + Math.min((p.potential - p.sk) / 40, 0.7);
  v *= 1 + Math.max(-10, Math.min(10, p.momentum || 0)) * 0.02;                      // momentum do jogador (±20%)
  if (p.recentForm) v *= clamp(1 + p.recentForm * 0.12, 0.8, 1.25);
  v *= marketMultiplier();                                                            // dinheiro + últimas negociações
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
     { n: 'cadiaN', nat: 'dk', age: 28, sk: 80, roles: ['IGL', 'Rifler'], tr: ['igl'] },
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
     { n: 'kensor', nat: 'ua', age: 22, sk: 76, roles: ['Rifler', 'Entry'], tr: ['hardcarry'] },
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
   { name: 'MIBR', country: 'br', rep: 68, budget: 4000000, players: [
     { n: 'insani', nat: 'br', age: 24, sk: 76, roles: ['Rifler', 'Lurker'], tr: ['hardcarry'] },
     { n: 'brnz4n', nat: 'br', age: 21, sk: 76, roles: ['Entry', 'Rifler'], tr: ['prodigio'] },
     { n: 'kl1m', nat: 'ru', age: 22, sk: 75, roles: ['AWP', 'Lurker'], tr: [], ov_awp: 77 },
     { n: 'venomzera', nat: 'br', age: 20, sk: 74, roles: ['Rifler', 'Entry'], tr: ['prodigio'] },
     { n: 'LNZ', nat: 'se', age: 25, sk: 73, roles: ['IGL', 'Rifler'], tr: ['igl'] },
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
     { n: 'koosta', nat: 'us', age: 27, sk: 78, roles: ['AWP', 'Rifler'], tr: [], ov_awp: 79 },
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

/* ---------- TOURNAMENT CIRCUIT ----------
   Cada evento agora carrega:
   - format: 'swiss16' (grandes/major, 16 times → playoff top 8) | 'swiss8' (minor, 8 times → top 4)
   - tier: 1 (premier) · 2 (importante) · 3 (minor/regional, pontua pouco)
   - fieldSize / bigTeamSlots: nos minors, quantos times do top-16 entram (2-4); resto = times pequenos
   - mandatory: majors — se classificado, participação obrigatória
   - rewardSlot: { targetEventName, places } — vaga direta num evento grande futuro                    */
const BIG_EVENTS_2025 = [
   { name: 'IEM Katowice', city: 'Katowice', country: 'pl', m: 1, d: 5, len: 9, tier: 1, prize: 1000000, minRank: 16 },
   { name: 'ESL Pro League S1', city: 'Malta', country: 'es', m: 3, d: 8, len: 14, tier: 1, prize: 850000, minRank: 16 },
   { name: 'PGL Major (Spring)', city: 'Copenhagen', country: 'dk', m: 4, d: 20, len: 12, tier: 1, prize: 1250000, minRank: 16, major: true, mandatory: true },
   { name: 'IEM Dallas', city: 'Dallas', country: 'us', m: 5, d: 25, len: 6, tier: 2, prize: 250000, minRank: 16 },
   { name: 'BLAST Spring Final', city: 'London', country: 'uk', m: 6, d: 12, len: 5, tier: 1, prize: 425000, minRank: 16 },
   { name: 'IEM Cologne', city: 'Cologne', country: 'de', m: 7, d: 23, len: 9, tier: 1, prize: 1000000, minRank: 16 },
   { name: 'Esports World Cup', city: 'Riyadh', country: 'sr', m: 8, d: 24, len: 7, tier: 1, prize: 1500000, minRank: 16 },
   { name: 'ESL Pro League S2', city: 'Stockholm', country: 'se', m: 9, d: 15, len: 14, tier: 1, prize: 850000, minRank: 16 },
   { name: 'IEM Rio', city: 'Rio de Janeiro', country: 'br', m: 10, d: 10, len: 7, tier: 2, prize: 250000, minRank: 16 },
   { name: 'PGL Major (Fall)', city: 'Shanghai', country: 'mn', m: 11, d: 1, len: 12, tier: 1, prize: 1250000, minRank: 16, major: true, mandatory: true },
   { name: 'BLAST World Final', city: 'Singapore', country: 'mn', m: 11, d: 28, len: 6, tier: 1, prize: 1000000, minRank: 16 },
];
/* Minors tier-3 (suíço de 8) espalhados pelo ano. Alguns dão vaga direta a um evento grande.
   bigTeamSlots = quantos top-16 entram; o resto do field é composto de times pequenos (rank>16),
   priorizando quem jogou menos minors no ano (garante >=4 minors/ano por time pequeno). */
const MINORS_2025 = [
   { name: 'CCT South Europe', city: 'Lisbon', country: 'pt', m: 0, d: 18, len: 5, prize: 70000, bigTeamSlots: 2 },
   { name: 'Elisa Invitational', city: 'Helsinki', country: 'fi', m: 1, d: 10, len: 5, prize: 100000, bigTeamSlots: 3, rewardSlot: { targetEventName: 'BLAST Spring Final', places: 'champion' } },
   { name: 'Thunderpick Cup', city: 'Valletta', country: 'es', m: 1, d: 26, len: 5, prize: 75000, bigTeamSlots: 2 },
   { name: 'Pinnacle Cup', city: 'Bucharest', country: 'ro', m: 2, d: 14, len: 5, prize: 80000, bigTeamSlots: 2, rewardSlot: { targetEventName: 'IEM Cologne', places: 'top2' } },
   { name: 'Fragadelphia', city: 'Philadelphia', country: 'us', m: 3, d: 4, len: 5, prize: 60000, bigTeamSlots: 2 },
   { name: 'Gamers Club Masters', city: 'São Paulo', country: 'br', m: 4, d: 9, len: 5, prize: 90000, bigTeamSlots: 3, rewardSlot: { targetEventName: 'Esports World Cup', places: 'champion' } },
   { name: 'Skyesports Championship', city: 'Istanbul', country: 'tr', m: 5, d: 18, len: 5, prize: 85000, bigTeamSlots: 2 },
   { name: 'Pinnacle Summer', city: 'Belgrade', country: 'sr', m: 6, d: 4, len: 5, prize: 70000, bigTeamSlots: 2 },
   { name: 'European Pro League', city: 'Warsaw', country: 'pl', m: 7, d: 2, len: 5, prize: 75000, bigTeamSlots: 2 },
   { name: 'CCT Central Europe', city: 'Prague', country: 'cz', m: 7, d: 24, len: 5, prize: 80000, bigTeamSlots: 2, rewardSlot: { targetEventName: 'IEM Rio', places: 'top2' } },
   { name: 'Elisa Masters', city: 'Espoo', country: 'fi', m: 8, d: 20, len: 5, prize: 110000, bigTeamSlots: 3 },
   { name: 'CCT North Europe', city: 'Tallinn', country: 'ee', m: 9, d: 14, len: 5, prize: 75000, bigTeamSlots: 2 },
   { name: 'CCT Global Finals', city: 'Riga', country: 'lv', m: 10, d: 18, len: 5, prize: 95000, bigTeamSlots: 3, rewardSlot: { targetEventName: 'BLAST World Final', places: 'champion' } },
   { name: 'Lone Star Clash', city: 'Austin', country: 'us', m: 11, d: 14, len: 5, prize: 70000, bigTeamSlots: 2 },
];
/* Circuito REAL de 2019 (CS:GO): 2 majors (IEM Katowice + StarLadder Berlin, $1M cada),
   S/A-tier reais com datas/cidades/premiações históricas. Referências: HLTV / Liquipedia. */
const BIG_EVENTS_2019 = [
   { name: 'IEM Katowice', city: 'Katowice', country: 'pl', m: 1, d: 13, len: 18, tier: 1, prize: 1000000, minRank: 16, major: true, mandatory: true },
   { name: 'StarSeries i-League S7', city: 'Xangai', country: 'cn', m: 2, d: 30, len: 8, tier: 2, prize: 500000, minRank: 16 },
   { name: 'IEM Sydney', city: 'Sydney', country: 'au', m: 3, d: 30, len: 6, tier: 1, prize: 250000, minRank: 16 },
   { name: 'DreamHack Masters Dallas', city: 'Dallas', country: 'us', m: 4, d: 28, len: 6, tier: 2, prize: 250000, minRank: 16 },
   { name: 'ESL Pro League S9', city: 'Montpellier', country: 'fr', m: 5, d: 18, len: 6, tier: 1, prize: 600000, minRank: 16 },
   { name: 'ESL One Cologne', city: 'Colônia', country: 'de', m: 6, d: 2, len: 6, tier: 1, prize: 300000, minRank: 16 },
   { name: 'StarLadder Major Berlin', city: 'Berlim', country: 'de', m: 7, d: 23, len: 17, tier: 1, prize: 1000000, minRank: 16, major: true, mandatory: true },
   { name: 'ESL One New York', city: 'Nova York', country: 'us', m: 8, d: 26, len: 4, tier: 1, prize: 500000, minRank: 16 },
   { name: 'DreamHack Masters Malmö', city: 'Malmö', country: 'se', m: 9, d: 1, len: 6, tier: 2, prize: 250000, minRank: 16 },
   { name: 'IEM Beijing', city: 'Pequim', country: 'cn', m: 10, d: 7, len: 4, tier: 2, prize: 250000, minRank: 16 },
   { name: 'EPICENTER', city: 'Moscou', country: 'ru', m: 11, d: 17, len: 6, tier: 1, prize: 500000, minRank: 16 },
];
const MINORS_2019 = [
   { name: 'GG.Bet Ice Challenge', city: 'Viena', country: 'at', m: 1, d: 3, len: 5, prize: 90000, bigTeamSlots: 2 },
   { name: 'BLAST Pro São Paulo', city: 'São Paulo', country: 'br', m: 2, d: 22, len: 3, prize: 90000, bigTeamSlots: 3 },
   { name: 'BLAST Pro Miami', city: 'Miami', country: 'us', m: 3, d: 12, len: 3, prize: 85000, bigTeamSlots: 2 },
   { name: 'DreamHack Open Tours', city: 'Tours', country: 'fr', m: 4, d: 17, len: 4, prize: 100000, bigTeamSlots: 2 },
   { name: 'cs_summit 4', city: 'Los Angeles', country: 'us', m: 5, d: 20, len: 5, prize: 90000, bigTeamSlots: 2, rewardSlot: { targetEventName: 'ESL One Cologne', places: 'champion' } },
   { name: 'DreamHack Open Valência', city: 'Valência', country: 'es', m: 6, d: 4, len: 4, prize: 80000, bigTeamSlots: 2 },
   { name: 'BLAST Pro Los Angeles', city: 'Los Angeles', country: 'us', m: 6, d: 24, len: 3, prize: 85000, bigTeamSlots: 2, rewardSlot: { targetEventName: 'ESL One New York', places: 'top2' } },
   { name: 'ESEA Global Challenge', city: 'Dallas', country: 'us', m: 7, d: 7, len: 5, prize: 80000, bigTeamSlots: 2 },
   { name: 'BLAST Pro Chicago', city: 'Chicago', country: 'us', m: 8, d: 5, len: 3, prize: 90000, bigTeamSlots: 3, rewardSlot: { targetEventName: 'DreamHack Masters Malmö', places: 'champion' } },
   { name: 'DreamHack Open Rotterdam', city: 'Rotterdam', country: 'nl', m: 9, d: 18, len: 4, prize: 80000, bigTeamSlots: 2, rewardSlot: { targetEventName: 'IEM Beijing', places: 'top2' } },
   { name: 'StarSeries i-League S8', city: 'Belek', country: 'tr', m: 9, d: 21, len: 6, prize: 110000, bigTeamSlots: 3 },
   { name: 'BLAST Pro Copenhagen', city: 'Copenhague', country: 'dk', m: 10, d: 1, len: 3, prize: 90000, bigTeamSlots: 3 },
   { name: 'CS:GO Asia Championships', city: 'Xangai', country: 'cn', m: 10, d: 20, len: 5, prize: 95000, bigTeamSlots: 2 },
   { name: 'DreamHack Open Sevilha', city: 'Sevilha', country: 'es', m: 11, d: 5, len: 4, prize: 70000, bigTeamSlots: 2, rewardSlot: { targetEventName: 'EPICENTER', places: 'champion' } },
];
const CIRCUITS = {
  '2025': { big: BIG_EVENTS_2025, minors: MINORS_2025 },
  '2019': { big: BIG_EVENTS_2019, minors: MINORS_2019 },
};
/* o suíço de 16 só fecha com 16 times. Era menor (2019 tem 12) joga os eventos grandes no suíço de 8. */
function bigEventFormat(teams) {
  return teams >= 16 ? { format: 'swiss16', fieldSize: 16, playoffSize: 8 } : { format: 'swiss8', fieldSize: 8, playoffSize: 4 };
}
function buildCalendar(year, eraKey) {
  const c = CIRCUITS[eraKey] || CIRCUITS['2025'];
  const bigFmt = bigEventFormat((DB[eraKey] || DB['2025']).teams.length);
  const big = c.big.map(t => ({ ...t, ...bigFmt, mandatory: !!t.mandatory }));
  const minors = c.minors.map(t => ({ ...t, tier: 3, format: 'swiss8', fieldSize: 8, playoffSize: 4, minRank: 99, mandatory: false }));
  return big.concat(minors).map(t => ({ ...t, date: new Date(year, t.m, t.d), end: new Date(year, t.m, t.d + t.len) }))
    .sort((a, b) => a.date - b.date);
}
/* Evento de estreia: um minor GARANTIDO ~12 dias após a largada, para times de base
   (scratch / rep baixa) que senão esperariam meses pelo 1º jogo (um scratch só jogava
   ~dia 212). Field travado com 7 adversários de força parecida — debut competitivo,
   casado com o tutorial (aprende os controles jogando algo que dá pra vencer). */
function injectDebutEvent(u, startY, day) {
  const uStr = teamStrength(u);   // roster vazio (scratch) → 30 → adversários mais fracos
  const opps = G.world.filter(t => t.id !== u.id)
    .sort((a, b) => Math.abs(teamStrength(a) - uStr) - Math.abs(teamStrength(b) - uStr))
    .slice(0, 7);
  if (opps.length < 7) return;
  const date = new Date(startY, 0, day), end = new Date(startY, 0, day + 4);
  G.calendar.push({
    name: 'Copa de Estreia', city: 'Online', country: u.country,
    m: date.getMonth(), d: date.getDate(), len: 4, tier: 3, prize: 40000, format: 'swiss8', fieldSize: 8, playoffSize: 4,
    minRank: 99, mandatory: false, bigTeamSlots: 0, welcome: true,
    date, end, field: [u.id, ...opps.map(o => o.id)], fieldLocked: true, invites: [],
  });
  G.calendar.sort((a, b) => a.date - b.date);
  pushNews('bom', 'Circuito', `Estreia marcada: a Copa de Estreia é em ${fmtDate(date)} e ${u.name} já está no field. ${u.roster.length ? 'Monte o quinteto titular' : 'Contrate pelo menos 5 jogadores no mercado'} e mostre serviço!`);
}

/* ---------- GAME STATE ---------- */
let G: any = null;
let M: any = null;
export const MAPS = ['Mirage', 'Inferno', 'Nuke', 'Ancient', 'Anubis', 'Dust2', 'Train'];
export const VERSION = '2.1.0';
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

/* Caixa inicial REALISTA por org (estimativas em milhões, baseadas no porte/backing real ~2024-25;
   finanças de e-sports não são públicas, então são aproximações). Fallback por curva de reputação. */
const REAL_BUDGETS_2025 = {
  Falcons: 40, Liquid: 26, 'Natus Vincere': 24, G2: 24, Vitality: 22, FaZe: 22, MOUZ: 14, Cloud9: 14,
  Astralis: 12, FURIA: 10, Fnatic: 9, Complexity: 9, Heroic: 7, ENCE: 6, 'Virtus.pro': 6, BetBoom: 6, Spirit: 6,
  'The MongolZ': 5, Aurora: 5, 'paiN': 5, '9z': 4, Imperial: 4, TYLOO: 3, 'Eternal Fire': 3, GamerLegion: 2.5,
  M80: 2.5, Monte: 2, 'Rare Atom': 2, 'Lynn Vision': 1.5, SAW: 1.5, B8: 1.5, Wildcard: 1.2, MIBR: 4,
};
function repBudgetM(rep) { return 0.6 + Math.pow(Math.max(0, (rep - 55)) / 42, 2.5) * 30; }   // curva não-linear (M)
function budgetFor(name, rep) {
  const m = REAL_BUDGETS_2025[name] != null ? REAL_BUDGETS_2025[name] : repBudgetM(rep);
  return Math.round(m * 1e6);
}
export function newGameFromTeam(eraKey, teamIdx, clubName, diff, startCash = 3000000, coachName = '') {
  const era = DB[eraKey];
  const startY = era.startYear;
  const foundedAt = new Date(startY, 0, 2).getTime();
  const world = era.teams.map((t, i) => {
    const players = t.players.map(p => buildPlayer(p));
    return { id: i, name: t.name, country: t.country, rep: t.rep, budget: budgetFor(t.name, t.rep), roster: players, coach: makeCoach(t.name),
      infra: seedInfra(t.name), foundedDate: foundedAt,
      morale: 65, points: Math.round(t.rep * 10 + rnd(-30, 30)), isUser: false, history: [] };
  });
  let userTeamObj;
  if (teamIdx >= 0) { userTeamObj = world[teamIdx]; userTeamObj.isUser = true; if (clubName) userTeamObj.name = clubName; }
  else {
    // Do zero: SEM elenco — o usuário contrata todo mundo no mercado. Caixa inicial escolhida no setup.
    userTeamObj = { id: world.length, name: clubName || 'Nova Org', country: G_scratchCountry || 'br', rep: 40,
      budget: Math.max(300000, Math.round(startCash || 3000000)), roster: [], coach: makeCoach(clubName || 'Nova Org', coachName),
      infra: { hq: 1, treino: 0, psico: 0, nutri: 0, analista: 0, fisio: 0, midia: 0 }, morale: 60, points: 120, isUser: true, history: [], foundedDate: foundedAt };
    world.push(userTeamObj);
  }
  if (teamIdx >= 0) { const mult = { facil: 1.6, normal: 1, dificil: .6 }[diff] || 1; userTeamObj.budget = Math.round(userTeamObj.budget * mult); }

  G = {
    era: eraKey, year: startY, date: new Date(startY, 0, 2),
    diff, world, userId: userTeamObj.id,
    calendar: buildCalendar(startY, eraKey),
    freeAgents: [],
    marketBaseline: world.reduce((s, t) => s + (t.budget || 0), 0),   // total de caixa do mundo na largada (ref. p/ inflação de mercado)
    news: [], chemistry: {}, pendingEvent: null, retiredNames: [],
    season: 1, nextTournamentDone: new Set(),
    transferLog: [], seenEasterEggs: [], negotiations: []
  };
  G.freeAgents = makeFreeAgents(eraKey, teamIdx < 0 ? 26 : 16);  // scratch tem mercado mais rico p/ montar o time do zero
  world.forEach(t => initChemistry(t, eraKey, startY)); // semeia tempo-de-casa real p/ todos
  normalizeState();
  // normalizeState() acima já semeou a carteira de patrocínios (seedSponsors) para o time novo
  G.nextEventDay = G.date.getTime() + rnd(90, 200) * DAY_MS;             // primeiro evento aleatório em ~3–7 meses
  if (teamIdx < 0) injectDebutEvent(userTeamObj, startY, 45);            // scratch: ~1,5 mês p/ montar o elenco antes de estrear
  else if (userTeamObj.rep < 72) injectDebutEvent(userTeamObj, startY, 14); // base com elenco: estreia rápida
  pushNews('serio', 'Imprensa', `${userTeamObj.name} inicia a temporada ${startY}. Expectativa de torcida nas alturas.`);
  pushNews('torcida', 'Torcida', pick([`bora ${userTeamObj.name}!! ano do título eu sinto no ar 🐐`, `se nao ganhar major eu paro de assistir (mentira, nunca paro)`, `confia no processo, confia`]));
  scheduleNext();
  G.slotName = newSlotName();
  saveLocal();
  render();
}
export function setScratchCountry(c) { G_scratchCountry = c; }

/* Referências mostradas no setup "criar do zero" (números fiéis às fórmulas do jogo). */
export function priceReference() {
  const val = ov => Math.max(40000, Math.round(150000 * Math.pow(2, (ov - 60) / 6) / 10000) * 10000);
  const sal = v => Math.round((v * 0.011 + 8000) / 1000) * 1000;
  return [
    { ov: 85, label: 'Craque', desc: 'top mundial', value: val(85), salary: sal(val(85)) },
    { ov: 72, label: 'Mediano', desc: 'titular sólido', value: val(72), salary: sal(val(72)) },
    { ov: 60, label: 'Base', desc: 'reserva / promessa', value: val(60), salary: sal(val(60)) },
  ];
}
/* Caixa inicial de times reais por nível (base: orçamentos 2025). */
export function budgetReference() {
  return [
    { label: 'Elite', team: 'Falcons', cash: 40000000 },
    { label: 'Top', team: 'Vitality', cash: 22000000 },
    { label: 'Consolidado', team: 'FURIA', cash: 10000000 },
    { label: 'Base', team: 'paiN', cash: 5000000 },
    { label: 'Entrante', team: 'Wildcard', cash: 1200000 },
  ];
}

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
  p.buyout = standardBuyout(p);
  p.ego = clamp((p.tr.includes('estrela') ? 70 : p.tr.includes('ego') ? 75 : 45) + (p.ov - 70) + rnd(-8, 8));
  p.morale = rnd(60, 80);
  p.form = rnd(-10, 15);
  p.frustration = 0;
  p.injuredDays = 0;
  p.momentum = 0;            // momentum persistente (-10..10), carregado entre torneios c/ decaimento por dias
  p.momentumDay = 0;
  p.profitShare = p.tr.includes('estrela') ? rnd(2, 5) : 0;
  p.prizeShare = rnd(8, 15);
  return p;
}
function makeCoach(seed, nameOverride) {
  const names = ['XTQZZZ', 'zonic', 'rejin', 'zews', 'THREAT', 'pita', 'elmapuddy', 'kassad', 'C0M', 'Hepa', 'seized', 'syrson', 'dav1d', 'B1ad3', 'ash'];
  const r = seeded(hash(seed + 'coach'));
  const nm = (nameOverride && String(nameOverride).trim()) || names[Math.floor(r() * names.length)];
  return { name: nm, tactic: 55 + Math.floor(r() * 35), motivation: 50 + Math.floor(r() * 40), scouting: 50 + Math.floor(r() * 40) };
}
/* nomes em uso (ativos no mundo + agentes livres + aposentados) — p/ nunca reaproveitar nome */
function usedNames() {
  const s = new Set(G && G.retiredNames ? G.retiredNames : []);
  (G && G.world || []).forEach(t => (t.roster || []).forEach(p => s.add(p.n)));
  (G && G.freeAgents || []).forEach(p => s.add(p.n));
  return s;
}
/* nome com sufixo GARANTIDAMENTE único (incrementa até não colidir com `used`) */
function uniqueSuffix(base, used, sep) { let k = 2, nm = base + sep + k; while (used.has(nm)) { k++; nm = base + sep + k; } return nm; }
/* ---- Gerador de APELIDOS FICTÍCIOS p/ regens (jovens da base + agentes livres novos) ----
   Sílabas abertas (CV) + UM estilo por nome (leet / camelCase / número). NÃO usa nomes
   reais — só a DB das orgs traz jogadores que existiram; todo regen é inventado. */
const NICK_HEAD = ['b','br','d','dr','f','fl','fr','g','gr','k','kr','kl','l','m','n','p','pr','r','s','sk','sl','sn','st','sw','t','tr','v','z','j','sh','ch'];
const NICK_MID = ['b','d','f','g','k','l','m','n','p','r','s','t','v','z','sh','k','n','r','l','v'];
const NICK_VOW = ['a','e','i','o','u','a','e','i','o','y'];
const NICK_TAIL = ['','','','n','r','s','k','x','z','sh','ck','ss','zz'];
function leetify(s) { const m: any = { a:'4', e:'3', i:'1', o:'0', s:'5' }; const idx = [...s].map((c,i)=>m[c]&&i>0?i:-1).filter(i=>i>0); if (!idx.length) return s; const i = pick(idx); return s.slice(0,i) + m[s[i]] + s.slice(i+1); }
function makeRegenName() {
  const syl = Math.random() < 0.78 ? 2 : 3;
  let n = pick(NICK_HEAD) + pick(NICK_VOW);
  for (let i = 1; i < syl; i++) n += pick(NICK_MID) + pick(NICK_VOW);
  n += pick(NICK_TAIL);
  if (n.length < 3) n += 'ox';
  if (n.length > 8) n = n.slice(0, 8);
  const r = Math.random();
  if (r < 0.38) { /* minúsculo puro: ropz, donk */ }
  else if (r < 0.58) n = leetify(n);                                  // s1mple, sh1ro
  else if (r < 0.77) n = n.slice(0, -1) + n.slice(-1).toUpperCase();  // flameZ, tabseN
  else if (r < 0.89) n = n.charAt(0).toUpperCase() + n.slice(1);      // NiKo
  else n = n + pick(['1','7','9','0','x','2k']);                      // stewie2k
  return n;
}
function makeFreeAgents(eraKey, n) {
  const nats = eraKey === '2025' ? ['fr', 'dk', 'se', 'us', 'br', 'ua', 'ru', 'fi', 'pl', 'de', 'il', 'tr'] : ['se', 'dk', 'us', 'br', 'fr', 'ua', 'ru', 'fi', 'no', 'ca'];
  const roles = ROLES.slice();
  const out = []; const used = usedNames();
  for (let i = 0; i < n; i++) {
    let nm = makeRegenName(); let g = 0; while (used.has(nm) && g++ < 20) nm = makeRegenName(); if (used.has(nm)) nm = uniqueSuffix(nm, used, ' '); used.add(nm);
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
/* DIFICULDADE: pontos de força que o time do usuário recebe durante os torneios. No Difícil ele joga com as regras da IA, sem ajuda.
   O caixa inicial também varia (newGameFromTeam). */
const DIFF_STRENGTH = { facil: 6, normal: 3, dificil: 0 };
/* escala da chance de vencer um round: calibrada para a partida ao vivo e a simulada (simMapAI) darem a mesma chance por mapa */
const ROUND_SCALE = 80;
function teamStrength(team, opts: any = {}) {
  const five = startingFive(team);
  if (!five.length) return 30;
  let s = five.reduce((a, p) => a + effectiveOv(p), 0) / five.length;
  s += (computeChemistry(team) - 50) * 0.18;
  s += (team.morale - 60) * 0.12;
  s += (team.infra.treino * 0.4 + team.infra.analista * 0.3 + team.infra.psico * 0.25 + team.coach.tactic * 0.06); // infra pesa menos que química (swing ~2-3 pts)
  if (team.isUser && G && G.activeTournament) s += clamp((G.activeTournament.userMom || 0) * 0.4, -3, 3) + (DIFF_STRENGTH[G.diff] ?? DIFF_STRENGTH.normal);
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
/* ---- Vantagem de LADO (CT/TR) — afeta o round de verdade + alimenta a leitura na UI ---- */
// viés inerente do mapa: + favorece TR (ataque), - favorece CT (defesa)
const MAP_SIDE: Record<string, number> = { Mirage: -1, Inferno: -2, Nuke: -3, Ancient: -1.5, Anubis: 1.5, Dust2: 2, Train: -2 };
// tendência da COMPOSIÇÃO: agressivo/entry rende no TR; disciplina/util/IGL rende no CT. (+ = TR)
function compLean(team) { const s = teamStyleAff(team); return clamp(s.agg - s.disc * 0.7 - s.util * 0.5 - s.tac * 0.35, -3, 3); }
// modificador de força do round conforme o lado atual (entra no roundWinProb E na stat da UI)
function sideMod(team, side, map) { const tilt = (MAP_SIDE[map] || 0) + compLean(team) * 0.9; return (side === 'T' ? 1 : -1) * tilt; }
// leitura por lado p/ a UI: % estimada de round ganho em cada lado vs um adversário mediano-forte
function mapSideOutlook(team, map) {
  const base = teamStrength(team) + teamMapStrength(team, map) * 0.22; const REF = 82;
  const pct = side => clamp(Math.round(100 / (1 + Math.pow(10, -((base + sideMod(team, side, map)) - REF) / ROUND_SCALE))), 15, 85);
  const t = pct('T'), ct = pct('CT'); return { t, ct, strong: t >= ct ? 'T' : 'CT', diff: Math.abs(t - ct) };
}
export { sideMod, mapSideOutlook };
/** resumo comparativo p/ a tela pré-partida (você vs adversário, opcionalmente no mapa escolhido) */
export function teamCompare(u, opp, map) {
  const one = tm => ({ str: Math.round(teamStrength(tm)), ov: Math.round(teamAvgOv(tm)), chem: Math.round(computeChemistry(tm)),
    mapStr: map ? Math.round(teamMapStrength(tm, map) * 10) / 10 : null, side: map ? mapSideOutlook(tm, map) : null });
  return { us: one(u), opp: one(opp) };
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
function startingFive(team) {
  const at = G && G.activeTournament;
  if (team.isUser && at && at.lineupIds && at.lineupIds.length) {        // line-up registrado p/ o torneio fica travado
    const sel = at.lineupIds.map(id => team.roster.find(p => p.id === id)).filter(Boolean);
    if (sel.length) return sel;
  }
  const act = team.roster.filter(p => !p.benched && p.injuredDays <= 0); return act.slice(0, 5);
}

/* ---------------- NEWS ---------------- */
let NEWS_ID = 1;
function pushNews(type, who, txt, detail?, action?) {
  G.news.unshift({ id: NEWS_ID++, type, who, txt, detail: detail || '', action: action || null, date: fmtDate(G.date), day: G.date.getTime(), seen: false });
  if (G.news.length > 160) G.news.pop();
}
/* marca todas as notícias como vistas (chamado quando o usuário está na caixa de entrada) */
export function markNewsSeen() { if (!G || !G.news) return false; let ch = false; G.news.forEach(n => { if (!n.seen) { n.seen = true; ch = true; } }); if (ch) saveLocal(); return ch; }
export function unseenNews() { return (G && G.news ? G.news.filter(n => !n.seen).length : 0); }
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDate = d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export { MONTHS, fmtDate, DAYS };

/* ---------- TIME / DAY ADVANCE ---------- */
function scheduleNext() { G.nextStop = findNextStop(); }
function userParticipates(t) {
  const uid = userTeam().id;
  if (t.field) return t.field.includes(uid);
  if (t.invites) return t.invites.some(iv => iv.teamId === uid && iv.status !== 'declined');
  return false; // convites ainda não abertos (>60 dias) → não é uma parada
}
function findNextStop() {
  const upcoming = G.calendar.filter(t => t.date >= stripTime(G.date) && !G.nextTournamentDone.has(eventKey(t)) && userParticipates(t));
  upcoming.sort((a, b) => a.date - b.date);
  return upcoming[0] || null;
}
const stripTime = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export { findNextStop, stripTime };

function advanceDay(toStop) {
  if (G.pendingEvent || G.pendingInvite || G.pendingOffer || userNegPending()) { _notify(); return; }
  let guard = 0;
  do {
    stepOneDay();
    if (G.pendingEvent) { render(); return; }
    if (G.pendingInvite) { render(); return; }
    if (G.pendingOffer) { render(); return; }
    if (userNegPending()) { render(); return; }   // uma negociação aguardando você → pausa o tempo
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

/* Virada de ano robusta a saltos de data: se G.date passar por cima do 1º/jan, recupera cada ano perdido
   (sem isso o calendário do ano seguinte não era gerado). */
function rolloverYears() {
  let rolled = false;
  while (G.date.getFullYear() > G.year) {
    G.year++;
    G.calendar = G.calendar.concat(buildCalendar(G.year, G.era));
    G.season++;
    G.world.forEach(t => t.minorsThisYear = 0); // cota de minors reinicia a cada temporada
    pushNews('serio', 'Imprensa', `Vira o ano! Temporada ${G.year} começa. Janela de transferências de inverno aberta.`);
    ageAndDevelop();
    evaluateSponsorSeasonEnd(userTeam());   // fecha a temporada dos patrocinadores (avalia demandas + zera trackers)
    rolled = true;
  }
  return rolled;
}
/* dois eventos do usuário na mesma data: a estreia no segundo fica para o dia seguinte ao fim do primeiro */
function postponeDebut(t, current) {
  const len = t.end.getTime() - t.date.getTime();
  const next = stripTime(current.end); next.setDate(next.getDate() + 1);
  t.date = next;
  if (t.end <= next) t.end = new Date(next.getTime() + len);
  pushNews('serio', 'Circuito', `As datas do ${t.name} e do ${current.name} batem: ${userTeam().name} estreia no ${t.name} em ${fmtDate(next)}.`);
}
function stepOneDay() {
  G.date = new Date(G.date.getTime() + 86400000);
  rolloverYears();
  if (G.date.getDate() === 1) { monthlyFinance(); developPlayers(); aiMarketTick(); aiBidForUserPlayers(); }
  resolveNegotiations();
  replenishAITeams();
  userTeam().roster.forEach(p => { if (p.injuredDays > 0) { p.injuredDays--; if (p.injuredDays === 0) pushNews('bom', 'Médico', `${p.n} se recuperou e está liberado para jogar.`); } });
  driftForm();
  G.world.forEach(t => evolveChemistry(t, 1)); // entrosamento evolui dia a dia
  frustrationTick();
  maybeRandomEvent();
  processInvites();
  const busy = G.matchToday && G.matchToday.tournament;   // torneio que o usuário está jogando enquanto os dias passam
  G.calendar.filter(t => t !== busy && sameDay(G.date, t.date) && !G.nextTournamentDone.has(eventKey(t))).forEach(t => {
    if (t.invites == null && !t.fieldLocked) openInvites(t);
    if (G.matchToday && userParticipates(t)) { postponeDebut(t, G.matchToday.tournament); return; }
    if (!t.fieldLocked) lockField(t);
    if ((t.field || []).includes(userTeam().id)) {
      G.matchToday = { tournament: t };
    } else {
      const champ = simulateFullTournament(t);
      G.nextTournamentDone.add(eventKey(t));
      const u2 = userTeam();
      pushNews('serio', 'Imprensa', champ ? `🏆 ${champ.name} conquista o ${t.name}` : `${t.name} chega ao fim`,
        `${champ ? `A ${champ.name} levantou o troféu do ${t.name}, em ${t.city}, num campeonato que a ${u2.name} ficou de fora.` : `O ${t.name} (${t.city}) foi concluído sem a presença da ${u2.name}.`}\n\nO circuito não para: cada evento redistribui os pontos do ranking mundial. A ${u2.name} aparece agora em #${u2.rank} — ficar de fora dos grandes torneios custa posições e esfria o apelo comercial. De olho no calendário para garantir as próximas vagas.\n\nCampeão: ${champ ? champ.name : '—'}\nSede: ${t.city}\nSeu ranking: #${u2.rank}`);
    }
  });
  scheduleNext();
}

function isWindowOpen() { const m = G.date.getMonth(); return m === 0 || m === 5 || m === 6; }
export { isWindowOpen };
/* jovens promessas (16-19a, sk baixo mas potencial pra crescer) — sangue novo anual no mercado */
function makeYoungProspects(eraKey, n) {
  const nats = eraKey === '2025' ? ['fr', 'dk', 'se', 'us', 'br', 'ua', 'ru', 'fi', 'pl', 'de', 'il', 'tr'] : ['se', 'dk', 'us', 'br', 'fr', 'ua', 'ru', 'fi', 'no', 'ca'];
  const out = []; const used = usedNames();
  for (let i = 0; i < n; i++) {
    let nm = makeRegenName(); let g = 0; while (used.has(nm) && g++ < 50) nm = makeRegenName();
    if (used.has(nm)) nm = uniqueSuffix(nm, used, ' '); used.add(nm);
    const r1 = pick(ROLES); const roleSet = [r1]; if (Math.random() > .5) roleSet.push(pick(ROLES.filter(x => x !== r1)));
    out.push(buildPlayer({ n: nm, nat: pick(nats), age: rnd(16, 19), sk: rnd(50, 66), roles: [...new Set(roleSet)], tr: Math.random() > .4 ? [pick(['prodigio', 'cons', 'hardcarry', 'maestro'])] : [] }));
  }
  return out;
}
function retireChance(p) {
  let c = 0;
  if (p.age >= 29) { c = (p.age - 28) * 0.08; if (p.ov < 68) c += 0.20; if (p.age >= 38) c = Math.max(c, 0.80); }
  // washout por inatividade (FA encostado), escalado pela idade: 30+ some em 1-2 anos; <25 em 3-4 anos
  const idleY = (p.idleMonths || 0) / 12;
  if (idleY >= 0.5) { const perYear = p.age >= 30 ? 0.48 : p.age >= 25 ? 0.36 : 0.28; c += perYear * Math.min(1, idleY); }
  return Math.max(0, Math.min(1, c));
}
function ageAndDevelop() {
  G.world.forEach(team => team.roster.forEach(p => { p.age++; p.value = valueOf(p);
    if (p.contract > 0) p.contract--;
    if (p.salarySchedule && p.salarySchedule.length) { const idx = p.salarySchedule.length - Math.max(1, p.contract + 1); if (p.salarySchedule[idx] != null) p.salary = p.salarySchedule[idx]; }
  }));
  (G.freeAgents || []).forEach(p => { p.age++; p.value = valueOf(p); });   // FAs também envelhecem (senão jovens empilham eternos)
  // aposentadorias (idade / baixo nível): abrem vaga e renovam a cena
  const retiredNames = (G.retiredNames = G.retiredNames || []);
  let retiredCount = 0;
  G.world.forEach(team => {
    for (let i = team.roster.length - 1; i >= 0; i--) {
      const p = team.roster[i];
      if (Math.random() < retireChance(p)) {
        team.roster.splice(i, 1); retiredNames.push(p.n); retiredCount++;
        if (team.isUser) { const titles = (p.career || []).filter(c => c.placement === 1).length; pushNews('serio', 'Aposentadoria', `🎖️ ${p.n} pendura o mouse aos ${p.age} anos`,
          `Fim de uma era: ${p.n} anunciou a aposentadoria e deixa ${team.name}.\n\nJogador: ${p.n} (${p.age} anos, OV ${p.ov})\nEventos na carreira: ${(p.career || []).length}\nTítulos conquistados: ${titles}\nFunção: ${(p.roles && p.roles[0]) || '—'}\n\nAbre-se uma vaga no elenco. Vá ao Mercado buscar um substituto à altura antes do próximo campeonato — jogar curto de elenco custa caro no circuito.`); }
        else if (p.ov >= 82) pushNews('serio', 'Cena', `🎖️ ${p.n} (${p.age}a, OV ${p.ov}) anunciou aposentadoria no ${team.name}.`);
      }
    }
  });
  G.freeAgents = (G.freeAgents || []).filter(p => { if (Math.random() < retireChance(p)) { retiredNames.push(p.n); retiredCount++; return false; } return true; });
  if (retiredNames.length > 600) G.retiredNames = retiredNames.slice(-600);
  G.freeAgents = (G.freeAgents || []).concat(makeYoungProspects(G.era, Math.max(6, retiredCount + 2)));   // intake anual
  G.world.forEach(t => { if (!t.isUser && t.roster.length < 5) replenishTeam(t); });                        // repõe quem ficou curto
  const u = userTeam();
  u.roster.filter(p => p.contract <= 1).forEach(p => pushNews(p.contract <= 0 ? 'ruim' : 'serio', 'Contratos', `${p.n} ${p.contract <= 0 ? 'está com contrato EXPIRADO — renove já ou ele pode sair de graça.' : 'entra no último ano de contrato.'}`, `Vá à ficha do jogador › Renovar contrato para oferecer uma progressão salarial. Jogadores com contrato vencido têm valor de venda menor e podem assinar com rivais.`));
  u.roster.forEach(p => { if (p.contract <= 0) { p.frustration = clamp(p.frustration + 25); } });
}
function developPlayers() {
  const u = userTeam(); const risers = [], fallers = [];
  G.world.forEach(team => {
    const tf = team.isUser ? (1 + team.infra.treino * 0.18) : 1;
    team.roster.forEach(p => {
      p.idleMonths = 0;                         // está num time → zera a inatividade
      p.ego = clamp(Math.round(p.ego + (egoBaseline(p) - p.ego) * 0.06));   // ego volta devagar ao patamar natural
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
        if (team.isUser) { const e = { n: p.n, role: (p.roles && p.roles[0]) || '', before, ov: p.ov, age: p.age };
          if (p.ov > before) risers.push(e); else if (p.ov < before) fallers.push(e); } }
    });
  });
  const devLine = e => `${e.n}${e.role ? ` (${e.role})` : ''}: OV ${e.before} → ${e.ov} (${e.ov > e.before ? '+' : ''}${e.ov - e.before})`;
  if (u.trainMap) { const tf = 0.35 + u.infra.treino * 0.12; let gained = false;
    startingFive(u).forEach(p => { if (!p.mapAff) return; if (Math.random() < tf && (p.mapAff[u.trainMap] || 0) < 14) { p.mapAff[u.trainMap] = Math.min(14, (p.mapAff[u.trainMap] || 0) + (Math.random() < 0.65 ? 1 : 0.5)); gained = true; } });
    if (gained && Math.random() < 0.4) pushNews('serio', 'Treino', `🎯 Treino de ${u.trainMap}: o time evoluiu um pouco no mapa.`, `Foco de treino em ${u.trainMap}. A evolução é gradual e nem todo jogador responde igual — alguns têm mais facilidade que outros.`); }
  if (risers.length) pushNews('bom', 'Desenvolvimento', `📈 ${risers.length === 1 ? `${risers[0].n} deu um salto de nível` : `${risers.length} atletas do elenco evoluíram este mês`}`,
    `Relatório de desenvolvimento — evolução de nível dos atletas no último mês.\n\n${risers.map(devLine).join('\n')}\n\nO centro de treino${u.infra.treino > 0 ? ` (nível ${u.infra.treino})` : ' (não construído)'} acelera a evolução de quem ainda não chegou ao teto. Atletas abaixo da idade de pico rendem os maiores saltos — vale segurar contrato antes que valorizem.`);
  if (fallers.length) pushNews('serio', 'Desenvolvimento', `📉 ${fallers.length === 1 ? `${fallers[0].n} começa a sentir a idade` : `${fallers.length} atletas do elenco em declínio`}`,
    `Relatório de desenvolvimento — queda de nível por idade no último mês.\n\n${fallers.map(devLine).join('\n')}\n\nEstes atletas passaram da idade de declínio e começam a perder atributos mês a mês. O processo é gradual, mas irreversível — planeje a renovação do elenco e observe o mercado antes que a queda pese em quadra.`);
  // agentes livres: promessa jovem ainda evolui (mais devagar que com time); o resto enferruja parado
  (G.freeAgents || []).forEach(p => {
    p.idleMonths = (p.idleMonths || 0) + 1;
    if (p.age < p.peakAge && p.sk < p.potential) {
      const step = (p.potential - p.sk) * 0.035 * (p.growthRate || 0.7) * 0.5;   // ~½ do ritmo de quem tem time
      if (step > 0.02) p.sk = Math.min(p.potential, p.sk + step);
    } else {
      const rust = 0.3 + p.idleMonths * 0.08;                                     // sem margem / veterano: enferruja (~10 OV/ano)
      p.sk = Math.max(35, p.sk - rust);
    }
    p.attrs = deriveAttrs(p); p.ov = overall(p); p.value = valueOf(p);
  });
}
/* puxa um valor um pouco para a base, sempre em número inteiro (a fração vira chance de andar 1) */
function pullTo(v, base, rate) {
  const step = (base - v) * rate, whole = Math.trunc(step);
  return v + whole + (Math.random() < Math.abs(step - whole) ? Math.sign(step) : 0);
}
/* todo dia, em todos os times: a forma oscila, e forma e moral voltam aos poucos ao normal (sem isso, vencer virava bola de neve) */
function driftForm() {
  G.world.forEach(t => {
    t.roster.forEach(p => {
      p.form = clamp((p.form || 0) + rnd(-3, 3), -25, 25);
      if (p.tr.includes('inconsistente') && Math.random() < .15) p.form = clamp(p.form + rnd(-15, 15), -25, 25);
      p.form = pullTo(p.form, 0, 0.03);
    });
    t.morale = pullTo(t.morale ?? 65, 65, 0.02);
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
  aiFrustrationTick();
}
/* vontades dos jogadores nos times da IA (versão enxuta, sem modal/spam) */
function aiFrustrationTick() {
  G.world.forEach(team => {
    if (team.isUser) return;
    const five = startingFive(team);
    const avg = five.length ? five.reduce((a, p) => a + p.ov, 0) / five.length : 0;
    team.roster.forEach(p => {
      let f = 0;
      if (p.benched) f += 1.0;
      if (p.salary < p.value * 0.012) f += 0.5;
      if (p.ov > avg + 5 && (team.rank || 30) > 12) f += 0.4;          // craque preso em time fraco
      if (p.tr.includes('ego') || p.tr.includes('estrela')) f += 0.3;
      p.frustration = clamp((p.frustration || 0) + f - 0.6, 0, 100);
      if (p.frustration >= 88 && !p.wantsOut) {
        p.wantsOut = true;
        if (p.ov >= 80) pushNews('serio', 'Mercado', `📰 ${p.n} estaria insatisfeito no ${team.name} e avalia uma saída.`);
      }
    });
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
/* Patrocínio depende de ATIVIDADE COMPETITIVA: quem não joga eventos vê a receita minguar.
   Ajuste fino aqui — grace = fôlego inicial/pós-evento; fulldecay = quando bate o piso. */
const SPONSOR_GRACE_DAYS = 30;      // recém-fundado ou recém-ativo: patrocínio cheio
const SPONSOR_FULLDECAY_DAYS = 90;  // parado até aqui → patrocínio no piso (zera)
const SPONSOR_IDLE_FLOOR = 0.0;     // parado de vez = patrocínio zerado (org só queima caixa)
function lastActivity(team) {
  let d = team.lastPlayedDate || 0;
  if (team.results && team.results.length) d = Math.max(d, team.results[team.results.length - 1].day);
  return d || team.foundedDate || (G ? G.date.getTime() : 0);
}
function activityFactor(team) {
  const idle = (G.date.getTime() - lastActivity(team)) / DAY_MS;
  if (idle <= SPONSOR_GRACE_DAYS) return 1;
  const t = clamp((idle - SPONSOR_GRACE_DAYS) / (SPONSOR_FULLDECAY_DAYS - SPONSOR_GRACE_DAYS), 0, 1);
  return 1 - (1 - SPONSOR_IDLE_FLOOR) * t;
}
function sponsorIncome(team) {
  const rank = team.rank || 30;
  const base = team.rep * 1800 + Math.max(0, (25 - rank)) * 6000 + team.infra.midia * 20000;
  return Math.round(base * activityFactor(team));
}
function decayInactive() {
  // Com a janela móvel, resultados antigos desbotam sozinhos (peso de recência) e somem após 365d.
  // Aqui só alertamos o usuário sobre inatividade prolongada.
  const u = userTeam(); const idle = (G.date.getTime() - (u.lastPlayedDate || G.date.getTime())) / DAY_MS;
  if (idle > 120 && idle < 160) pushNews('ruim', 'Ranking', `⏳ ${u.name} está há ${Math.round(idle)} dias sem competir — seus pontos antigos estão desbotando e expiram após 1 ano. Jogue torneios para não despencar no ranking.`);
  recalcRanking();
}
/* Ledger de caixa do usuário: cada movimentação de dinheiro vira uma linha, consultável na aba Financeiro.
   Categorias: patrocinio, premiacao, folha, staff, multa, transferencia, rescisao, infra, diretoria. */
function recordFinance(dir, cat, amount, note) {
  if (!G) return;
  const amt = Math.round(Math.abs(amount || 0));
  if (!amt) return;
  (G.finance = G.finance || []).push({
    day: G.date.getTime(), date: fmtDate(G.date),
    ym: G.date.getFullYear() * 12 + G.date.getMonth(),
    dir, cat, amount: amt, note: note || '',
  });
  if (G.finance.length > 600) G.finance = G.finance.slice(-600);   // ~ vários anos de histórico; save enxuto
}
/* divide a premiação de um evento: jogadores levam sua % de PREMIAÇÃO (teto coletivo 60%); do que sobra p/ a org,
   jogadores com % de LUCRO levam sua fatia (teto 40%). Rastreia ganhos por jogador e acumula totais. Retorna o líquido da org. */
function distributePrize(u, prize, tName, label) {
  const rawPrizePct = u.roster.reduce((a, p) => a + (p.prizeShare || 0), 0);
  const prizePct = Math.min(rawPrizePct, 60);
  const prizeScale = rawPrizePct > 0 ? prizePct / rawPrizePct : 0;          // proporcional se estourar o teto
  const playersPrize = Math.round(prize * prizePct / 100);
  const orgGross = prize - playersPrize;
  const rawProfitPct = u.roster.reduce((a, p) => a + (p.profitShare || 0), 0);
  const profitPct = Math.min(rawProfitPct, 40);
  const profitScale = rawProfitPct > 0 ? profitPct / rawProfitPct : 0;
  const playersProfit = Math.round(orgGross * profitPct / 100);
  const net = orgGross - playersProfit;
  u.budget += net;
  recordFinance('in', 'premiacao', net, `Premiação · ${tName} (${label})`);
  u.prizeGross = (u.prizeGross || 0) + prize;
  u.prizePlayersPaid = (u.prizePlayersPaid || 0) + playersPrize;
  u.prizeProfitPaid = (u.prizeProfitPaid || 0) + playersProfit;
  u.prizeOrgNet = (u.prizeOrgNet || 0) + net;
  u.roster.forEach(p => {
    const pr = Math.round(prize * (p.prizeShare || 0) / 100 * prizeScale);
    const pf = Math.round(orgGross * (p.profitShare || 0) / 100 * profitScale);
    if (pr) p.earnPrize = (p.earnPrize || 0) + pr;
    if (pf) p.earnProfit = (p.earnProfit || 0) + pf;
  });
  return net;
}
/* divisão de premiação acumulada, para a aba Financeiro. */
export function prizeSplit() {
  const u = userTeam(); if (!u) return null;
  const players = (u.roster || []).map(p => ({ n: p.n, nat: p.nat, prizeShare: p.prizeShare || 0, profitShare: p.profitShare || 0, earnPrize: p.earnPrize || 0, earnProfit: p.earnProfit || 0 }))
    .sort((a, b) => (b.earnPrize + b.earnProfit) - (a.earnPrize + a.earnProfit));
  return { gross: u.prizeGross || 0, orgNet: u.prizeOrgNet || 0, playersPrize: u.prizePlayersPaid || 0, playersProfit: u.prizeProfitPaid || 0, players, hasProfit: players.some(p => p.profitShare > 0) };
}
function monthlyFinance() {
  recalcRanking();
  decayInactive();
  tickInfra();                                                                  // obras + desgaste de infra
  G.world.forEach(t => { if (t.history && t.history.length > 40) t.history = t.history.slice(-40); });   // cap do histórico (save enxuto)
  G.world.forEach(t => { if (!t.isUser) {
    const wages = t.roster.reduce((a, p) => a + p.salary, 0);
    const income = sponsorIncome(t);
    // folha a 100% + overhead que escala com porte (metade da receita) + fixo: estanca a inflação; permite vermelho c/ piso
    t.budget = Math.max(-3000000, t.budget + income - Math.round(wages * 1.4) - Math.round(income * 0.5) - 15000);
  } });
  const u = userTeam();
  const { payroll: wages, staff: staffCost } = fixedCosts(u);
  u.budget -= (wages + staffCost);
  recordFinance('out', 'folha', wages, 'Folha salarial do elenco');
  recordFinance('out', 'staff', staffCost, 'Staff & operação');
  const paid = tickSponsors(u);          // paga as cotas anuais vencidas e renova/repõe contratos
  fillSponsorGaps(u);                    // a diretoria busca reposição para vagas de patrocínio
  const net = paid - wages - staffCost;
  pushNews(net >= 0 ? 'bom' : 'ruim', 'Financeiro', `${net >= 0 ? `💰 Mês no azul: +${fmtMoney(net)} no caixa` : `🔻 Mês no vermelho: ${fmtMoney(net)} no caixa`}`,
    `Balanço mensal da organização — ${DAYS[G.date.getDay()]}, ${fmtDate(G.date)}.\n\nFolha salarial (jogadores): -${fmtMoney(wages)}\nStaff & operação: -${fmtMoney(staffCost)}${paid > 0 ? `\nCotas de patrocínio recebidas: +${fmtMoney(paid)}` : `\nCotas de patrocínio recebidas: —`}\nResultado do mês: ${net >= 0 ? '+' : ''}${fmtMoney(net)}\nCaixa após o fechamento: ${fmtMoney(u.budget)}\n\nLembre-se: patrocínios são pagos em cotas ANUAIS, então a maioria dos meses fecha no vermelho e as cotas (+ premiações) puxam para o azul. Acompanhe os contratos e as demandas de cada patrocinador na aba Financeiro.`);
  if (u.budget < -150000) pushNews('ruim', 'Diretoria', `⚠️ Caixa no vermelho!`, `A diretoria está pressionando por cortes ou venda de jogadores. Vender um atleta valorizado ou cortar salários resolve o rombo.`);
}

/* ---- Aba Financeiro: resumo do passado + projeção do futuro (não muta estado) ---- */
function financeMonthLabel(ym) { const y = Math.floor(ym / 12), m = ((ym % 12) + 12) % 12; return `${MONTHS[m]}/${String(y).slice(2)}`; }
/* Custos fixos mensais do usuário (folha + staff) — fonte única usada pelo fechamento e pela projeção. */
function fixedCosts(u) {
  const payroll = u.roster.reduce((a, p) => a + (p.salary || 0), 0) + 10000 * (1 + u.infra.midia);
  const staff = (u.infra.psico + u.infra.nutri + u.infra.analista + u.infra.fisio) * 9000 + 15000;
  return { payroll: Math.round(payroll), staff: Math.round(staff) };
}
/* Custos recorrentes + média mensal de patrocínio (cotas anuais / 12), para os cartões da aba Financeiro. */
function recurringFinance(u) {
  const { payroll, staff } = fixedCosts(u);
  const sponsorAnnual = sponsorList(u).reduce((a, s) => a + s.annual, 0);
  return { payroll, staff, sponsorAnnual, sponsor: Math.round(sponsorAnnual / 12) };
}
/* Resumo dos últimos `back` meses (inclui o mês corrente), agregado por categoria. */
export function financePast(back = 6) {
  const u = userTeam(); if (!u) return [];
  const cur = G.date.getFullYear() * 12 + G.date.getMonth();
  const out = [];
  for (let i = back - 1; i >= 0; i--) {
    const ym = cur - i;
    const rows = (G.finance || []).filter(f => f.ym === ym);
    const cats = {}; let inflow = 0, outflow = 0;
    rows.forEach(f => {
      const signed = f.dir === 'in' ? f.amount : -f.amount;
      cats[f.cat] = (cats[f.cat] || 0) + signed;
      if (f.dir === 'in') inflow += f.amount; else outflow += f.amount;
    });
    out.push({ ym, label: financeMonthLabel(ym), current: ym === cur, inflow, outflow, net: inflow - outflow, cats, count: rows.length });
  }
  return out;
}
/* Colocação esperada num evento a partir do rank atual — heurística honesta p/ estimar premiação futura. */
function expectedPlacement(rank) { return rank <= 2 ? 2 : rank <= 6 ? 4 : rank <= 12 ? 8 : 16; }
/* Projeção de fluxo de caixa dos próximos `months` meses. Recorrentes assumem atividade competitiva
   contínua; premiação é ESTIMATIVA baseada no rank atual vs. o field provável de cada evento. */
export function financeForecast(months = 6) {
  const u = userTeam();
  const rec = u ? recurringFinance(u) : { payroll: 0, staff: 0, sponsor: 0, sponsorAnnual: 0 };
  if (!u) return { months: [], startCash: 0, ...rec };
  const cur = G.date.getFullYear() * 12 + G.date.getMonth();
  const today = stripTime(G.date);
  // torneios futuros para os quais a org é elegível (por rank) ou já convidada/no field
  const upcoming = (G.calendar || []).filter(t =>
    t.date >= today && !G.nextTournamentDone.has(eventKey(t)) &&
    (u.rank <= (t.minRank || 99) || userParticipates(t)));
  const out = []; let cash = u.budget;
  for (let i = 0; i < months; i++) {
    const ym = cur + i, y = Math.floor(ym / 12), m = ((ym % 12) + 12) % 12;
    const evs = upcoming.filter(t => t.date.getFullYear() === y && t.date.getMonth() === m);
    let prizeEst = 0; const prizeEvents = [];
    evs.forEach(t => { const est = placementPrize(t, expectedPlacement(u.rank));
      prizeEst += est; prizeEvents.push({ name: t.name, tier: t.tier, prize: t.prize, est }); });
    // cotas de patrocínio caem em meses específicos (aniversário do contrato); projeta assumindo renovação
    let sponsor = 0; const sponsorEvents = [];
    sponsorList(u).forEach(s => { const due = Math.max(s.nextPayYM, cur); if (ym >= due && (ym - due) % 12 === 0) { sponsor += s.annual; sponsorEvents.push({ name: s.name, tier: s.tier, annual: s.annual }); } });   // cota vencida (nextPayYM<cur) cai no mês corrente
    // o mês corrente já fechou (folha/staff já refletidos no caixa); cotas vencidas já pagas → nextPayYM > cur
    const closes = i > 0;
    const payroll = closes ? rec.payroll : 0;
    const staff = closes ? rec.staff : 0;
    const net = sponsor + prizeEst - payroll - staff;
    cash += net;
    out.push({ ym, label: financeMonthLabel(ym), current: i === 0, sponsor, sponsorEvents, payroll, staff, prizeEst, prizeEvents, net, endCash: cash });
  }
  return { months: out, startCash: u.budget, ...rec };
}

/* ================= PATROCÍNIOS (contratos anuais, gestão da diretoria) ================= */
/* Marcas reais do cenário de CS. `pull` = porte da marca (multiplica o valor da cota). */
const MASTER_SPONSORS = [
  { n: 'Betway', cat: 'aposta', pull: 1.12 }, { n: 'GG.BET', cat: 'aposta', pull: 1.02 }, { n: '1xBet', cat: 'aposta', pull: 1.05 },
  { n: 'Stake', cat: 'aposta', pull: 1.15 }, { n: 'Betano', cat: 'aposta', pull: 1.08 }, { n: 'Rivalry', cat: 'aposta', pull: 0.96 },
  { n: 'Pinnacle', cat: 'aposta', pull: 0.98 }, { n: 'Red Bull', cat: 'energia', pull: 1.18 }, { n: 'Monster Energy', cat: 'energia', pull: 1.1 },
  { n: 'Intel', cat: 'tech', pull: 1.2 }, { n: 'HyperX', cat: 'periférico', pull: 1.0 }, { n: 'Logitech G', cat: 'periférico', pull: 1.06 },
  { n: 'ASUS ROG', cat: 'tech', pull: 1.08 }, { n: 'BMW', cat: 'automotivo', pull: 1.16 }, { n: 'Mercedes-AMG', cat: 'automotivo', pull: 1.14 },
  { n: 'Vodafone', cat: 'telecom', pull: 1.04 }, { n: 'Mastercard', cat: 'financeiro', pull: 1.12 }, { n: 'Puma', cat: 'vestuário', pull: 1.0 },
];
const MINOR_SPONSORS = [
  { n: 'SteelSeries', cat: 'periférico', pull: 0.9 }, { n: 'Corsair', cat: 'periférico', pull: 0.9 }, { n: 'Razer', cat: 'periférico', pull: 0.95 },
  { n: 'Secretlab', cat: 'cadeira', pull: 0.85 }, { n: 'Noblechairs', cat: 'cadeira', pull: 0.78 }, { n: 'Turtle Beach', cat: 'periférico', pull: 0.7 },
  { n: 'Zowie by BenQ', cat: 'periférico', pull: 0.82 }, { n: 'MSI', cat: 'tech', pull: 0.88 }, { n: 'Gigabyte', cat: 'tech', pull: 0.84 },
  { n: 'G FUEL', cat: 'energia', pull: 0.72 }, { n: 'Grubhub', cat: 'alimentação', pull: 0.75 }, { n: 'Aim Lab', cat: 'software', pull: 0.68 },
  { n: 'DXRacer', cat: 'cadeira', pull: 0.7 }, { n: 'Alienware', cat: 'tech', pull: 0.92 }, { n: 'Lenovo Legion', cat: 'tech', pull: 0.86 },
  { n: 'Predator', cat: 'tech', pull: 0.8 }, { n: 'JBL', cat: 'áudio', pull: 0.76 }, { n: 'Philips', cat: 'monitor', pull: 0.74 },
  { n: 'Bitskins', cat: 'cripto', pull: 0.72 }, { n: 'DMarket', cat: 'cripto', pull: 0.7 }, { n: 'Sportsbet.io', cat: 'aposta', pull: 0.82 },
  { n: 'Parimatch', cat: 'aposta', pull: 0.84 }, { n: 'Melbet', cat: 'aposta', pull: 0.76 }, { n: 'Betcity', cat: 'aposta', pull: 0.72 },
];
function sponsorList(u) { const s = u.sponsors; return s ? [s.master, ...(s.minors || [])].filter(Boolean) : []; }
function starCount(u) { return (u.roster || []).filter(p => p.ov >= 78).length; }
function topOv(u) { return (u.roster || []).length ? Math.max(...u.roster.map(p => p.ov)) : 50; }
/* momento da equipe: moral + colocações recentes (bom desempenho valoriza as cotas). */
function teamMomentum(u) {
  let form = 0; (u.history || []).slice(-4).forEach(h => { const pos = h.finalPos || (h.dnp ? 20 : 16); form += pos <= 1 ? 3 : pos <= 2 ? 2 : pos <= 4 ? 1 : pos <= 8 ? 0 : -1.5; });
  return clamp(0.85 + ((u.morale || 60) - 60) / 120 + form * 0.05, 0.55, 1.45);
}
/* valor anual base do patrocínio master, a partir de reputação, ranking, estrelas e momento. */
function sponsorMasterBase(u) {
  const rankF = clamp((31 - (u.rank || 30)) / 30, 0.03, 1);
  const v = 150000 + (u.rep || 40) * 5000 + rankF * 550000 + starCount(u) * 90000 + Math.max(0, topOv(u) - 78) * 15000;
  return Math.max(120000, Math.round(v * teamMomentum(u) / 10000) * 10000);
}
const MINOR_SLOT_FACTOR = [0.32, 0.24, 0.18, 0.13];   // cotas menores decrescentes por slot (até 4 menores)
/* apelo comercial da org: quantos patrocinadores MENORES ela sustenta (0–4, além do master obrigatório).
   Depende de ranking, reputação, estrelas do elenco, momento da equipe e participação em eventos. */
function sponsorAppeal(u) {
  const rankF = clamp((31 - (u.rank || 30)) / 30, 0, 1);
  const repF = clamp(((u.rep || 40) - 40) / 50, 0, 1);
  const activity = activityFactor(u);                     // quem não compete perde apelo comercial
  return (rankF * 2.2 + repF * 1.4 + starCount(u) * 0.5 + (teamMomentum(u) - 1) * 1.5) * (0.6 + 0.4 * activity);
}
function sponsorTargetMinors(u) { return clamp(Math.round(sponsorAppeal(u)), 0, 4); }   // total = 1 master + 0–4 = 1–5

/* ---- DEMANDAS: cada patrocinador tem uma vontade/interesse próprio (metas distintas) ----
   Cumprir só mantém o patrocinador satisfeito (sem bônus); falhar acumula strikes → aviso → rescisão. */
const SPONSOR_DEMAND_TOL = 2;   // falhas na demanda que levam à rescisão (falha 1 = aviso, falha 2 = rescisão)
const DEMAND_COUNTRIES = ['br', 'ru', 'ua', 'dk', 'se', 'fr', 'us', 'fi', 'pl', 'de', 'tr'];
/* pools de demanda por CATEGORIA da marca — aposta/energia querem visibilidade; tech/periférico querem estrela; etc. */
const DEMAND_BY_CAT = {
  aposta: ['major', 'placement', 'activity'], energia: ['major', 'activity', 'placement'],
  telecom: ['major', 'placement'], financeiro: ['placement', 'major'], automotivo: ['placement', 'major'],
  'vestuário': ['placement', 'signCountry'], tech: ['keepPlayer', 'signOv', 'placement'],
  'periférico': ['keepPlayer', 'signOv'], cadeira: ['signOv', 'activity'], monitor: ['signOv', 'activity'],
  'áudio': ['activity', 'keepPlayer'], software: ['activity', 'signOv'], cripto: ['activity', 'signOv'],
  'alimentação': ['activity', 'signCountry'],
};
/* cria a demanda de um patrocinador conforme a categoria da marca, o tier e o nível atual da org. */
function makeSponsorDemand(u, cat, tier, ym) {
  const yr = Math.floor(ym / 12);
  const star = (u.roster || []).slice().sort((a, b) => b.ov - a.ov)[0];
  const rank = u.rank || 30;
  const kind = pick(DEMAND_BY_CAT[cat] || ['placement', 'activity']);
  const d = { kind, done: false, status: 'ok' };
  if (kind === 'placement') {
    let target = rank <= 4 ? 1 : rank <= 8 ? 2 : rank <= 14 ? 4 : rank <= 20 ? 8 : 16;
    if (tier === 'minor') target = Math.min(16, target <= 2 ? 4 : target * 2);   // menores cobram menos
    d.target = target;
    d.label = `Exige ${({ 1: 'ser campeão', 2: 'chegar à final', 4: 'chegar ao Top 4', 8: 'chegar aos playoffs', 16: 'disputar a temporada' }[target])} na temporada`;
  } else if (kind === 'major') {
    d.label = 'Exige disputar os Majors';
  } else if (kind === 'activity') {
    d.minEvents = clamp(tier === 'master' ? rnd(6, 9) : rnd(4, 6), 3, 10);
    d.label = `Exige disputar ${d.minEvents}+ eventos por temporada`;
  } else if (kind === 'signCountry') {
    d.country = pick(DEMAND_COUNTRIES); d.deadline = (yr + rnd(1, 2)) * 12 + 11;
    d.label = `Exige um jogador ${flag(d.country)} no elenco até ${Math.floor(d.deadline / 12)}`;
  } else if (kind === 'signOv') {
    d.ov = clamp(Math.round(topOv(u) + rnd(1, 4)), 74, 90); d.deadline = (yr + rnd(1, 2)) * 12 + 11;
    d.label = `Exige um jogador OV ${d.ov}+ no elenco até ${Math.floor(d.deadline / 12)}`;
  } else if (kind === 'keepPlayer') {
    if (star) { d.playerId = star.id; d.playerName = star.n; d.label = `Exige manter ${star.n} no elenco`; }
    else { d.kind = 'activity'; d.minEvents = 5; d.label = 'Exige disputar 5+ eventos por temporada'; }
  }
  return d;
}
/* cumprir a demanda: só alivia a insatisfação (sem bônus, por decisão de design). */
function meetDemand(sp) { sp.strikes = Math.max(0, (sp.strikes || 0) - 1); sp.warned = false; if (sp.demand && sp.demand.status !== 'cumprida') sp.demand.status = 'ok'; }
/* falhar a demanda: acumula strike; PRIMEIRO avisa, e só rescinde se persistir (garante aviso→rescisão). */
function failDemand(u, sp, reason) {
  if (!sp) return;
  sp.strikes = (sp.strikes || 0) + 1;
  if (sp.demand) sp.demand.status = 'risk';
  if (sp.strikes >= sp.tolerance && sp.warned) { terminateSponsor(u, sp, reason || (sp.demand && sp.demand.label)); }
  else if (sp.strikes >= sp.tolerance - 1 && !sp.warned) {
    sp.warned = true; sp.strikes = Math.min(sp.strikes, sp.tolerance - 1);
    pushNews('serio', 'Patrocínio', `⚠️ ${sp.name} insatisfeito — ${(sp.demand ? sp.demand.label : 'demanda não cumprida').replace(/^Exige /, 'exigia ')}.`,
      `${sp.name} acionou o alerta da cláusula de desempenho: se a demanda não for cumprida, o contrato pode ser rescindido (pagando só ${Math.round((sp.buyoutPct || 0.4) * 100)}% do restante).`);
  }
}
/* cota anual de um contrato, a partir do momento atual da org — fonte única p/ assinatura e renovação. */
function sponsorAnnual(u, tier, brand, slotIdx) {
  const base = sponsorMasterBase(u);
  const f = MINOR_SLOT_FACTOR[clamp(slotIdx, 0, MINOR_SLOT_FACTOR.length - 1)];
  const raw = tier === 'master' ? base * brand.pull : base * f * brand.pull;
  return Math.max(30000, Math.round(raw / 10000) * 10000);
}
function makeSponsorContract(u, tier, brand, slotIdx, ym, offset, years) {
  return {
    id: hash(brand.n + tier + ym + slotIdx), name: brand.n, cat: brand.cat, tier,
    annual: sponsorAnnual(u, tier, brand, slotIdx),
    years, yearsLeft: years, signedYM: ym, nextPayYM: ym + offset,
    strikes: 0, warned: false, tolerance: SPONSOR_DEMAND_TOL,
    demand: makeSponsorDemand(u, brand.cat, tier, ym),                       // vontade/interesse próprio deste patrocinador
    buyoutPct: Math.round((0.3 + Math.random() * 0.2) * 100) / 100,   // paga 30–50% do restante ao rescindir
  };
}
function usedSponsorNames(u) { return new Set(sponsorList(u).map(s => s.name)); }
function pickBrand(poolArr, used) { const opts = poolArr.filter(b => !used.has(b.n)); return opts.length ? pick(opts) : null; }
/* semeia a carteira de patrocínios no início do jogo (contratos escalonados por mês de aniversário). */
function seedSponsors(u) {
  const ym = (G ? G.date : new Date(u.foundedDate || Date.now())).getFullYear
    ? (G ? G.date.getFullYear() * 12 + G.date.getMonth() : 0) : 0;
  u.sponsors = { master: null, minors: [] };
  const used = new Set();
  const mb = pickBrand(MASTER_SPONSORS, used); if (mb) { used.add(mb.n); u.sponsors.master = makeSponsorContract(u, 'master', mb, 0, ym, rnd(1, 4), rnd(2, 5)); }
  const nMinor = sponsorTargetMinors(u);
  for (let i = 0; i < nMinor; i++) { const b = pickBrand(MINOR_SPONSORS, used); if (!b) break; used.add(b.n); u.sponsors.minors.push(makeSponsorContract(u, 'minor', b, i, ym, ((i * 2 + 3) % 12) + 1, rnd(1, 5))); }
}
/* paga as cotas vencidas no mês e renova contratos que chegaram ao fim. Retorna o total pago. */
function tickSponsors(u) {
  if (!u.sponsors) seedSponsors(u);
  const ym = G.date.getFullYear() * 12 + G.date.getMonth();
  // atividade competitiva: quem fica parado vê a cota MINGUAR (patrocínio paga por exposição). Ativo = 1.0, parado ~90d = piso 0.35.
  const actMul = 0.35 + 0.65 * activityFactor(u);
  let paid = 0;
  sponsorList(u).forEach(sp => {
    while (sp.nextPayYM <= ym && sp.yearsLeft > 0) {
      const pay = Math.round(sp.annual * actMul);
      u.budget += pay; paid += pay;
      recordFinance('in', 'patrocinio', pay, `Cota anual · ${sp.name}${sp.tier === 'master' ? ' (master)' : ''}${actMul < 0.9 ? ` (${Math.round(actMul * 100)}% — inatividade)` : ''}`);
      sp.yearsLeft -= 1; sp.nextPayYM += 12;
      if (sp.yearsLeft <= 0) {
        // se a org encolheu (menos apelo), deixa um contrato menor expirar em vez de renovar
        if (sp.tier === 'minor' && u.sponsors.minors.length > sponsorTargetMinors(u)) {
          u.sponsors.minors = u.sponsors.minors.filter(x => x !== sp);
          pushNews('serio', 'Patrocínio', `📉 ${sp.name} não renovou o contrato — a carteira de patrocínios encolheu.`);
        } else renewSponsor(u, sp);
      }
    }
  });
  return paid;
}
/* renova (mesmo ou novo patrocinador) ao fim do contrato — valor recalculado pelo momento atual da org. */
function renewSponsor(u, sp) {
  const used = usedSponsorNames(u); used.delete(sp.name);
  const pool = sp.tier === 'master' ? MASTER_SPONSORS : MINOR_SPONSORS;
  const slotIdx = sp.tier === 'master' ? 0 : Math.max(0, (u.sponsors.minors || []).indexOf(sp));
  const keep = Math.random() < 0.6;
  const brand = keep ? (pool.find(b => b.n === sp.name) || pool[0]) : (pickBrand(pool, used) || pool.find(b => b.n === sp.name));
  const oldAnnual = sp.annual;
  sp.name = brand.n; sp.cat = brand.cat;
  sp.annual = sponsorAnnual(u, sp.tier, brand, slotIdx);
  sp.years = rnd(1, 5); sp.yearsLeft = sp.years; sp.strikes = 0; sp.warned = false;
  sp.tolerance = SPONSOR_DEMAND_TOL;
  sp.demand = makeSponsorDemand(u, brand.cat, sp.tier, G.date.getFullYear() * 12 + G.date.getMonth());   // renova com uma nova demanda
  sp.buyoutPct = Math.round((0.3 + Math.random() * 0.2) * 100) / 100;
  const dir = sp.annual >= oldAnnual ? '↑' : '↓';
  pushNews(sp.annual >= oldAnnual ? 'bom' : 'serio', 'Patrocínio',
    `🤝 ${keep ? `Renovação com ${sp.name}` : `Novo patrocinador ${sp.tier === 'master' ? 'master' : ''}: ${sp.name}`} · ${fmtMoney(sp.annual)}/ano por ${sp.years} ano(s) ${dir}`,
    `A diretoria ${keep ? 'renovou' : 'fechou um novo contrato'} de patrocínio ${sp.tier === 'master' ? 'MASTER (cota principal de camisa/naming)' : 'secundário'} com ${sp.name}.\nCota anual: ${fmtMoney(sp.annual)} (antes ${fmtMoney(oldAnnual)}).\nDuração: ${sp.years} ano(s).\n\nO valor das cotas acompanha o desempenho: ranking, estrelas no elenco e momento da equipe puxam para cima.`);
}
/* a diretoria busca reposição para vagas de patrocínio (após rescisão ou crescimento da org). */
function fillSponsorGaps(u) {
  if (!u.sponsors) return;
  const ym = G.date.getFullYear() * 12 + G.date.getMonth();
  if (!u.sponsors.master && Math.random() < 0.5) {
    const b = pickBrand(MASTER_SPONSORS, usedSponsorNames(u));
    if (b) { u.sponsors.master = makeSponsorContract(u, 'master', b, 0, ym, rnd(1, 3), rnd(1, 4));
      pushNews('bom', 'Patrocínio', `🤝 Novo patrocinador master: ${b.n} · ${fmtMoney(u.sponsors.master.annual)}/ano.`); }
  }
  const target = sponsorTargetMinors(u);
  if ((u.sponsors.minors || []).length < target && Math.random() < 0.4) {
    const idx = u.sponsors.minors.length; const b = pickBrand(MINOR_SPONSORS, usedSponsorNames(u));
    if (b) { const c = makeSponsorContract(u, 'minor', b, idx, ym, rnd(1, 6), rnd(1, 5)); u.sponsors.minors.push(c);
      pushNews('serio', 'Patrocínio', `🤝 Novo patrocinador: ${b.n} · ${fmtMoney(c.annual)}/ano.`); }
  }
}
/* rescisão de UM patrocinador por demanda não cumprida — paga só a fração de buyout do restante. */
function terminateSponsor(u, sp, reason) {
  const remaining = sp.annual * Math.max(0, sp.yearsLeft);
  const payout = Math.round(remaining * sp.buyoutPct / 1000) * 1000;
  if (payout > 0) { u.budget += payout; recordFinance('in', 'patrocinio', payout, `Rescisão ${sp.name} (${Math.round(sp.buyoutPct * 100)}% do restante)`); }
  u.morale = clamp((u.morale || 60) - 4);
  if (sp.tier === 'master') u.sponsors.master = null; else u.sponsors.minors = u.sponsors.minors.filter(x => x !== sp);
  const motivo = reason ? String(reason).replace(/^Exige /, '').replace(/^exigia /, '') : 'demanda não cumprida';
  pushNews('ruim', 'Patrocínio', `❌ ${sp.name} rescindiu o contrato.`,
    `Cláusula de desempenho acionada: ${sp.name} encerrou o patrocínio ${sp.tier === 'master' ? 'MASTER' : 'secundário'} antes do prazo porque a demanda não foi cumprida (${motivo}).\nPagou apenas ${Math.round(sp.buyoutPct * 100)}% do que faltava do contrato: ${fmtMoney(payout)}.\nVocê perde a receita anual de ${fmtMoney(sp.annual)}.\n\nA diretoria buscará um novo patrocinador — mas, vindo de uma má fase, a nova cota tende a ser menor.`);
}
/* chamado ao fim de cada torneio do usuário: atualiza os trackers da temporada e avalia demandas de MAJOR. */
function onSponsorTournament(u, placement, at) {
  if (!u.sponsors) return;
  u.seasonEvents = (u.seasonEvents || 0) + 1;
  if (placement) u.seasonBestPlace = Math.min(u.seasonBestPlace == null ? 99 : u.seasonBestPlace, placement);
  const isMajor = !!(at && (at.major || (at.t && at.t.major)));
  if (isMajor) sponsorList(u).slice().forEach(sp => {
    if (sp.demand && sp.demand.kind === 'major') {
      if (placement) { meetDemand(sp); sp.demand.status = 'cumprida'; }
      else failDemand(u, sp, 'exigia disputar os Majors');
    }
  });
}
/* fim de temporada (virada de ano): avalia as demandas de temporada/elenco de cada patrocinador e zera trackers. */
function evaluateSponsorSeasonEnd(u) {
  if (!u.sponsors) return;
  const ym = G.date.getFullYear() * 12 + G.date.getMonth();
  const best = u.seasonBestPlace == null ? 99 : u.seasonBestPlace;
  sponsorList(u).slice().forEach(sp => {
    const d = sp.demand; if (!d) return;
    if (d.kind === 'placement') { if (best <= d.target) { meetDemand(sp); d.status = 'cumprida'; } else failDemand(u, sp, d.label); }
    else if (d.kind === 'activity') { if ((u.seasonEvents || 0) >= d.minEvents) { meetDemand(sp); d.status = 'cumprida'; } else failDemand(u, sp, d.label); }
    else if (d.kind === 'signCountry') { if ((u.roster || []).some(p => p.nat === d.country)) { meetDemand(sp); d.done = true; d.status = 'cumprida'; } else if (ym >= d.deadline) { failDemand(u, sp, d.label); d.deadline += 12; } else d.status = 'pendente'; }
    else if (d.kind === 'signOv') { if (topOv(u) >= d.ov) { meetDemand(sp); d.done = true; d.status = 'cumprida'; } else if (ym >= d.deadline) { failDemand(u, sp, d.label); d.deadline += 12; } else d.status = 'pendente'; }
    else if (d.kind === 'keepPlayer') { if ((u.roster || []).some(p => p.id === d.playerId)) { meetDemand(sp); d.status = 'ok'; } else failDemand(u, sp, `deixou ${d.playerName} sair`); }
    // 'major' é avaliado por Major (onSponsorTournament), não aqui
  });
  u.seasonBestPlace = 99; u.seasonEvents = 0;
}
/* status legível da satisfação do patrocinador (usado na UI). */
export function sponsorStatus(sp) {
  if ((sp.strikes || 0) >= sp.tolerance - 1) return { label: 'Insatisfeito', tone: 'red' };
  if ((sp.strikes || 0) >= 1) return { label: 'Atento', tone: 'gold' };
  return { label: 'Satisfeito', tone: 'grn' };
}
/* status da DEMANDA específica do patrocinador (usado na UI). */
export function demandStatus(sp) {
  const s = sp.demand && sp.demand.status;
  if (s === 'cumprida') return { label: 'Cumprida', tone: 'grn' };
  if (s === 'risk') return { label: 'Em risco', tone: 'red' };
  if (s === 'pendente') return { label: 'Pendente', tone: 'gold' };
  return { label: 'Em dia', tone: 'grn' };
}
/* carteira de patrocínios para a UI. */
export function sponsorPortfolio() {
  const u = userTeam(); if (!u) return { master: null, minors: [], annualTotal: 0, monthlyAvg: 0, count: 0 };
  if (!u.sponsors) seedSponsors(u);
  const list = sponsorList(u);
  const annualTotal = list.reduce((a, s) => a + s.annual, 0);
  return { master: u.sponsors.master, minors: u.sponsors.minors || [], annualTotal, monthlyAvg: Math.round(annualTotal / 12), count: list.length, targetMinors: sponsorTargetMinors(u), payMonthLabel: (ym) => financeMonthLabel(ym) };
}

/* ---------------- RANKING (janela móvel 12 meses, estilo VRS/HLTV) ---------------- */
function seedResults(rep, day) {
  const base = Math.max(20, rep || 20) * 10;
  return [
    { pts: Math.round(base * 0.5), day: day - 80 * DAY_MS },
    { pts: Math.round(base * 0.35), day: day - 200 * DAY_MS },
    { pts: Math.round(base * 0.3), day: day - 330 * DAY_MS },
  ];
}
function addTeamResult(team, pts) {
  (team.results = team.results || []).push({ pts, day: G.date.getTime() });
  if (team.results.length > 50) team.results = team.results.slice(-50);
}
/* pontos BRUTOS: soma só os resultados dos últimos 365 dias, com peso de recência (1.0 → 0.5 ao longo do ano) */
function rollingPoints(team) {
  if (!team.results || !team.results.length) return team.rawPoints || 0;
  const now = G.date.getTime(); let s = 0;
  team.results.forEach(r => { const age = (now - r.day) / DAY_MS; if (age > 365) return; s += r.pts * (1 - 0.5 * age / 365); });
  return Math.round(s);
}
function recalcRanking() {
  G.world.forEach(t => { t.rawPoints = rollingPoints(t); });
  G.world.sort((a, b) => b.rawPoints - a.rawPoints);
  const top = G.world.length ? G.world[0].rawPoints : 0;     // líder = 1000; os demais, relativos a ele
  G.world.forEach((t, i) => { t.rank = i + 1; t.points = top > 0 ? Math.round(1000 * t.rawPoints / top) : 0; });
}
/* recalcula o ranking guardando a VARIAÇÃO de posição (▲/▼) causada pelo último torneio */
function updateRanksWithDelta() {
  G.world.forEach(t => { t._preRank = t.rank || 0; });
  recalcRanking();
  G.world.forEach(t => { t.rankDelta = t._preRank ? (t._preRank - t.rank) : 0; });   // + = subiu, − = caiu
}
function qualifies(team, t) { recalcRanking(); return team.rank <= t.minRank; }
export { recalcRanking, qualifies, teamStrength, computeChemistry, startingFive, teamMapPool, teamMapStrength, teamStyleAff, effectiveOv };

/* ---------------- RANDOM EVENTS (raros: ~2/ano, muita variedade e variância) ----------------
   Agendamento: cada evento marca o próximo para daqui a ~5–9 meses (rnd 150–265 dias) → ~2/ano.
   Banco EVENTS: >70 cenários (dinheiro, vestiário, lesão/saúde, mercado, moral, imprensa, tática, easter eggs),
   muitos com 2 escolhas de desfecho distinto → bem mais de 100 possibilidades combinando jogadores e ramos. */
function scheduleNextEvent() { G.nextEventDay = G.date.getTime() + rnd(150, 300) * DAY_MS; }
const EVENT_FIRE_CHANCE = 0.7;   // nem toda janela vira evento → alguns anos ficam com 0 ou 1
function maybeRandomEvent() {
  if (G.matchToday || G.pendingEvent) return;
  const u = userTeam(); if (!u || u.roster.length < 2) return;
  const yr = G.date.getFullYear();
  if (G.eventYear !== yr) { G.eventYear = yr; G.eventsThisYear = 0; }   // reinicia a cota anual
  if (G.nextEventDay == null) { scheduleNextEvent(); return; }
  if (G.date.getTime() < G.nextEventDay) return;
  scheduleNextEvent();
  if ((G.eventsThisYear || 0) >= 2) return;                 // teto rígido de 2 por ano
  if (Math.random() >= EVENT_FIRE_CHANCE) return;           // variância: às vezes não acontece nada
  G.eventsThisYear = (G.eventsThisYear || 0) + 1;
  fireRandomEvent(u);
}
function fireRandomEvent(u) {
  const roster = u.roster;
  const p = pick(roster);
  const p2 = pick(roster.filter(x => x !== p)) || p;
  const sorted = roster.slice().sort((a, b) => b.ov - a.ov);
  const star = sorted[0] || p, weak = sorted[sorted.length - 1] || p;
  const vidro = roster.find(x => (x.tr || []).includes('vidro')) || p;
  const ctx = { u, roster, p, p2, star, weak, vidro };
  const pool = EVENTS.filter(e => !e.when || e.when(ctx));
  const total = pool.reduce((a, e) => a + (e.w || 1), 0);
  let r = Math.random() * total, chosen = pool[pool.length - 1];
  for (const e of pool) { r -= (e.w || 1); if (r <= 0) { chosen = e; break; } }
  const seed = Math.floor(Math.random() * 1e9);
  const obj = buildEvent(chosen, ctx, seed);
  // as escolhas são funções e não cabem no save: guarda a receita para remontar o evento ao carregar
  obj.src = { i: EVENTS.indexOf(chosen), seed, ids: { p: p.id, p2: p2.id, star: star.id, weak: weak.id, vidro: vidro.id } };
  if (chosen.cat === 'egg' && obj.title && !G.seenEasterEggs.includes(obj.title)) G.seenEasterEggs.push(obj.title);
  G.pendingEvent = obj;
}
/* Monta o evento com sorteio reproduzível: mesma seed + mesmos envolvidos = mesmos valores e textos. */
function buildEvent(def, ctx, seed) {
  const orig = Math.random; let obj;
  Math.random = seeded(seed);
  try { obj = def.make(ctx); } finally { Math.random = orig; }
  if (!obj.choices) obj.choices = [{ t: 'Entendido', fn: () => {} }];
  return obj;
}
/* Ao carregar: devolve as ações dos botões do evento aberto. Se não der (save antigo, versão diferente,
   jogador que saiu), descarta o evento em vez de travar a carreira. */
function restorePendingEvent() {
  const ev = G.pendingEvent; if (!ev) return;
  G.pendingEvent = null;
  const src = ev.src, def = src && EVENTS[src.i], u = userTeam();
  if (!def || !src.ids) return;
  const ctx: any = { u, roster: u.roster };
  for (const k of Object.keys(src.ids)) { ctx[k] = u.roster.find(x => x.id === src.ids[k]); if (!ctx[k]) return; }
  try {
    const obj: any = buildEvent(def, ctx, src.seed);
    if (obj.title !== ev.title) return;
    obj.src = src; G.pendingEvent = obj;
  } catch (e) {}
}
/* helpers de efeito (encurtam o banco de eventos) */
const _mo = (u, d) => u.morale = clamp((u.morale || 60) + d);
const _fo = (p, d) => p.form = clamp((p.form || 0) + d, -100, 100);
const _fr = (p, d) => p.frustration = clamp((p.frustration || 0) + d);
const _eg = (p, d) => p.ego = clamp((p.ego || 50) + d);
const _pm = (p, d) => p.morale = clamp((p.morale || 60) + d);
const _inj = (p, d) => p.injuredDays = Math.max(p.injuredDays || 0, d);
const _gain = (u, amt, note) => { u.budget += amt; recordFinance('in', 'diretoria', amt, note); };
const _spend = (u, amt, note) => { u.budget -= amt; recordFinance('out', 'diretoria', amt, note); };
const _news = (type, who, txt, detail) => pushNews(type, who, txt, detail);
const _egg = (t, tx) => ({ title: t + ' (easter egg)', text: tx });
const EVENTS = [
  /* ===== DINHEIRO (entradas e saídas pontuais, fora das cotas de patrocínio) ===== */
  { w: 3, cat: 'dinheiro', make: ({ u }) => { const a = rnd(4, 9) * 10000; return { title: '👕 Coleção de camisas esgotou', text: `A nova jersey esgotou em horas no site. A loja pede reposição em dobro.`, choices: [{ t: `Faturar (+${fmtMoney(a)})`, fn: () => { _gain(u, a, 'Venda de merchandising'); _news('bom', 'Comercial', `Merch esgotado: +${fmtMoney(a)}.`); } }] }; } },
  { w: 3, cat: 'dinheiro', make: ({ u }) => { const a = rnd(6, 14) * 10000; return { title: '🎟️ Royalties de adesivos do Major', text: `Os stickers do time no último Major renderam royalties da Valve.`, choices: [{ t: `Receber (+${fmtMoney(a)})`, fn: () => { _gain(u, a, 'Royalties de adesivos (Major)'); _news('bom', 'Comercial', `Royalties de stickers: +${fmtMoney(a)}.`); } }] }; } },
  { w: 3, cat: 'dinheiro', make: ({ u }) => { const a = rnd(3, 7) * 10000; return { title: '📺 Pico de audiência na Twitch', text: `Uma sequência de jogos empolgante disparou a audiência dos canais da org.`, choices: [{ t: `Monetizar (+${fmtMoney(a)})`, fn: () => { _gain(u, a, 'Receita de streaming/conteúdo'); _news('bom', 'Mídia', `Receita de conteúdo: +${fmtMoney(a)}.`); } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 250000, make: ({ u }) => { const a = rnd(5, 12) * 10000; return { title: '✈️ Bootcamp na Europa', text: `O coach quer um bootcamp de duas semanas antes do próximo campeonato.`, choices: [
      { t: `Bancar (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Bootcamp de preparação'); u.roster.forEach(x => _fo(x, rnd(2, 6))); _news('serio', 'Preparação', `Bootcamp realizado: forma do elenco em alta.`); } },
      { t: 'Treinar em casa (grátis)', fn: () => { _mo(u, -2); _news('evento', 'Preparação', 'Sem bootcamp desta vez.'); } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 200000, make: ({ u }) => { const a = rnd(4, 9) * 10000; return { title: '🧾 Multa da liga', text: `A organização foi multada por registrar a line-up fora do prazo.`, choices: [{ t: `Pagar (−${fmtMoney(a)})`, fn: () => { u.budget -= a; recordFinance('out', 'multa', a, 'Multa administrativa da liga'); _news('ruim', 'Liga', `Multa paga: −${fmtMoney(a)}.`); } }] }; } },
  { w: 2, cat: 'dinheiro', make: ({ u }) => { const a = rnd(2, 6) * 10000; return { title: '🎒 Bagagem extraviada', text: `Periféricos do time sumiram num voo. Precisam repor às pressas.`, choices: [
      { t: `Repor tudo (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Reposição de equipamento'); _news('serio', 'Logística', `Equipamento reposto: −${fmtMoney(a)}.`); } },
      { t: 'Pedir emprestado no evento', fn: () => { u.roster.forEach(x => _fo(x, -rnd(2, 5))); _news('evento', 'Logística', 'Jogaram com mouse emprestado — desconforto na forma.'); } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 300000, make: ({ u }) => { const a = rnd(8, 16) * 10000; return { title: '⚖️ Processo trabalhista', text: `Um ex-funcionário abriu processo. O jurídico sugere acordo.`, choices: [
      { t: `Fechar acordo (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Acordo judicial'); _news('ruim', 'Jurídico', `Acordo fechado: −${fmtMoney(a)}.`); } },
      { t: 'Ir até o fim (risco)', fn: () => { if (Math.random() < 0.5) { const b = a * 2; _spend(u, b, 'Condenação judicial'); _news('ruim', 'Jurídico', `Perdeu o processo: −${fmtMoney(b)}.`); } else { _news('bom', 'Jurídico', 'Processo arquivado — sem custo.'); } } }] }; } },
  { w: 2, cat: 'dinheiro', make: ({ u }) => { const a = rnd(3, 8) * 10000; return { title: '🤝 Ação de marca com influencer', text: `Um creator gigante topou uma collab de conteúdo com a org.`, choices: [{ t: `Fechar (+${fmtMoney(a)})`, fn: () => { _gain(u, a, 'Ação de marketing com influencer'); _mo(u, 2); _news('bom', 'Mídia', `Collab rendeu +${fmtMoney(a)} e engajamento.`); } }] }; } },
  { w: 1, cat: 'dinheiro', make: ({ u }) => { const a = rnd(10, 22) * 10000; return { title: '🪙 Airdrop de patrocinador cripto', text: `Um parceiro cripto ofereceu um bônus em tokens — voláteis.`, choices: [
      { t: 'Sacar na hora (garantido)', fn: () => { _gain(u, a, 'Bônus de parceiro cripto (sacado)'); _news('bom', 'Comercial', `Bônus sacado: +${fmtMoney(a)}.`); } },
      { t: 'Segurar (pode dobrar ou sumir)', fn: () => { if (Math.random() < 0.5) { const b = a * 2; _gain(u, b, 'Bônus cripto valorizou'); _news('bom', 'Comercial', `Token disparou: +${fmtMoney(b)}!`); } else { _news('ruim', 'Comercial', 'O token despencou — bônus virou pó.'); } } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 150000, make: ({ u }) => { const a = rnd(2, 5) * 10000; return { title: '❤️ Live beneficente', text: `A comunidade propôs uma live de caridade com a line-up.`, choices: [{ t: `Doar a arrecadação (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Doação — live beneficente'); _mo(u, 6); _news('bom', 'Comunidade', 'A torcida amou o gesto — moral em alta.'); } }] }; } },
  { w: 1, cat: 'dinheiro', make: ({ u }) => { const a = rnd(12, 25) * 10000; return { title: '🏦 Aporte relâmpago de investidor', text: `Um fundo de esports quer entrar com um cheque — mas quer cadeira no conselho.`, choices: [
      { t: `Aceitar (+${fmtMoney(a)}, mais cobrança)`, fn: () => { _gain(u, a, 'Aporte de investidor'); _mo(u, -3); _news('serio', 'Diretoria', `Aporte de ${fmtMoney(a)} — a régua de resultados subiu.`); } },
      { t: 'Recusar (manter autonomia)', fn: () => { _mo(u, 2); _news('evento', 'Diretoria', 'Você preferiu manter o controle da org.'); } }] }; } },
  { w: 2, cat: 'dinheiro', make: ({ u, star }) => { const a = rnd(3, 7) * 10000; return { title: '📈 Recorde de views num clipe', text: `Um clutch do ${star.n} viralizou e monetizou pesado.`, choices: [{ t: `Faturar (+${fmtMoney(a)})`, fn: () => { _gain(u, a, 'Receita de clipe viral'); _eg(star, 4); _news('bom', 'Mídia', `Clipe viral: +${fmtMoney(a)}.`); } }] }; } },
  { w: 1, cat: 'dinheiro', when: c => c.u.budget > 400000, make: ({ u }) => { const a = rnd(9, 18) * 10000; return { title: '🏠 Reajuste da gaming house', text: `O aluguel da gaming house subiu na renovação do contrato.`, choices: [{ t: `Renovar (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Reajuste de aluguel da sede'); _news('serio', 'Operação', `Aluguel renovado: −${fmtMoney(a)}.`); } }] }; } },
  { w: 1, cat: 'dinheiro', make: ({ u }) => { const a = rnd(4, 8) * 10000; return { title: '🎮 Cota de conteúdo com dev', text: `Uma publisher pagou por um vídeo promocional com o time.`, choices: [{ t: `Receber (+${fmtMoney(a)})`, fn: () => { _gain(u, a, 'Conteúdo patrocinado (publisher)'); _news('bom', 'Comercial', `Conteúdo pago: +${fmtMoney(a)}.`); } }] }; } },

  /* ===== DINHEIRO — gastos operacionais e imprevistos do time ===== */
  { w: 3, cat: 'dinheiro', when: c => c.u.budget > 200000, make: ({ u }) => { const a = rnd(6, 13) * 10000; return { title: '🖥️ Upgrade de setup obrigatório', text: `O circuito adotou um novo padrão de monitores/PCs. Sem atualizar, o time joga em desvantagem técnica.`, choices: [
      { t: `Comprar tudo (−${fmtMoney(a)})`, fn: () => { u.budget -= a; recordFinance('out', 'infra', a, 'Upgrade de equipamento'); u.roster.forEach(x => _fo(x, rnd(1, 3))); _news('serio', 'Operação', `Setup renovado: −${fmtMoney(a)}.`); } },
      { t: 'Adiar a compra', fn: () => { u.roster.forEach(x => _fo(x, -rnd(2, 4))); _news('evento', 'Operação', 'Jogaram com o setup antigo — desconforto na forma.'); } }] }; } },
  { w: 3, cat: 'dinheiro', when: c => c.u.budget > 250000, make: ({ u }) => { const a = rnd(7, 15) * 10000; return { title: '🧾 Acerto fiscal', text: `A contabilidade achou impostos em atraso que precisam ser regularizados.`, choices: [{ t: `Regularizar (−${fmtMoney(a)})`, fn: () => { u.budget -= a; recordFinance('out', 'multa', a, 'Acerto fiscal / impostos'); _news('ruim', 'Jurídico', `Impostos regularizados: −${fmtMoney(a)}.`); } }] }; } },
  { w: 2, cat: 'dinheiro', make: ({ u, p }) => { const a = rnd(3, 7) * 10000; return { title: '🚑 Emergência médica em viagem', text: `${p.n} passou mal num evento no exterior e precisou de atendimento particular.`, choices: [{ t: `Cobrir os custos (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Emergência médica em viagem'); _inj(p, rnd(2, 5)); _news('serio', 'Médico', `${p.n} tratado fora: −${fmtMoney(a)}.`); } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 150000, make: ({ u }) => { const a = rnd(2, 6) * 10000; return { title: '🛂 Problema de visto', text: `Um visto atrasou e o time teve que refazer voos e hotel de última hora.`, choices: [
      { t: `Rebook às pressas (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Rebook de viagem (visto)'); _news('serio', 'Logística', `Viagem remarcada: −${fmtMoney(a)}.`); } },
      { t: 'Ir de van (30h de estrada)', fn: () => { u.roster.forEach(x => _fo(x, -rnd(3, 6))); _news('evento', 'Logística', 'Chegaram acabados da viagem de van.'); } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 200000, make: ({ u }) => { const a = rnd(5, 11) * 10000; return { title: '🏚️ Reparo na gaming house', text: `Um cano estourou e alagou parte da sede. Precisa de reforma.`, choices: [
      { t: `Reformar direito (−${fmtMoney(a)})`, fn: () => { u.budget -= a; recordFinance('out', 'infra', a, 'Reparo na sede'); _mo(u, 2); _news('serio', 'Operação', `Sede reformada: −${fmtMoney(a)}.`); } },
      { t: 'Fazer um paliativo', fn: () => { const b = Math.round(a * 0.4); u.budget -= b; recordFinance('out', 'infra', b, 'Reparo paliativo na sede'); _mo(u, -3); _news('evento', 'Operação', 'Gambiarra feita — o pessoal reclamou.'); } }] }; } },
  { w: 1, cat: 'dinheiro', when: c => c.u.budget > 200000, make: ({ u }) => { const a = rnd(6, 12) * 10000; return { title: '🔓 Vazamento de dados', text: `Contas da org foram invadidas. O jurídico exige uma auditoria de segurança.`, choices: [{ t: `Contratar auditoria (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Auditoria de segurança'); _news('ruim', 'Operação', `Segurança reforçada: −${fmtMoney(a)}.`); } }] }; } },
  { w: 2, cat: 'dinheiro', when: c => c.u.budget > 120000, make: ({ u }) => { const a = rnd(2, 5) * 10000; return { title: '🎧 Reforço pré-Major', text: `O coach quer um preparador de performance temporário para a reta final.`, choices: [
      { t: `Contratar (−${fmtMoney(a)})`, fn: () => { u.budget -= a; recordFinance('out', 'staff', a, 'Staff temporário (preparação)'); u.roster.forEach(x => _fo(x, rnd(1, 3))); _news('bom', 'Performance', 'Reforço na comissão — forma em alta.'); } },
      { t: 'Confiar no elenco atual', fn: () => { _news('evento', 'Performance', 'Sem reforço — mão na massa mesmo.'); } }] }; } },
  { w: 1, cat: 'dinheiro', when: c => c.u.budget > 200000, make: ({ u }) => { const a = rnd(4, 9) * 10000; return { title: '📦 Recall de merch', text: `Um lote de camisas veio com defeito e a loja teve que estornar os clientes.`, choices: [{ t: `Estornar e repor (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Recall de merchandising'); _news('ruim', 'Comercial', `Recall custou −${fmtMoney(a)}.`); } }] }; } },

  { w: 2, cat: 'dinheiro', when: c => c.u.sponsors && (c.u.sponsors.minors || []).length < sponsorTargetMinors(c.u), make: ({ u }) => ({ title: '🤝 Marca bate à porta', text: `Uma marca em ascensão quer patrocinar o time, de olho no seu momento.`, choices: [
      { t: 'Fechar contrato', fn: () => { const b = pickBrand(MINOR_SPONSORS, usedSponsorNames(u)); if (b) { const ym = G.date.getFullYear() * 12 + G.date.getMonth(); const c = makeSponsorContract(u, 'minor', b, u.sponsors.minors.length, ym, rnd(1, 6), rnd(2, 4)); u.sponsors.minors.push(c); _news('bom', 'Patrocínio', `Novo patrocinador: ${b.n} · ${fmtMoney(c.annual)}/ano.`); } } },
      { t: 'Recusar por ora', fn: () => { _mo(u, -1); _news('evento', 'Patrocínio', 'Você deixou a proposta na mesa.'); } }] }) },
  { w: 1, cat: 'dinheiro', when: c => c.u.sponsors && sponsorList(c.u).length > 0, make: ({ u }) => { const sp = pick(sponsorList(u)); return ({ title: '📃 Cobrança de patrocinador', text: `${sp ? sp.name : 'Um patrocinador'} cobrou publicamente: "${sp && sp.demand ? sp.demand.label.replace(/^Exige /, 'exigimos que ') : 'queremos mais resultados'}".`, choices: [
      { t: 'Prometer entregar', fn: () => { _mo(u, -1); _news('serio', 'Patrocínio', `${sp ? sp.name : 'O patrocinador'} está de olho no cumprimento da demanda.`); } },
      { t: 'Ignorar a pressão', fn: () => { failDemand(u, sp, 'cobrança pública ignorada'); _news('evento', 'Patrocínio', 'Você não deu bola pra cobrança — a insatisfação subiu.'); } }] }); } },

  /* ===== VESTIÁRIO / CONFLITOS ===== */
  { w: 3, cat: 'vestiario', make: ({ u, p, p2 }) => ({ title: '💥 Atrito no vestiário', text: `${p.n} e ${p2.n} bateram boca sobre chamadas de estratégia.`, choices: [
      { t: 'Levar pro psicólogo', fn: () => { _mo(u, u.infra.psico > 0 ? 8 : 2); _news('evento', 'Bastidores', u.infra.psico > 0 ? 'O psicólogo mediou e o clima melhorou.' : 'Sem psicólogo, foi conversa improvisada.'); } },
      { t: 'Deixar resolverem sozinhos', fn: () => { if (Math.random() < .5) { _mo(u, -7); computeChemistry(u); } else { _mo(u, 3); } _news('evento', 'Bastidores', 'Eles que se entendam...'); } }] }) },
  { w: 3, cat: 'vestiario', make: ({ u, p }) => ({ title: '🌃 Foi pra night!', text: `${p.n} foi flagrado numa balada dias antes do campeonato.`, choices: [
      { t: 'Multar e treinar dobrado', fn: () => { _fo(p, -8); _pm(p, -6); _mo(u, 4); _news('evento', 'Vestiário', `${p.n} foi multado. Disciplina restaurada.`); } },
      { t: 'Passar pano (somos família)', fn: () => { _pm(p, 8); _fr(p, -10); _mo(u, -3); if (Math.random() < .3) _fo(p, -12); _news('evento', 'Bastidores', `Você passou pano.`); } }] }) },
  { w: 2, cat: 'vestiario', make: ({ u, star }) => ({ title: '🎤 Estrela quer mais protagonismo', text: `${star.n} reclamou de não ser o foco das jogadas.`, choices: [
      { t: 'Montar sistema em torno dele', fn: () => { _eg(star, 5); _pm(star, 8); u.roster.filter(x => x !== star).forEach(x => _fr(x, 4)); _news('evento', 'Tática', `Sistema passa pelo ${star.n} — os outros que se ajustem.`); } },
      { t: 'Cortar as asas', fn: () => { _fr(star, 14); _pm(star, -6); _mo(u, 3); _news('serio', 'Vestiário', `${star.n} não gostou, mas o grupo respeitou.`); } }] }) },
  { w: 2, cat: 'vestiario', make: ({ u, weak }) => ({ title: '⏰ Sempre atrasado', text: `${weak.n} chegou atrasado ao treino pela terceira vez.`, choices: [
      { t: 'Dar bronca dura', fn: () => { _pm(weak, -4); _fo(weak, 3); _mo(u, 2); _news('evento', 'Disciplina', `${weak.n} levou bronca e caiu na real.`); } },
      { t: 'Ignorar', fn: () => { _mo(u, -4); u.roster.forEach(x => _fr(x, 2)); _news('evento', 'Bastidores', 'O grupo achou que faltou pulso.'); } }] }) },
  { w: 2, cat: 'vestiario', make: ({ u, p, p2 }) => ({ title: '📱 Subtweet polêmico', text: `${p.n} soltou uma indireta que parecia mirar ${p2.n}.`, choices: [
      { t: 'Reunião pra limpar o ar', fn: () => { _mo(u, 4); _fr(p, -6); _fr(p2, -6); _news('evento', 'Bastidores', 'Conversaram e resolveram na moral.'); } },
      { t: 'Mandar apagar e seguir', fn: () => { _pm(p, -3); _news('evento', 'Mídia', 'Tweet apagado, mas o print já corria.'); } }] }) },
  { w: 2, cat: 'vestiario', make: ({ u }) => ({ title: '🎧 Guerra de playlist', text: `Ninguém concorda com o som da sala de treino.`, choices: [
      { t: 'Cada um no seu fone', fn: () => { _mo(u, 1); _news('evento', 'Bastidores', 'Paz de fone. Cada um no seu mundo.'); } },
      { t: 'Rodízio democrático', fn: () => { _mo(u, 3); computeChemistry(u); _news('evento', 'Bastidores', 'Rodízio de playlist aproximou o grupo.'); } }] }) },
  { w: 1, cat: 'vestiario', make: ({ u, p, p2 }) => ({ title: '🃏 Guerra de trotes', text: `${p.n} encheu o quarto de ${p2.n} de copos d'água. Vingança a caminho.`, choices: [
      { t: 'Deixar rolar (é saudável)', fn: () => { _mo(u, 5); computeChemistry(u); _news('evento', 'Bastidores', 'Zoeira uniu o elenco.'); } },
      { t: 'Cortar a brincadeira', fn: () => { _mo(u, -2); _news('evento', 'Bastidores', 'Você matou o clima da resenha.'); } }] }) },
  { w: 2, cat: 'vestiario', make: ({ u }) => ({ title: '🧑‍🏫 Coach x estrela', text: `O coach e o astro discordam publicamente da abordagem tática.`, choices: [
      { t: 'Bancar o coach', fn: () => { _mo(u, u.coach && u.coach.tactic > 60 ? 5 : 1); _fr(u.roster[0], 6); _news('serio', 'Comissão', 'Você bancou a comissão técnica.'); } },
      { t: 'Bancar o jogador', fn: () => { _eg(u.roster[0], 6); _mo(u, -2); _news('serio', 'Comissão', 'O coach ficou desprestigiado.'); } }] }) },
  { w: 2, cat: 'vestiario', make: ({ weak }) => ({ title: '🪑 Reserva insatisfeito', text: `${weak.n} está frustrado no banco e cogita pedir pra sair.`, choices: [
      { t: 'Prometer mais oportunidades', fn: () => { _fr(weak, -12); _pm(weak, 6); _news('evento', 'Vestiário', `${weak.n} respirou aliviado.`); } },
      { t: 'Ser franco (é reserva mesmo)', fn: () => { _fr(weak, 10); _pm(weak, -5); _news('serio', 'Vestiário', `${weak.n} engoliu seco.`); } }] }) },
  { w: 1, cat: 'vestiario', make: ({ u, p }) => ({ title: '🥗 Treta da dieta', text: `O nutricionista cortou o lanche favorito de ${p.n} e o clima ficou tenso.`, choices: [
      { t: 'Manter a dieta', fn: () => { _fr(p, 5); if (u.infra.nutri > 0) _fo(p, 3); _news('evento', 'Performance', 'Disciplina alimentar mantida.'); } },
      { t: 'Liberar o cheat day', fn: () => { _pm(p, 5); _mo(u, 2); _news('evento', 'Bastidores', 'Cheat day aprovado — moral em alta.'); } }] }) },

  /* ===== LESÃO / SAÚDE ===== */
  { w: 3, cat: 'saude', make: ({ p }) => ({ title: '🤒 Jogador doente', text: `${p.n} acordou com febre e mal-estar.`, choices: [
      { t: 'Descansar (poupar)', fn: () => { _inj(p, rnd(3, 7)); _news('evento', 'Médico', `${p.n} de molho por alguns dias.`); } },
      { t: 'Forçar a presença', fn: () => { _fo(p, -10); _pm(p, -5); if (Math.random() < .4) _inj(p, rnd(5, 10)); _news('evento', 'Médico', `${p.n} jogou doente. Arriscado.`); } }] }) },
  { w: 3, cat: 'saude', make: ({ u, vidro }) => ({ title: '🩼 Lesão no treino', text: `${vidro.n} sentiu dores ${pick(['no pulso', 'nas costas', 'no ombro', 'no cotovelo'])}.`, choices: [
      { t: 'Tratar com o fisio', fn: () => { const d = u.infra.fisio > 0 ? rnd(4, 8) : rnd(8, 16); _inj(vidro, d); _news('evento', 'Fisio', `${vidro.n} fora ~${d} dias.${u.infra.fisio > 0 ? ' Fisio acelerou.' : ' Sem fisio, mais lento.'}`); } },
      { t: 'Ignorar e seguir', fn: () => { _inj(vidro, rnd(12, 24)); _fo(vidro, -15); _news('ruim', 'Médico', `${vidro.n} agravou a lesão.`); } }] }) },
  { w: 2, cat: 'saude', make: ({ u }) => ({ title: '🍔 Intoxicação alimentar', text: `Metade da line-up passou mal com a comida do hotel na véspera do jogo.`, choices: [
      { t: 'Poupar os afetados', fn: () => { u.roster.slice(0, 3).forEach(x => _inj(x, rnd(2, 4))); _news('serio', 'Médico', 'Alguns titulares vão desfalcar.'); } },
      { t: 'Medicar e jogar', fn: () => { u.roster.forEach(x => _fo(x, -rnd(3, 7))); _news('evento', 'Médico', 'Jogaram abatidos.'); } }] }) },
  { w: 2, cat: 'saude', make: ({ star }) => ({ title: '😵 Burnout à vista', text: `${star.n} anda exausto da rotina puxada de viagens e scrims.`, choices: [
      { t: 'Dar uma folga', fn: () => { _pm(star, 10); _fr(star, -12); _fo(star, -3); _news('evento', 'Saúde mental', `${star.n} recarregou as energias.`); } },
      { t: 'Segurar o rojão', fn: () => { _fo(star, -6); _fr(star, 8); if (Math.random() < .3) _inj(star, rnd(4, 8)); _news('serio', 'Saúde mental', `${star.n} seguiu no limite.`); } }] }) },
  { w: 1, cat: 'saude', make: ({ u, p }) => ({ title: '💤 Insônia pré-Major', text: `${p.n} não consegue dormir com a pressão do campeonato.`, choices: [
      { t: 'Rotina de sono com o psico', fn: () => { _fo(p, u.infra.psico > 0 ? 4 : 1); _pm(p, 4); _news('evento', 'Performance', 'Rotina ajustada.'); } },
      { t: 'Deixar pra lá', fn: () => { _fo(p, -5); _news('evento', 'Performance', 'Noites mal dormidas cobraram o preço.'); } }] }) },
  { w: 1, cat: 'saude', make: ({ p }) => ({ title: '🦷 Emergência no dente', text: `${p.n} teve uma dor de dente absurda antes de viajar.`, choices: [{ t: 'Resolver rápido no dentista', fn: () => { _inj(p, rnd(1, 3)); _news('evento', 'Médico', `${p.n} tratou e liberou.`); } }] }) },
  { w: 1, cat: 'saude', make: ({ p }) => ({ title: '👀 Fadiga visual', text: `${p.n} reclama de vista cansada nas sessões longas de treino.`, choices: [
      { t: 'Regular telas e pausas', fn: () => { _fo(p, 3); _news('evento', 'Performance', 'Ergonomia ajustada — forma melhora.'); } },
      { t: 'Seguir o ritmo', fn: () => { _fo(p, -3); _news('evento', 'Performance', 'Mais horas de tela, menos precisão.'); } }] }) },

  /* ===== MERCADO / CENA ===== */
  { w: 2, cat: 'mercado', make: ({ star }) => ({ title: '🕵️ Assédio ao seu craque', text: `Um top team estrangeiro sondou ${star.n} nos bastidores.`, choices: [
      { t: 'Blindar com conversa (moral)', fn: () => { _pm(star, 6); _fr(star, -6); _news('serio', 'Mercado', `${star.n} reafirmou compromisso — por ora.`); } },
      { t: 'Ignorar o assédio', fn: () => { if (Math.random() < .4) { _fr(star, 8); } _news('evento', 'Mercado', 'Você não deu bola pro assédio.'); } }] }) },
  { w: 2, cat: 'mercado', make: ({ u }) => ({ title: '💎 Joia da base aparece', text: `Um moleque de 17 anos está destruindo nas ligas amadoras e mora perto da sua sede.`, choices: [
      { t: 'Convidar pra treinar junto', fn: () => { _mo(u, 3); _news('bom', 'Base', 'A promessa vai treinar com o time — de olho no futuro.'); } },
      { t: 'Deixar pra depois', fn: () => { _news('evento', 'Base', 'Ficou pra outra janela.'); } }] }) },
  { w: 2, cat: 'mercado', make: ({ weak }) => ({ title: '📞 Proposta de empréstimo', text: `Um time de acesso quer ${weak.n} emprestado pra ganhar ritmo.`, choices: [
      { t: 'Emprestar (ele evolui)', fn: () => { _fo(weak, 4); _fr(weak, -8); _news('serio', 'Mercado', `${weak.n} vai jogar com regularidade e voltar melhor.`); } },
      { t: 'Segurar no elenco', fn: () => { _news('evento', 'Mercado', 'Você preferiu manter o plantel completo.'); } }] }) },
  { w: 1, cat: 'mercado', make: ({ u, star }) => ({ title: '📰 Vaza rumor de saída', text: `Um jornalista publicou que ${star.n} já estaria de saída — sem fonte confirmada.`, choices: [
      { t: 'Desmentir oficialmente', fn: () => { _pm(star, 3); _mo(u, 2); _news('evento', 'Mídia', 'Nota oficial acalmou a torcida.'); } },
      { t: 'Não comentar', fn: () => { _fr(star, 4); _news('evento', 'Mídia', 'O silêncio alimentou a fofoca.'); } }] }) },
  { w: 1, cat: 'mercado', make: ({ u }) => ({ title: '🔍 Analista pede reforço', text: `A comissão mapeou uma carência e sugere um alvo no mercado.`, choices: [
      { t: 'Anotar pra próxima janela', fn: () => { _mo(u, 1); _news('evento', 'Scouting', 'Alvo mapeado para a janela.'); } }] }) },
  { w: 1, cat: 'mercado', make: ({ star }) => ({ title: '🎖️ Lenda elogia seu jogador', text: `Um ídolo aposentado rasgou elogios ao ${star.n} num podcast.`, choices: [{ t: 'Que orgulho', fn: () => { _pm(star, 6); _eg(star, 4); _news('bom', 'Cena', `${star.n} ganhou moral com o elogio.`); } }] }) },

  /* ===== MORAL / MOMENTO ===== */
  { w: 2, cat: 'moral', when: c => c.u.budget > 120000, make: ({ u }) => { const a = rnd(2, 5) * 10000; return { title: '🏝️ Retiro de integração', text: `O grupo quer um fim de semana de integração fora da rotina.`, choices: [
      { t: `Bancar (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Retiro de integração'); _mo(u, 8); computeChemistry(u); _news('bom', 'Bastidores', 'Time voltou unido do retiro.'); } },
      { t: 'Fica pra outra', fn: () => { _mo(u, -1); _news('evento', 'Bastidores', 'Retiro adiado.'); } }] }; } },
  { w: 2, cat: 'moral', make: ({ u }) => ({ title: '💌 Enxurrada de fan mail', text: `A caixa postal da org lotou de cartas e desenhos da torcida.`, choices: [{ t: 'Mostrar pro elenco', fn: () => { _mo(u, 5); _news('bom', 'Torcida', 'O carinho da torcida animou o vestiário.'); } }] }) },
  { w: 2, cat: 'moral', make: ({ u, p }) => ({ title: '🎂 Aniversário na concentração', text: `É aniversário de ${p.n} bem no meio do campeonato.`, choices: [
      { t: 'Surpresa com bolo', fn: () => { _pm(p, 8); _mo(u, 4); _news('evento', 'Bastidores', `Festinha rápida — ${p.n} ficou feliz.`); } },
      { t: 'Foco total, comemora depois', fn: () => { _fo(p, 2); _news('evento', 'Bastidores', 'Comemoração ficou pro pós-evento.'); } }] }) },
  { w: 1, cat: 'moral', make: ({ u }) => ({ title: '🎬 Documentário nos bastidores', text: `Uma produtora quer gravar um doc da temporada do time.`, choices: [
      { t: 'Abrir as portas', fn: () => { _mo(u, 3); _news('bom', 'Mídia', 'Câmeras entram — exposição e moral em alta.'); } },
      { t: 'Preservar a privacidade', fn: () => { _mo(u, 1); _news('evento', 'Mídia', 'Bastidores seguem fechados.'); } }] }) },
  { w: 1, cat: 'moral', make: ({ u, star }) => ({ title: '🏡 Ídolo em casa', text: `${star.n} foi recebido como herói na cidade natal.`, choices: [{ t: 'Aproveitar a energia', fn: () => { _pm(star, 8); _mo(u, 2); _news('bom', 'Torcida', `${star.n} voltou renovado.`); } }] }) },
  { w: 1, cat: 'moral', when: c => c.u.budget > 100000, make: ({ u }) => { const a = rnd(1, 3) * 10000; return { title: '🗣️ Palestrante motivacional', text: `Um coach de alta performance se ofereceu para uma sessão com o time.`, choices: [
      { t: `Contratar (−${fmtMoney(a)})`, fn: () => { _spend(u, a, 'Sessão de alta performance'); _mo(u, 6); _news('bom', 'Performance', 'Sessão pegou o grupo — moral em alta.'); } },
      { t: 'Dispensar', fn: () => { _news('evento', 'Performance', 'Você achou papo furado.'); } }] }; } },

  /* ===== IMPRENSA / TORCIDA ===== */
  { w: 2, cat: 'imprensa', make: ({ u, star }) => ({ title: '🏆 Indicação ao top da HLTV', text: `${star.n} entrou na lista de cotados para o top mundial do ano.`, choices: [{ t: 'Reconhecimento merecido', fn: () => { _pm(star, 6); _eg(star, 5); _mo(u, 3); _news('bom', 'Cena', `${star.n} nos holofotes globais.`); } }] }) },
  { w: 2, cat: 'imprensa', make: ({ u, p }) => ({ title: '🎙️ Entrevista polêmica', text: `${p.n} alfinetou um rival numa entrevista quente.`, choices: [
      { t: 'Comprar a treta (marketing)', fn: () => { _mo(u, 4); _eg(p, 4); _news('evento', 'Mídia', 'A rivalidade bombou o engajamento.'); } },
      { t: 'Pedir desculpas públicas', fn: () => { _pm(p, -3); _mo(u, 1); _news('evento', 'Mídia', 'Nota de recuo esfriou o barraco.'); } }] }) },
  { w: 1, cat: 'imprensa', make: ({ u, p }) => ({ title: '🧯 Tweet antigo ressurge', text: `Um tweet velho e infeliz de ${p.n} voltou a circular.`, choices: [
      { t: 'Retratação sincera', fn: () => { _pm(p, -2); _mo(u, 1); _news('serio', 'Mídia', `${p.n} se retratou publicamente.`); } },
      { t: 'Ignorar a onda', fn: () => { if (Math.random() < .5) _mo(u, -4); _news('evento', 'Mídia', 'A org optou pelo silêncio.'); } }] }) },
  { w: 2, cat: 'imprensa', make: ({ u }) => ({ title: '📢 Petição da torcida', text: `Fãs criaram uma petição pedindo mudanças na line-up.`, choices: [
      { t: 'Ouvir e responder', fn: () => { _mo(u, 2); _news('evento', 'Torcida', 'Comunicado alinhou expectativas.'); } },
      { t: 'Não ceder à pressão', fn: () => { _mo(u, -2); _news('evento', 'Torcida', 'Você bancou o elenco atual.'); } }] }) },
  { w: 1, cat: 'imprensa', make: ({ u }) => ({ title: '🥰 Momento wholesome viral', text: `Um jogador ajudou um fã mirim no meet&greet e a cena viralizou pelo carinho.`, choices: [{ t: 'Que lindo', fn: () => { _mo(u, 5); _news('bom', 'Torcida', 'A internet se derreteu pela org.'); } }] }) },
  { w: 1, cat: 'imprensa', make: ({ u }) => ({ title: '📊 Mesa de análise elogia', text: `Os analistas do desk apontaram seu time como o mais consistente do momento.`, choices: [{ t: 'Bora manter', fn: () => { _mo(u, 4); _news('bom', 'Cena', 'Reconhecimento da crítica animou o grupo.'); } }] }) },
  { w: 1, cat: 'imprensa', make: ({ u }) => ({ title: '🎽 Reveal da nova jersey', text: `O lançamento da camisa dividiu opiniões — metade amou, metade odiou.`, choices: [
      { t: 'Abraçar o polêmico', fn: () => { _mo(u, 2); _news('evento', 'Comercial', 'A treta vendeu camisa igual.'); } },
      { t: 'Ajustar o design', fn: () => { _news('evento', 'Comercial', 'Segunda versão agradou mais.'); } }] }) },

  /* ===== TREINO / TÁTICA ===== */
  { w: 2, cat: 'tatica', make: ({ u }) => ({ title: '🧠 Estratégia nova descoberta', text: `A comissão desenhou um default inédito num mapa do pool.`, choices: [
      { t: 'Refinar em scrim', fn: () => { u.roster.forEach(x => _fo(x, 2)); _mo(u, 2); _news('bom', 'Tática', 'Nova estratégia afiada nos treinos.'); } },
      { t: 'Guardar de surpresa', fn: () => { _news('evento', 'Tática', 'Carta na manga para o momento certo.'); } }] }) },
  { w: 1, cat: 'tatica', make: ({ weak }) => ({ title: '🎯 Slump de mira', text: `${weak.n} está numa seca de mira preocupante nos treinos.`, choices: [
      { t: 'Rotina extra de aim', fn: () => { _fo(weak, 4); _pm(weak, -1); _news('evento', 'Treino', `${weak.n} focou em recuperar a mira.`); } },
      { t: 'Dar um tempo da tela', fn: () => { _pm(weak, 5); _news('evento', 'Treino', `${weak.n} respirou pra destravar.`); } }] }) },
  { w: 1, cat: 'tatica', make: ({ u }) => ({ title: '🎥 VOD review reveladora', text: `A análise de demos expôs um vício de posicionamento do time.`, choices: [{ t: 'Corrigir na raiz', fn: () => { u.roster.forEach(x => _fo(x, 1)); _mo(u, 2); _news('evento', 'Análise', 'Ajuste coletivo aplicado.'); } }] }) },
  { w: 1, cat: 'tatica', make: ({ u }) => ({ title: '🤼 Bloco de scrims contra top', text: `Um top team topou uma semana de scrims de alto nível.`, choices: [
      { t: 'Encarar (aprende apanhando)', fn: () => { u.roster.forEach(x => _fo(x, rnd(1, 4))); _mo(u, Math.random() < .5 ? 3 : -2); _news('serio', 'Treino', 'Scrims duras, aprendizado real.'); } },
      { t: 'Manter scrims tranquilas', fn: () => { _mo(u, 1); _news('evento', 'Treino', 'Semana de scrims mais leve.'); } }] }) },

  /* ===== EASTER EGGS ===== */
  { w: 1, cat: 'egg', make: () => _egg('🐭 "Just go fast"', 'Um bilhete anônimo na mesa: "às vezes a melhor tática é ir rápido e confiar no aim". Filosofia ou preguiça?') },
  { w: 1, cat: 'egg', make: ({ u }) => ({ ..._egg('🔫 One tap, one kill', 'Um veterano contou aos novatos a lenda do clutch 1v5 que decidiu um Major. Inspiração pura.'), choices: [{ t: 'Que história', fn: () => _mo(u, 5) }] }) },
  { w: 1, cat: 'egg', make: ({ u }) => ({ ..._egg('🥤 "Aspas no chat"', 'A torcida criou um meme com a org que viralizou. Engajamento explodiu.'), choices: [{ t: 'kkkk icônico', fn: () => { _gain(u, 80000, 'Meme viralizou — engajamento'); } }] }) },
  { w: 1, cat: 'egg', make: () => _egg('🧱 Wallbang da sorte', 'No treino, alguém acertou um wallbang absurdo de olhos quase fechados. Virou piada do ano.') },
  { w: 1, cat: 'egg', make: ({ star }) => ({ ..._egg('🐐 GOAT talk', `Um podcast colocou ${star.n} na conversa de GOAT. O ego subiu junto com a moral.`), choices: [{ t: 'Merecido', fn: () => { _eg(star, 6); _pm(star, 6); } }] }) },
  { w: 1, cat: 'egg', make: () => _egg('💿 Saudade de 1.6', 'A galera passou a madrugada relembrando o CS 1.6 e as LANs de antigamente. Nostalgia total.') },
  { w: 1, cat: 'egg', make: () => _egg('🗺️ de_dust2 forever', 'Discussão eterna: dust2 é clássico atemporal ou já cansou? O vestiário se dividiu.') },
  { w: 1, cat: 'egg', make: ({ u }) => ({ ..._egg('🥷 The ninja defuse', 'Alguém tentou um ninja defuse no treino e conseguiu. A sala veio abaixo.'), choices: [{ t: 'INSANO', fn: () => _mo(u, 3) }] }) },
  { w: 1, cat: 'egg', make: () => _egg('💨 Smoke que ninguém pediu', 'Um jogador soltou a smoke mais aleatória da história e mesmo assim funcionou. Ninguém entendeu.') },
  { w: 1, cat: 'egg', make: ({ weak }) => ({ ..._egg('💰 Eco round herói', `${weak.n} deu ACE de pistola no eco e a torcida enlouqueceu.`), choices: [{ t: 'LENDÁRIO', fn: () => { _pm(weak, 6); } }] }) },
  { w: 1, cat: 'egg', make: () => _egg('🌑 AWP no escuro', 'Faltou luz na gaming house e um AWPer acertou uma no escuro só pelo som. Mito.') },
  { w: 1, cat: 'egg', make: () => _egg('🧀 Cache voltou?', 'Boato de que o Cache seria reformulado agitou o vestiário por um dia inteiro.') },
  { w: 1, cat: 'egg', make: ({ u }) => ({ ..._egg('🚀 Boost impossível', 'A dupla descobriu um boost improvável que ninguém sabia que existia no mapa.'), choices: [{ t: 'Anota aí', fn: () => _mo(u, 2) }] }) },
  { w: 1, cat: 'egg', make: () => _egg('🎩 "Trust the process"', 'Um jogador tatuou "trust the process" no braço no dia de folga. O grupo debochou com carinho.') },
];
export function resolveEvent(i) {
  const ev = G.pendingEvent; if (!ev) return;
  const fn = ev.choices[i] && ev.choices[i].fn;
  G.pendingEvent = null;
  if (typeof fn === 'function') fn();
  saveLocal(); render();
}

/* ================= CIRCUITO: convites, vagas, pontos ================= */
const DAY_MS = 86400000;
const eventKey = t => t.name + t.date.getFullYear();
const teamById = id => G.world.find(t => t.id === id);
export { eventKey };

/* peso de pontos por tier (minor pontua pouco, mas pontua) */
function tierWeight(t) { return t.tier === 1 ? 1 : t.tier === 2 ? 0.6 : 0.32; }
/* pontos por colocação final (1=campeão, 2=vice, 3-4=semi, 5-8=quartas, etc.) */
function placementPoints(t, placement) {
  const base = ({ 1: 240, 2: 160, 3: 120, 4: 100, 5: 60, 8: 35 }[placement]) ?? Math.max(12, 35 - (placement - 8) * 3);
  return Math.round(base * tierWeight(t) * (t.major ? 1.3 : 1));
}
/* prêmio em dinheiro por colocação (fração do prize pool). PRIZE_SCALE eleva o peso das premiações
   no caixa da org (antes uma vitória rendia pouco perto do patrocínio). */
const PRIZE_SCALE = 1.3;
function placementPrize(t, placement) {
  const frac = ({ 1: 0.35, 2: 0.18, 3: 0.11, 4: 0.09, 5: 0.045, 8: 0.02 }[placement]) ?? 0.012;
  return Math.round((t.prize || 0) * frac * PRIZE_SCALE);
}
/* receita de ADESIVOS do Major: paga a todo time participante (~$2,5M), escalada por reputação/fama.
   Vai direto para a org (não é dividida com jogadores como a premiação). */
function stickerRevenue(u) {
  const rep = u.rep || 40;
  return Math.round((900000 + rep * rep * 260) / 50000) * 50000;   // rep40≈$1,3M · rep78≈$2,5M · rep92≈$3,1M
}

/* ordem de elegibilidade para preencher o field de um evento */
function eligibleOrder(t, taken) {
  const free = G.world.filter(x => !taken.has(x.id));
  if (t.tier === 3) {
    const cut = Math.min(16, Math.floor(G.world.length / 2));   // em era pequena, "time pequeno" é a metade de baixo do ranking
    const small = free.filter(x => x.rank > cut).sort((a, b) => (a.minorsThisYear - b.minorsThisYear) || (a.rank - b.rank));
    const big = free.filter(x => x.rank <= cut).sort((a, b) => a.rank - b.rank);
    return { small, big };
  }
  return { small: [], big: free.sort((a, b) => a.rank - b.rank) };
}

/* abre os convites de um evento (~60 dias antes) */
function openInvites(t) {
  recalcRanking();
  const taken = new Set();
  const invited = [];
  const add = id => { if (!taken.has(id)) { taken.add(id); invited.push(id); } };
  // 1) detentores de vaga direta (reward slot) deste evento
  G.world.forEach(tm => { if ((tm.qualSlots || []).some(s => s.eventName === t.name)) add(tm.id); });
  // 2) preenche conforme tier
  const ord = eligibleOrder(t, taken);
  if (t.tier === 3) {
    ord.big.slice(0, t.bigTeamSlots || 2).forEach(x => add(x.id));
    for (const x of eligibleOrder(t, taken).small) { if (invited.length >= t.fieldSize) break; add(x.id); }
  }
  // evento grande de 8 vagas (era pequena): 6 pelo ranking e 2 em rodízio, para quem jogou menos eventos grandes no ano
  if (t.tier < 3 && t.fieldSize === 8) {
    for (const x of ord.big) { if (invited.length >= 6) break; add(x.id); }
    const played = id => G.calendar.filter(o => o.tier < 3 && o.date.getFullYear() === t.date.getFullYear()
      && (o.invites || []).some(iv => iv.teamId === id && iv.status === 'confirmed')).length;
    eligibleOrder(t, taken).big.map(x => ({ id: x.id, n: played(x.id), rank: x.rank })).sort((a, b) => a.n - b.n || a.rank - b.rank)
      .slice(0, t.fieldSize - invited.length).forEach(x => add(x.id));
  }
  // completa o que faltar (qualquer time por ranking)
  for (const x of eligibleOrder(t, taken).big) { if (invited.length >= t.fieldSize) break; add(x.id); }
  for (const x of eligibleOrder(t, taken).small) { if (invited.length >= t.fieldSize) break; add(x.id); }
  // confirma até 30 dias antes; evento de janeiro abre em cima da hora e dá 5 dias (nunca depois do início)
  const confDeadline = Math.max(t.date.getTime() - 30 * DAY_MS, Math.min(G.date.getTime() + 5 * DAY_MS, t.date.getTime()));
  t.invites = invited.map(id => ({ teamId: id, status: 'pending', deadline: confDeadline, sub: false }));
  t.fieldLocked = false;
  t.invites.forEach(inv => decideInvite(t, inv));
}

/* IA recusa raramente: só quando sobrecarregada por eventos próximos E este é o de menor valor */
function aiDeclines(team, t) {
  if (t.major || t.tier === 1) return false; // nunca abre mão de premier/major
  if (t.tier === 3 && (team.minorsThisYear || 0) < 4) return false; // ainda precisa cumprir a cota de 4 minors/ano
  const eventVal = (t.prize || 0) + placementPoints(t, 4) * 1000;
  const near = G.calendar.filter(o => o !== t && Math.abs(o.date - t.date) < 16 * DAY_MS
    && (o.invites || []).some(iv => iv.teamId === team.id && iv.status === 'confirmed'));
  if (near.length < 2) return false; // sem aglomeração → joga
  const isWeakest = near.every(o => ((o.prize || 0) + placementPoints(o, 4) * 1000) >= eventVal);
  return isWeakest && Math.random() < 0.7;
}

/* decide um convite (IA na hora; usuário fica pendente até responder ou estourar o prazo) */
function decideInvite(t, inv) {
  const team = teamById(inv.teamId);
  if (!team) { inv.status = 'declined'; return; }
  if (team.isUser) {
    if (t.mandatory) { inv.status = 'confirmed'; return; } // major classificado = obrigatório
    return;   // fica pendente; showNextInvite leva para a tela
  }
  inv.status = aiDeclines(team, t) ? 'declined' : 'confirmed';
  if (inv.status === 'declined') pushNews('serio', 'Circuito', `${team.name} declinou o convite do ${t.name} (agenda cheia).`);
}

/* mostra ao usuário o convite pendente do evento mais próximo (um por vez; os outros esperam a vez) */
function showNextInvite() {
  if (G.pendingInvite) return;
  const uid = userTeam().id;
  const mine = t => (t.invites || []).find(iv => iv.teamId === uid && iv.status === 'pending');
  const t = G.calendar.filter(t => !t.fieldLocked && !G.nextTournamentDone.has(eventKey(t)) && mine(t)).sort((a, b) => a.date - b.date)[0];
  if (t) G.pendingInvite = { eventKey: eventKey(t), tName: t.name, city: t.city, country: t.country, tier: t.tier, major: !!t.major, deadline: mine(t).deadline };
}
const inviteAlive = inv => inv.status === 'confirmed' || inv.status === 'pending';
/* preenche vagas recusadas/não confirmadas com substitutos (5 dias p/ responder) */
function cascadeFill(t) {
  let guard = 0;
  while (t.invites.filter(inviteAlive).length < t.fieldSize && guard++ < 40) {
    const taken = new Set(t.invites.map(iv => iv.teamId));
    const ord = eligibleOrder(t, taken);
    const sub = (t.tier === 3 ? ord.small[0] || ord.big[0] : ord.big[0]);
    if (!sub) break;
    const inv = { teamId: sub.id, status: 'pending', deadline: G.date.getTime() + 5 * DAY_MS, sub: true };
    t.invites.push(inv);
    pushNews('serio', 'Circuito', `Vaga aberta no ${t.name}: convite estendido a ${sub.name} (5 dias p/ responder).`);
    decideInvite(t, inv);
  }
}

/* tick diário: abre convites a 60 dias, expira prazos, roda cascata, trava field na data */
function processInvites() {
  const today = G.date.getTime();
  G.calendar.forEach(t => {
    if (G.nextTournamentDone.has(eventKey(t))) return;
    const start = t.date.getTime();
    if (t.invites == null && start > today && start - today <= 60 * DAY_MS) openInvites(t);
    if (t.invites == null) return;
    t.invites.forEach(inv => {
      if (inv.status === 'pending' && today >= inv.deadline) {
        const tm = teamById(inv.teamId);
        if (tm && tm.isUser && G.matchToday) return;   // no meio de um torneio não dá para responder: o prazo espera a volta
        inv.status = 'declined';
        if (tm && tm.isUser && G.pendingInvite && G.pendingInvite.eventKey === eventKey(t)) {
          G.pendingInvite = null;
          pushNews('ruim', 'Circuito', `Prazo de confirmação do ${t.name} expirou — ${tm.name} ficou de fora.`);
        }
      }
    });
    if (!t.fieldLocked) cascadeFill(t);
  });
  showNextInvite();
}

/* confirma/recusa do usuário (chamado pela UI) */
export function respondInvite(accept) {
  const pi = G.pendingInvite; if (!pi) return;
  const t = G.calendar.find(x => eventKey(x) === pi.eventKey);
  G.pendingInvite = null;
  if (!t || !t.invites) { saveLocal(); render(); return; }
  const inv = t.invites.find(iv => teamById(iv.teamId)?.isUser);
  if (inv) inv.status = accept ? 'confirmed' : 'declined';
  pushNews(accept ? 'bom' : 'serio', 'Circuito', accept ? `${userTeam().name} confirmou presença no ${t.name}.` : `${userTeam().name} recusou o convite do ${t.name}.`);
  if (!accept) cascadeFill(t);
  showNextInvite();
  saveLocal(); render();
}

/* trava o field final na data do evento (confirmados; completa se faltar) */
function lockField(t) {
  if (t.fieldLocked) return;
  if (t.invites == null) openInvites(t);
  let ids = t.invites.filter(iv => iv.status === 'confirmed').map(iv => iv.teamId);
  if (ids.length < t.fieldSize) { // completa com pendentes e depois por ranking
    t.invites.filter(iv => iv.status === 'pending').forEach(iv => { if (ids.length < t.fieldSize && !ids.includes(iv.teamId)) ids.push(iv.teamId); });
    const taken = new Set(ids);
    for (const x of eligibleOrder(t, taken).big) { if (ids.length >= t.fieldSize) break; ids.push(x.id); }
  }
  ids = ids.slice(0, t.fieldSize);
  t.field = ids;
  t.fieldLocked = true;
  ids.forEach(id => { const tm = teamById(id);
    if (tm) { tm.lastPlayedDate = G.date.getTime(); if (t.tier === 3) tm.minorsThisYear = (tm.minorsThisYear || 0) + 1;
      tm.qualSlots = (tm.qualSlots || []).filter(s => s.eventName !== t.name); } }); // consome a vaga direta
}

/* concede vagas diretas aos melhores colocados (sortedTeams: do 1º ao último) */
function grantRewardSlots(t, sortedTeams) {
  if (!t.rewardSlot) return;
  const n = t.rewardSlot.places === 'champion' ? 1 : t.rewardSlot.places === 'top2' ? 2 : 4;
  sortedTeams.slice(0, n).forEach(team => {
    team.qualSlots = team.qualSlots || [];
    if (!team.qualSlots.some(s => s.eventName === t.rewardSlot.targetEventName)) {
      team.qualSlots.push({ eventName: t.rewardSlot.targetEventName, from: t.name });
      pushNews('bom', 'Circuito', `${team.name} garantiu vaga direta no ${t.rewardSlot.targetEventName} via ${t.name}!`);
    }
  });
}

/* ---------------- TOURNAMENTS — others sim (Fase 1: atalho por força) ----------------
   Distribui colocações/pontos no field travado por força do time + ruído.
   (Fase 2 substitui por simulação headless completa do bracket.) */
/* fórmula ÚNICA de rating (usada em carreira, highlights e fluxo do usuário). Faixa realista de titular. */
function ratingFromKD(kd, placement) {
  return +clamp(0.72 + (kd - 1) * 0.55 + (placement <= 2 ? 0.06 : placement >= 5 ? -0.04 : 0), 0.60, 1.40).toFixed(2);
}
function egoBaseline(p) { return clamp((p.tr.includes('estrela') ? 70 : p.tr.includes('ego') ? 75 : 45) + (p.ov - 70)); }
/* sintetiza KDA/rating de cada titular de um time num evento (times não controlados pelo usuário).
   Deriva de effectiveOv + role + form + colocação + rng. Rating pela fórmula única ratingFromKD. */
function synthEventStats(team, placement, at) {
  const advanced = placement <= at.fmt.playoffSize;
  const baseMaps = at.fmt.playoffSize === 4 ? 4 : 5;
  const depth = placement === 1 ? rnd(4, 7) : placement <= 4 ? rnd(2, 5) : advanced ? rnd(0, 3) : rnd(-1, 2);
  const maps = clamp(baseMaps + depth, 2, 30);
  return startingFive(team).map(p => {
    const skill = (effectiveOv(p) - 70) / 12;                                  // ~ -2..2
    const role = (p.roles && p.roles[0]) || '';
    const roleK = role === 'AWP' ? 1.5 : (role === 'Suporte' || role === 'Support') ? -2 : 0;
    const kpm = clamp(Math.round(17 + skill * 1.6 + roleK + rnd(-3, 3)), 8, 30);
    const dpm = clamp(Math.round(16 - skill * 1.1 - (placement <= 2 ? 1 : 0) + rnd(-3, 3)), 8, 24);
    const apm = clamp(Math.round(4 + (roleK < 0 ? 2 : 0) + rnd(0, 4)), 1, 11);
    const k = kpm * maps, d = dpm * maps, a = apm * maps;
    const kd = k / Math.max(1, d);
    const rating = ratingFromKD(kd, placement);
    return { p, maps, k, d, a, rating };
  });
}
/* grava a carreira (e atualiza rating/form/ego/valor) dos titulares de um time não-usuário */
function writeEventCareer(team, placement, at) {
  synthEventStats(team, placement, at).forEach(({ p, maps, k, d, a, rating }) => {
    p.career = (p.career || []).concat({ eventId: at.tId, eventName: at.tName, year: at.year, tier: at.tier, placement, maps, k, d, a, rating }).slice(-50);
    p.recentRatings = (p.recentRatings || []).concat(rating).slice(-3);
    const avg = p.recentRatings.reduce((s, r) => s + r, 0) / p.recentRatings.length;
    p.recentForm = clamp((avg - 1.0) * 2, -1, 1);
    p.ego = clamp(Math.round(p.ego + (rating - 1.0) * 4));
    p.value = valueOf(p);
  });
}
/* pontos/histórico de um time pela colocação final num evento */
function awardTeamPlacement(t, at, team, placement) {
  team.morale = clamp(team.morale + placementMorale(placement));
  team.roster.forEach(p => p.form = clamp((p.form || 0) - travelCost(t, team), -25, 25));
  addTeamResult(team, placementPoints(t, placement));
  team.lastPlayedDate = G.date.getTime();
  if (placement === 1) team.history.push({ t: at.tName, year: at.year, result: '🏆', placement: 'Campeão' });
  else if (placement <= at.fmt.playoffSize) team.history.push({ t: at.tName, year: at.year, result: placement === 2 ? 'Final' : 'Playoff', placement: `${placement}º` });
}
/* simula um torneio inteiro (suíço + playoff) headless — eventos que ocorrem sem o usuário.
   Premia pontos por tier, histórico e carreira sintética de TODOS os times do field. Retorna o campeão. */
function simulateFullTournament(t) {
  const fmt = tFormat(t);
  let fieldTeams = (t.field || []).map(id => findTeamById(id)).filter(Boolean);
  if (fieldTeams.length < 2) return null;
  fieldTeams = fieldTeams.slice(0, t.fieldSize);
  const seeded = fieldTeams.slice().sort((a, b) => teamStrength(b) - teamStrength(a));
  const rec = {};
  seeded.forEach((tm, i) => { rec[tm.id] = { w: 0, l: 0, seed: i + 1, oppIds: [] }; });
  const at = {
    tName: t.name, tId: eventKey(t), year: t.date.getFullYear(), tier: t.tier, major: !!t.major,
    t, fmt, fieldIds: seeded.map(x => x.id), rec, stage: 'swiss', swissRound: 0,
    advanced: [], eliminated: [], placements: {}, pairings: [], po: null
  };
  buildSwissRound(at);
  simSwissToCompletion(at);     // resolve a suíça inteira + monta o playoff
  simPlayoffsToCompletion(at);  // resolve o playoff (preenche placements, campeão = 1)
  at.fieldIds.forEach(id => {
    const tm = findTeamById(id); if (!tm) return;
    const pl = at.placements[id] || swissOutPlacement(at);
    awardTeamPlacement(t, at, tm, pl);
    writeEventCareer(tm, pl, at);
  });
  const finalOrder = at.fieldIds.slice().sort((a, b) => (at.placements[a] || 99) - (at.placements[b] || 99)).map(id => findTeamById(id));
  grantRewardSlots(t, finalOrder);
  updateRanksWithDelta();
  return finalOrder[0] || null;
}

/* ================= TOURNAMENT BRACKET ENGINE — SUÍÇO + PLAYOFF =================
   swiss16: 16 times, avança com 3 vitórias / cai com 3 derrotas → playoff top 8 (QF/SF/Final)
   swiss8:  8 times,  avança com 2 vitórias / cai com 2 derrotas → playoff top 4 (SF/Final)
   Partidas que decidem avanço/eliminação são MD3; demais MD1. Final do major MD5.  */
function findTeamById(id) { return G.world.find(t => t.id == id); }
function simMapAI(a, b) {
  // prob no NÍVEL DE MAPA (não round-a-round): evita o quase-determinismo que matava as zebras.
  const diff = teamStrength(a) - teamStrength(b) + (Math.random() + Math.random() + Math.random() - 1.5) * 5;
  const pMap = clamp(1 / (1 + Math.pow(10, -diff / 20)), 0.16, 0.80);   // mais paridade: gap6→~63%, gap10→~74%, teto 80% (antes 90%)
  const aWon = Math.random() < pMap;
  const dom = Math.abs(pMap - 0.5) * 2;                                  // 0 parelho .. 1 massacre
  const loser = clamp(Math.round(11 - dom * 7 + rnd(-2, 2)), 2, 11);    // placar do perdedor (vencedor = 13)
  return { aWon, rd: aWon ? 13 - loser : loser - 13 };
}
function simSeriesAI(a, b, bo) { const need = Math.floor(bo / 2) + 1; let aw = 0, bw = 0, rd = 0, g = 0; while (aw < need && bw < need && g++ < 9) { const r = simMapAI(a, b); if (r.aWon) aw++; else bw++; rd += r.rd; } return { aWon: aw > bw, rd }; }
/* série headless com placar de mapas plausível */
function simSeriesFull(a, b, bo) {
  const r = simSeriesAI(a, b, bo); const need = Math.floor(bo / 2) + 1;
  const ws = need, ls = bo === 1 ? 0 : rnd(0, need - 1);
  if (!a.isUser && !b.isUser) { aiSeriesEffects(a, r.aWon, ws - ls); aiSeriesEffects(b, !r.aWon, ws - ls); }
  return { winnerId: r.aWon ? a.id : b.id, ws, ls };
}
function setMatchResult(m, winnerId, ws, ls) {
  m.winner = winnerId; m.done = true;
  m.aScore = winnerId === m.a ? ws : ls; m.bScore = winnerId === m.a ? ls : ws;
}

function tFormat(t) {
  const f16 = (t.format || 'swiss16') === 'swiss16';
  return { format: f16 ? 'swiss16' : 'swiss8', advanceWins: f16 ? 3 : 2, advanceLosses: f16 ? 3 : 2,
    playoffSize: f16 ? 8 : 4, earlyBo: 1, decBo: 3, finalBo: t.major ? 5 : 3 };
}
function startTournament(t, lineupIds) {
  recalcRanking();
  const fmt = tFormat(t);
  if (!t.fieldLocked) lockField(t);
  let fieldTeams = (t.field || []).map(id => findTeamById(id)).filter(Boolean);
  if (!fieldTeams.some(x => x.isUser)) fieldTeams.unshift(userTeam());
  fieldTeams = fieldTeams.slice(0, t.fieldSize);
  const seeded = fieldTeams.slice().sort((a, b) => teamStrength(b) - teamStrength(a));
  const rec = {};
  seeded.forEach((tm, i) => { rec[tm.id] = { w: 0, l: 0, seed: i + 1, oppIds: [] }; });
  G.activeTournament = {
    tName: t.name, tId: eventKey(t), year: t.date.getFullYear(), tier: t.tier, major: !!t.major,
    prize: t.prize, city: t.city, country: t.country, format: fmt.format, t, fmt,
    fieldIds: seeded.map(x => x.id), rec, stage: 'swiss', swissRound: 0,
    advanced: [], eliminated: [], placements: {}, pairings: [], userMatchIdx: -1,
    po: null, userMom: 0, playerMom: {}, lineupIds: lineupIds || null, placement: null, placementLabel: null, log: [], userKDA: {}, eventLog: []
  };
  buildSwissRound(G.activeTournament);
}

/* ---- Suíço ---- */
const recKey = r => r.w + '-' + r.l;
function activeTeams(at) { return at.fieldIds.filter(id => !at.advanced.includes(id) && !at.eliminated.includes(id)); }
function buchholz(at, id) { return at.rec[id].oppIds.reduce((s, o) => s + (at.rec[o] ? at.rec[o].w : 0), 0); }
function swissOutPlacement(at) { return at.fmt.playoffSize === 4 ? 6 : 12; }
function buildSwissRound(at) {
  at.swissRound++;
  const active = activeTeams(at);
  const groups = {};
  active.forEach(id => { const k = recKey(at.rec[id]); (groups[k] = groups[k] || []).push(id); });
  const pairings = [];
  Object.keys(groups).sort((a, b) => Number(b.split('-')[0]) - Number(a.split('-')[0])).forEach(k => {
    const ids = groups[k].slice().sort((x, y) => buchholz(at, y) - buchholz(at, x) || at.rec[x].seed - at.rec[y].seed);
    const half = Math.floor(ids.length / 2);
    const top = ids.slice(0, half), bot = ids.slice(half);
    const used = new Set();
    top.forEach(a => {
      let opp = bot.find(b => !used.has(b) && !at.rec[a].oppIds.includes(b)) || bot.find(b => !used.has(b));
      if (opp == null) return;
      used.add(opp);
      const r = at.rec[a];
      const decider = (r.w === at.fmt.advanceWins - 1) || (r.l === at.fmt.advanceLosses - 1);
      pairings.push({ a, b: opp, bo: decider ? at.fmt.decBo : at.fmt.earlyBo, decider, done: false, winner: null, aScore: null, bScore: null });
    });
  });
  at.pairings = pairings;
  const uid = userTeam().id;
  at.userMatchIdx = pairings.findIndex(p => p.a === uid || p.b === uid);
}
/* feed de mídia escopado ao evento aberto no hub (ignora as sims do resto do mundo) */
function pushEventNews(at, tone, txt) {
  if (!at || at !== G.activeTournament) return;
  (at.eventLog = at.eventLog || []).unshift({ tone, txt, round: at.swissRound || 0 });
  if (at.eventLog.length > 40) at.eventLog.length = 40;
}
function applySwissResult(at, p) {
  const w = p.winner, l = (p.winner === p.a ? p.b : p.a);
  at.rec[w].w++; at.rec[l].l++;
  at.rec[w].oppIds.push(l); at.rec[l].oppIds.push(w);
  const tw = findTeamById(w), tl = findTeamById(l);
  if (tw && tl && at.rec[w].seed - at.rec[l].seed >= 5)
    pushEventNews(at, 'zebra', `🚨 ZEBRA! ${tw.name} (#${at.rec[w].seed}) derrubou ${tl.name} (#${at.rec[l].seed}).`);
  if (at.rec[w].w >= at.fmt.advanceWins && !at.advanced.includes(w)) { at.advanced.push(w);
    if (tw) pushEventNews(at, 'bom', `✅ ${tw.name} garantiu vaga no playoff (${at.rec[w].w}-${at.rec[w].l}).`); }
  if (at.rec[l].l >= at.fmt.advanceLosses && !at.eliminated.includes(l)) { at.eliminated.push(l); at.placements[l] = swissOutPlacement(at);
    if (tl) pushEventNews(at, 'ruim', `❌ ${tl.name} foi eliminado na fase suíça (${at.rec[l].w}-${at.rec[l].l}).`); }
}
function simSwissPairing(at, p) {
  const r = simSeriesFull(findTeamById(p.a), findTeamById(p.b), p.bo);
  setMatchResult(p, r.winnerId, r.ws, r.ls); applySwissResult(at, p);
}
/* completa o resto da rodada suíça (IA) e segue até definir os classificados */
function simSwissToCompletion(at) {
  let guard = 0;
  while (at.stage === 'swiss' && guard++ < 20) {
    at.pairings.forEach(p => { if (!p.done) simSwissPairing(at, p); });
    if (activeTeams(at).length === 0) { buildPlayoffs(at); break; }
    buildSwissRound(at);
  }
}

/* ---- Playoff ---- */
function mkMatch(at, a, b, isFinal) { return { a, b, winner: null, aScore: null, bScore: null, done: false, bo: isFinal ? at.fmt.finalBo : at.fmt.decBo, isFinal: !!isFinal }; }
function buildPlayoffs(at) {
  const seeds = at.advanced.slice().sort((x, y) => at.rec[y].w - at.rec[x].w || at.rec[x].l - at.rec[y].l || buchholz(at, y) - buchholz(at, x));
  const size = seeds.length;
  const pairs = size === 4 ? [[0, 3], [1, 2]] : [[0, 7], [3, 4], [1, 6], [2, 5]];
  at.po = { size, seeds, rounds: [pairs.map(([i, j]) => mkMatch(at, seeds[i], seeds[j], size === 2))], roundIdx: 0 };
  at.stage = 'playoffs';
}
function poLoserPlacement(at, roundIdx) { return at.po.size === 8 ? (roundIdx === 0 ? 5 : roundIdx === 1 ? 3 : 2) : (roundIdx === 0 ? 3 : 2); }
/* colocação em faixa estilo HLTV/CS (semis empatam em 3-4º, quartas em 5-8º, etc.) */
function placementRangeCS(at, placement) {
  const top8 = at.fmt.playoffSize === 8;
  if (placement === 1) return '1º';
  if (placement === 2) return '2º';
  if (placement <= 4) return '3-4º';
  if (top8) return placement <= 8 ? '5-8º' : '9-16º';
  return '5-8º';
}
function poRoundLabel(at, roundIdx) {
  const fromEnd = at.po.rounds.length - 1 - roundIdx; // só confiável quando o round atual é o último criado
  const total = at.po.size === 8 ? 3 : 2;
  const fe = total - 1 - roundIdx;
  return fe === 0 ? 'Grande Final' : fe === 1 ? 'Semifinal' : 'Quartas de final';
}
/* resolve o round de playoff (sim das partidas não-usuário) e avança o bracket.
   Retorna true se o evento terminou. */
function resolvePlayoffRound(at) {
  const round = at.po.rounds[at.po.roundIdx];
  const lbl = poRoundLabel(at, at.po.roundIdx);
  round.forEach(m => { if (!m.done) { const r = simSeriesFull(findTeamById(m.a), findTeamById(m.b), m.bo); setMatchResult(m, r.winnerId, r.ws, r.ls); } });
  round.forEach(m => { const loser = m.winner === m.a ? m.b : m.a; if (at.placements[loser] == null) at.placements[loser] = poLoserPlacement(at, at.po.roundIdx);
    const tw = findTeamById(m.winner), tl = findTeamById(loser);
    if (tw && tl) pushEventNews(at, 'serio', `🎯 ${tw.name} passou por ${tl.name} (${Math.max(m.aScore, m.bScore)}-${Math.min(m.aScore, m.bScore)}) na ${lbl}.`); });
  const total = at.po.size === 8 ? 3 : 2;
  if (at.po.roundIdx >= total - 1) { at.placements[round[0].winner] = 1;
    const champ = findTeamById(round[0].winner); if (champ) pushEventNews(at, 'bom', `🏆 ${champ.name} é CAMPEÃO do ${at.tName}!`); return true; }
  const winners = round.map(m => m.winner);
  const next = []; for (let i = 0; i < winners.length; i += 2) next.push(mkMatch(at, winners[i], winners[i + 1], winners.length === 2));
  at.po.rounds.push(next); at.po.roundIdx++;
  return false;
}
function simPlayoffsToCompletion(at) { let guard = 0; while (at.stage === 'playoffs' && guard++ < 6) { if (resolvePlayoffRound(at)) break; } }

/* ---- Fluxo do usuário ---- */
function userMatchInRound(at) {
  const uid = userTeam().id;
  if (at.stage === 'swiss') { const i = at.pairings.findIndex(p => (p.a === uid || p.b === uid) && !p.done); return i < 0 ? null : at.pairings[i]; }
  if (at.stage === 'playoffs') { const round = at.po.rounds[at.po.roundIdx]; return round.find(m => (m.a === uid || m.b === uid) && !m.done) || null; }
  return null;
}
function nextUserTask() {
  const at = G.activeTournament; if (!at || at.stage === 'done') return null;
  const m = userMatchInRound(at); if (!m) return null;
  const uid = userTeam().id; const oppId = m.a === uid ? m.b : m.a;
  if (at.stage === 'swiss') {
    const r = at.rec[uid]; const lbl = m.decider ? (r.w === at.fmt.advanceWins - 1 ? 'Decisiva (avança)' : 'Eliminatória') : 'Suíça';
    return { kind: 'swiss', oppId, bo: m.bo, label: `Suíça R${at.swissRound} · ${r.w}-${r.l}`, sub: lbl };
  }
  return { kind: 'po', oppId, bo: m.bo, label: poRoundLabel(at, at.po.roundIdx), sub: 'Playoff' };
}
export function playNextTournamentMatch() {
  const at = G.activeTournament; const task = nextUserTask(); if (!task) { _notify(); return; }
  at._currentTask = task;
  openMatchSetup(findTeamById(task.oppId), at.t, { stage: task.label, bo: task.bo });
}
/* vitória e derrota mexem na moral, na forma e no entrosamento: mesma regra para o usuário e para a IA */
function aiSeriesEffects(team, won, mapsDiff) { applySeriesEffects(team, won); chemResultShock(team, won, mapsDiff); }
function placementMorale(placement) { return placement === 1 ? 14 : placement === 2 ? 6 : placement <= 4 ? 2 : -4; }
function applySeriesEffects(team, won) { team.morale = clamp(team.morale + (won ? 4 : -3)); team.roster.forEach(p => p.form = clamp(p.form + (won ? rnd(0, 3) : rnd(-3, 1)), -25, 25)); }
function onSeriesComplete(won, usMaps, themMaps) {
  const at = G.activeTournament; const task = at._currentTask; const uid = userTeam().id; const opp = findTeamById(task.oppId);
  if (opp) at.userLastMatch = { oppName: opp.name, oppCountry: opp.country, us: usMaps, them: themMaps, won, round: at.stage === 'playoffs' ? task.label : 'Fase Suíça' };
  applySeriesEffects(userTeam(), won);
  if (opp) aiSeriesEffects(opp, !won, Math.abs(usMaps - themMaps));
  at.userMom = clamp(at.userMom + (won ? 2 : -2), -6, 6);
  const ws = Math.max(usMaps, themMaps), ls = Math.min(usMaps, themMaps);
  if (at.stage === 'swiss') {
    const m = at.pairings[at.userMatchIdx];
    setMatchResult(m, won ? uid : opp.id, ws, ls); applySwissResult(at, m);
    at.log.push(`Suíça R${at.swissRound}: ${won ? 'V' : 'D'} vs ${opp.name} (${usMaps}-${themMaps})`);
    // resolve resto da rodada (IA)
    at.pairings.forEach(p => { if (!p.done) simSwissPairing(at, p); });
    if (at.eliminated.includes(uid)) { // usuário caiu na suíça
      simSwissToCompletion(at); simPlayoffsToCompletion(at);
      finishTournament(at.placements[uid] || swissOutPlacement(at), `Fase Suíça (${at.rec[uid].w}-${at.rec[uid].l})`);
    } else if (at.advanced.includes(uid)) { // usuário classificou
      simSwissToCompletion(at); // completa suíça p/ definir os outros classificados
      at.log.push(`Classificado para o playoff! (${at.rec[uid].w}-${at.rec[uid].l})`);
    } else { buildSwissRound(at); } // segue na suíça
  } else if (at.stage === 'playoffs') {
    const m = userMatchRef(at, task);
    setMatchResult(m, won ? uid : opp.id, ws, ls);
    at.log.push(`${poRoundLabel(at, at.po.roundIdx)}: ${won ? 'V' : 'D'} vs ${opp.name} (${usMaps}-${themMaps})`);
    if (!won) { const lostRound = at.po.roundIdx; at.placements[uid] = poLoserPlacement(at, lostRound);
      const lbl = poRoundLabel(at, lostRound); simPlayoffsToCompletion(at);
      finishTournament(at.placements[uid], lbl === 'Grande Final' ? 'Vice-campeão' : lbl); }
    else { const ended = resolvePlayoffRound(at);
      if (ended) { at.placements[uid] = 1; finishTournament(1, 'CAMPEÃO 🏆'); } }
  }
}
function userMatchRef(at, task) {
  const uid = userTeam().id; const round = at.po.rounds[at.po.roundIdx];
  return round.find(m => m.a === uid || m.b === uid);
}
function finishTournament(placement, label) {
  const at = G.activeTournament; const t = at.t; const u = userTeam();
  at.placement = placement; at.placementLabel = label; at.stage = 'done';
  const pts = placementPoints(t, placement);
  addTeamResult(u, pts);
  const prize = placementPrize(t, placement);
  const net = distributePrize(u, prize, at.tName, label);   // divide entre jogadores (prize/profit share) e org
  if (t.major) { const sticker = stickerRevenue(u); u.budget += sticker; recordFinance('in', 'comercial', sticker, `Adesivos do Major · ${at.tName}`); }   // receita de marca, não é premiação dividida com jogadores
  u.lastPlayedDate = G.date.getTime();
  onSponsorTournament(u, placement, at);   // trackers da temporada + avalia demandas de Major dos patrocinadores
  u.morale = clamp(u.morale + placementMorale(placement));
  const kda = at.userKDA || {}; const standouts = [];
  u.roster.forEach(p => { const e = kda[p.id]; if (!e || e.maps === 0) return;
    const kd = e.k / Math.max(1, e.d); const rating = ratingFromKD(kd, placement);
    p.recentRatings = (p.recentRatings || []).concat(rating).slice(-3);
    const avg = p.recentRatings.reduce((a, b) => a + b, 0) / p.recentRatings.length;
    p.recentForm = clamp((avg - 1.0) * 2, -1, 1);
    p.ego = clamp(Math.round(p.ego + (rating - 1.0) * 5));
    p.value = valueOf(p);
    p.career = (p.career || []).concat({ eventId: at.tId, eventName: at.tName, year: at.year, tier: at.tier, placement, maps: e.maps, k: e.k, d: e.d, a: e.a || 0, rating: +rating.toFixed(2) }).slice(-50);
    if (rating >= 1.25) standouts.push(p.n + ' (' + rating.toFixed(2) + ')'); });
  if (standouts.length) pushNews('serio', 'Cena', `📈 Destaques do ${at.tName}: ${standouts.join(', ')}. Valor de mercado e ego em alta — fique de olho em pedidos de renovação.`);
  const lm = at.userLastMatch || null;
  u.history.push({ t: at.tName, year: at.year, key: at.tId, result: placement === 1 ? '🏆' : placement === 2 ? 'Final' : placement <= 4 ? 'Top4' : placement <= 8 ? 'Playoff' : 'Suíça', placement: label,
    finalPos: placement, posLabel: placementRangeCS(at, placement), champion: placement === 1,
    opp: lm ? lm.oppName : null, oppCountry: lm ? lm.oppCountry : null, us: lm ? lm.us : null, them: lm ? lm.them : null, wonLast: lm ? lm.won : null, round: lm ? lm.round : null });
  // pontos para todos os outros do field, conforme colocação final (placements preenchidos pela sim)
  at.fieldIds.forEach(id => { if (id === u.id) return; const tm = findTeamById(id); if (!tm) return;
    const pl = at.placements[id] || swissOutPlacement(at);
    awardTeamPlacement(t, at, tm, pl);
    writeEventCareer(tm, pl, at); });
  // vagas diretas: ordena field por colocação e concede
  const finalOrder = at.fieldIds.slice().sort((a, b) => (at.placements[a] || 99) - (at.placements[b] || 99)).map(id => findTeamById(id));
  grantRewardSlots(t, finalOrder);
  updateRanksWithDelta();
  G.nextTournamentDone.add(at.tId);
  const champ = findTeamById(finalOrder[0].id);
  // os dias do evento passam um a um: folha, mercado, evolução, convites e os outros torneios seguem andando
  for (let i = 0; i < 60 && stripTime(G.date) < stripTime(t.end); i++) stepOneDay();
  {
    const isChamp = placement === 1, isVice = placement === 2;
    const head = isChamp ? `🏆 ${u.name} é CAMPEÃO do ${at.tName}!`
      : isVice ? `🥈 ${u.name} para na grande final do ${at.tName}`
      : placement <= 4 ? `${u.name} chega ao Top 4 do ${at.tName}`
      : placement <= 8 ? `${u.name} é eliminado nos playoffs do ${at.tName}`
      : `${u.name} cai na fase suíça do ${at.tName}`;
    const lead = isChamp ? `É TÍTULO! Diante da torcida em ${at.city}, a ${u.name} levantou o troféu do ${at.tName} após uma campanha impecável, embolsando ${fmtMoney(net)} em premiação líquida e ${pts} pontos no ranking mundial.`
      : isVice ? `Tão perto. A ${u.name} fez uma campanha de gala no ${at.tName}, em ${at.city}, mas esbarrou na grande final e ficou com o vice-campeonato — mesmo assim, leva ${fmtMoney(net)} e ${pts} pts para casa.`
      : placement <= 4 ? `A ${u.name} brigou entre os melhores do ${at.tName} (${at.city}) e só parou na semifinal, garantindo ${pts} pts de ranking e ${fmtMoney(net)} em premiação.`
      : placement <= 8 ? `Fim de linha no mata-mata. A ${u.name} chegou aos playoffs do ${at.tName}, em ${at.city}, mas não passou das rodadas decisivas.`
      : `Decepção em ${at.city}: a ${u.name} não superou a fase suíça do ${at.tName} e deu adeus cedo ao campeonato.`;
    const campaign = `Como foi a caminhada — ${at.log.join(' · ')}.`;
    const closing = `${champ && !isChamp ? `O título ficou com a ${champ.name}. ` : ''}Com o resultado, a ${u.name} figura agora em #${u.rank} no ranking mundial. ${isChamp || placement <= 4 ? 'É hora de capitalizar: campanhas de alto nível valorizam as cotas de patrocínio e atraem melhores contratos.' : 'A comissão técnica já vira a chave para o próximo compromisso do calendário.'}`;
    pushNews(placement <= 2 ? 'bom' : placement <= 4 ? 'serio' : 'ruim', 'Resultado', head,
      `${lead}\n\n${campaign}\n\n${closing}\n\nColocação final: ${label}\nRanking: +${pts} pts\nPremiação líquida: ${fmtMoney(net)}\nCampeão: ${champ ? champ.name : '—'}\nSede: ${at.city}`);
  }
  if (placement === 1) pushNews('torcida', 'Torcida', pick(['CAMPEÃO PORRA!!! 🏆', 'É TÍTULO!!', 'chorando aqui, que time']));
  else if (placement >= 5) pushNews('torcida', 'Torcida', pick(['caímos cedo de novo...', 'faltou atitude', 'volta mais forte']));
  u.roster.forEach(p => p.form = clamp(p.form - travelCost(t, u), -25, 25));
  scheduleNext();
}
function stageLabelT(at) {
  if (at.stage === 'done') return 'Encerrado';
  if (at.stage === 'swiss') return `Fase Suíça · Rodada ${at.swissRound}`;
  return poRoundLabel(at, at.po.roundIdx);
}
/* monta a grade suíça por coluna de record (p/ o hub estilo Major) */
function swissGrid(at) {
  const cols = {}; // key 'w-l' -> [ids]
  at.fieldIds.forEach(id => { const r = at.rec[id]; const k = recKey(r); (cols[k] = cols[k] || []).push(id); });
  return Object.keys(cols).sort((a, b) => Number(b.split('-')[0]) - Number(a.split('-')[0]) || Number(a.split('-')[1]) - Number(b.split('-')[1]))
    .map(k => ({ key: k, w: Number(k.split('-')[0]), l: Number(k.split('-')[1]),
      teams: cols[k].map(id => ({ id, team: findTeamById(id), rec: at.rec[id], advanced: at.advanced.includes(id), eliminated: at.eliminated.includes(id) }))
        .sort((x, y) => buchholz(at, y.id) - buchholz(at, x.id) || x.rec.seed - y.rec.seed) }));
}
/* ---- Highlights do evento (times e jogadores quentes/frios) ---- */
function teamSeedExpect(at, id) {
  const n = at.fieldIds.length; const seed = at.rec[id].seed;
  return ((n + 1) / 2 - seed) / Math.max(1, n / 2) * (at.fmt.advanceWins - 0.5);   // top seed espera saldo +, lanterna -
}
function teamForm(at, id) { const r = at.rec[id]; return (r.w - r.l) - teamSeedExpect(at, id); }   // >0 acima do esperado
function seededUnit(seed) { const x = Math.sin(seed) * 10000; return x - Math.floor(x); }
/* rating do jogador NO evento: real (userKDA) p/ o usuário; síntese estável (OV+forma+ruído fixo) p/ os demais */
function eventPlayerRating(at, team, p) {
  if (team.isUser) {
    const e = at.userKDA && at.userKDA[p.id];
    if (!e || !e.maps) return null;
    const kd = e.k / Math.max(1, e.d);
    return { rating: ratingFromKD(kd, 3), k: e.k, d: e.d, maps: e.maps, real: true };
  }
  const r = at.rec[team.id]; const played = r.w + r.l; if (played === 0) return null;
  const uu = seededUnit(hash(at.tId + '|' + p.id) % 100000);
  const kd = clamp(1 + (effectiveOv(p) - 76) / 18 + teamForm(at, team.id) * 0.05 + (uu - 0.5) * 0.6, 0.5, 2.2);
  return { rating: ratingFromKD(kd, 3), maps: played, real: false };   // mesma fórmula/faixa da carreira
}
export function getEventHighlights() {
  const at = G.activeTournament; if (!at) return null;
  const teams = at.fieldIds.map(id => ({ id, team: findTeamById(id), rec: at.rec[id], form: teamForm(at, id),
    advanced: at.advanced.includes(id), eliminated: at.eliminated.includes(id) })).filter(t => t.team);
  const hotTeams = teams.slice().sort((a, b) => b.form - a.form).filter(t => t.form > 0.4).slice(0, 3);
  const coldTeams = teams.slice().sort((a, b) => a.form - b.form).filter(t => t.form < -0.4).slice(0, 3);
  const players = [];
  at.fieldIds.forEach(id => { const team = findTeamById(id); if (!team) return;
    startingFive(team).forEach(p => { const r = eventPlayerRating(at, team, p); if (r) players.push({ player: p, team, ...r }); }); });
  const hotPlayers = players.slice().sort((a, b) => b.rating - a.rating).slice(0, 5);
  const coldPlayers = players.slice().sort((a, b) => a.rating - b.rating).slice(0, 5);
  return { hotTeams, coldTeams, hotPlayers, coldPlayers };
}
export function getTournamentHubData() {
  const at = G.activeTournament; if (!at) return null;
  const task = at.stage === 'done' ? null : nextUserTask();
  const mapM = m => m ? { a: findTeamById(m.a), b: findTeamById(m.b), aScore: m.aScore, bScore: m.bScore, winner: m.winner != null ? findTeamById(m.winner) : null, bo: m.bo, done: m.done } : null;
  return {
    at, task, stageLabel: stageLabelT(at),
    opp: task ? findTeamById(task.oppId) : null,
    swiss: swissGrid(at),
    pairings: (at.pairings || []).map(mapM),
    po: at.po ? { size: at.po.size, rounds: at.po.rounds.map(r => r.map(mapM)), roundIdx: at.po.roundIdx } : null,
    standings: at.fieldIds.slice().sort((a, b) => (at.placements[a] || 50) - (at.placements[b] || 50) || at.rec[b].w - at.rec[a].w)
      .map(id => ({ team: findTeamById(id), rec: at.rec[id], placement: at.placements[id] || null, advanced: at.advanced.includes(id), eliminated: at.eliminated.includes(id) })),
    highlights: getEventHighlights(),
    media: (at.eventLog || []).slice(0, 20),
  };
}
/* jogadores elegíveis a serem registrados (disponíveis = sem lesão) */
function availableForLineup(team) { return team.roster.filter(p => p.injuredDays <= 0); }
export function enterTournament() {
  if (!G.matchToday) return;
  if (G.activeTournament) { saveLocal(); _notify(); return; }   // já dentro: reabre o hub
  openModal({ type: 'lineup', eventKey: eventKey(G.matchToday.tournament) }); // registro obrigatório de 5
}
/* registra o line-up de 5 e inicia o torneio */
export function confirmTournamentLineup(ids) {
  if (!G.matchToday || G.activeTournament) return;
  const t = G.matchToday.tournament;
  const avail = new Set(availableForLineup(userTeam()).map(p => p.id));
  const valid = (ids || []).filter(id => avail.has(id));
  if (valid.length !== 5) { toast('Registre exatamente 5 jogadores disponíveis.'); return; }
  closeModal();
  startTournament(t, valid);
  saveLocal(); _notify();
}
/* elenco incompleto: eliminação automática; a vaga vai p/ o próximo elegível e o evento ocorre sem você */
export function forfeitCurrentTournament() {
  if (!G.matchToday || G.activeTournament) return;
  forfeitTournament(G.matchToday.tournament);
  closeModal(); saveLocal(); _notify();
}
function forfeitTournament(t) {
  const u = userTeam();
  t.field = (t.field || []).filter(id => id !== u.id);
  const pool = eligibleOrder(t, new Set([...t.field, u.id]));   // não reoferece a vaga ao próprio usuário
  const repl = t.tier === 3 ? (pool.small[0] || pool.big[0]) : pool.big[0];
  if (repl && t.field.length < t.fieldSize) { t.field.push(repl.id); repl.lastPlayedDate = G.date.getTime(); if (t.tier === 3) repl.minorsThisYear = (repl.minorsThisYear || 0) + 1; }
  pushNews('ruim', 'Circuito', `⛔ ${u.name} foi ELIMINADO do ${t.name}: é obrigatório registrar 5 jogadores e seu elenco tem ${availableForLineup(u).length} disponível(is).${repl ? ` A vaga foi para ${repl.name}.` : ''}`);
  u.history.push({ t: t.name, year: t.date.getFullYear(), key: eventKey(t), result: 'DNP', placement: 'Eliminado · elenco incompleto', dnp: true });
  onSponsorTournament(u, null, t);   // não comparecer conta como falha na demanda de Major
  const champ = simulateFullTournament(t);
  G.nextTournamentDone.add(eventKey(t));
  G.matchToday = null;
  if (champ) pushNews('serio', 'Imprensa', `${t.name} terminou — campeão: ${champ.name}.`);
  updateRanksWithDelta();
  scheduleNext();
}
export function exitTournament() { M = null; G.matchToday = null; G.activeTournament = null; saveLocal(); _notify(); }
export function seriesDone() { const s = M.series; if (G.activeTournament) delete G.activeTournament.liveSeries; const won = s.usMaps > s.themMaps; chemResultShock(userTeam(), won, Math.abs(s.usMaps - s.themMaps)); onSeriesComplete(won, s.usMaps, s.themMaps); M = null; saveLocal(); _notify(); }
/* hook de QA/headless: resolve a partida atual do usuário sem a tela ao vivo (não usado na UI) */
export function __devResolveUserMatch(won) {
  const at = G.activeTournament; const task = nextUserTask(); if (!task) return;
  at._currentTask = task;
  const need = Math.floor(task.bo / 2) + 1; const ws = need, ls = rnd(0, need - 1);
  const usMaps = won ? ws : ls, themMaps = won ? ls : ws;
  chemResultShock(userTeam(), won, Math.abs(usMaps - themMaps));
  // grava KDA sintético do quinteto p/ exercitar o caminho de carreira/finish
  startingFive(userTeam()).forEach(p => { const t = at.userKDA || (at.userKDA = {}); const e = t[p.id] || (t[p.id] = { k: 0, d: 0, a: 0, maps: 0 }); e.k += rnd(12, 22); e.d += rnd(10, 20); e.a += rnd(2, 7); e.maps += ws + ls || 1; });
  onSeriesComplete(won, usMaps, themMaps);
}

/* Resolve UMA série do usuário de forma JUSTA (mesma sim usada pela IA), sem jogar
   round-a-round. Gera placar plausível e KDA sintético dos titulares p/ a carreira. */
function _simUserSeriesOnce() {
  const at = G.activeTournament; if (!at || at.stage === 'done') return false;
  const task = nextUserTask(); if (!task) return false;
  at._currentTask = task;
  const u = userTeam(); const opp = findTeamById(task.oppId); if (!opp) return false;
  const res = simSeriesFull(u, opp, task.bo);
  const won = res.winnerId === u.id;
  const usMaps = won ? res.ws : res.ls, themMaps = won ? res.ls : res.ws;
  const maps = usMaps + themMaps || 1;
  chemResultShock(u, won, Math.abs(usMaps - themMaps));
  const kda = at.userKDA || (at.userKDA = {});
  startingFive(u).forEach(p => {
    const skill = (effectiveOv(p) - 70) / 12;                                    // ~ -2..2
    const role = (p.roles && p.roles[0]) || '';
    const roleK = role === 'AWP' ? 1.5 : (role === 'Suporte' || role === 'Support') ? -2 : 0;
    const kpm = clamp(Math.round(17 + skill * 1.6 + roleK + (won ? 1 : -1) + rnd(-3, 3)), 8, 30);
    const dpm = clamp(Math.round(16 - skill * 1.1 + (won ? -1 : 1) + rnd(-3, 3)), 8, 24);
    const apm = clamp(Math.round(4 + (roleK < 0 ? 2 : 0) + rnd(0, 4)), 1, 11);
    const e = kda[p.id] || (kda[p.id] = { k: 0, d: 0, a: 0, maps: 0 });
    e.k += kpm * maps; e.d += dpm * maps; e.a += apm * maps; e.maps += maps;
  });
  onSeriesComplete(won, usMaps, themMaps);
  return true;
}
/* Simula a próxima partida do usuário no torneio ativo (botão "Simular" no hub). */
export function simulateUserMatch() { const ok = _simUserSeriesOnce(); if (ok) { saveLocal(); _notify(); } return ok; }
/* Simula TODAS as partidas restantes do usuário no torneio de uma vez. */
export function simulateRestOfTournament() {
  let g = 0, any = false;
  while (G.activeTournament && G.activeTournament.stage !== 'done' && g++ < 40) { if (!_simUserSeriesOnce()) break; any = true; }
  if (any) { saveLocal(); _notify(); }
}
/* Abandona a tela de partida (setup) e resolve a série por simulação. Só no início da série. */
export function simulateCurrentMatch() {
  if (!G.activeTournament || !M) return;
  if ((M.series.usMaps + M.series.themMaps) > 0) return;   // série já começou — sem simular
  M = null;
  simulateUserMatch();
}

/* ---------------- MATCH MODE ---------------- */
function openMatchSetup(opp, t, ctx) {
  // pre-fill from the team's tactical philosophy (Táticas screen), still editable in setup
  const tac = userTeam().tactics || {};
  M = { opp, t, ctx, phase: 'setup',
    score: { us: 0, them: 0 }, round: 0, side: Math.random() < .5 ? 'CT' : 'T',
    momentum: 0, history: [], speed: 600,
    tactic: tac.style || 'default', aggression: tac.aggression != null ? tac.aggression : 50,
    vetoByIGL: tac.vetoByIGL != null ? tac.vetoByIGL : true, map: null, veto: null, nextMap: null, timeoutsLeft: 4, pepLeft: 1, finished: false,
    series: { bo: (ctx && ctx.bo) || 1, usMaps: 0, themMaps: 0, maps: [], vetoMaps: null, label: (ctx && ctx.stage) || '' } };
  _notify();
}
/* ---- Veto de mapas: bans alternados (estilo CS). Cada lado bane até sobrarem os
   mapas da série (Bo1→1, Bo3→3, Bo5→5). O adversário bane onde VOCÊ é mais forte. ---- */
function vetoEdge(m, a, b) { return teamMapStrength(a, m) - teamMapStrength(b, m); }   // + = melhor p/ a
function aiBanChoice(who) {
  const u = userTeam(), opp = M.opp, pool = M.veto.pool.slice();
  if (who === 'them')                                     // rival tira o melhor mapa SEU
    return pool.sort((x, y) => vetoEdge(y, u, opp) - vetoEdge(x, u, opp))[0];
  return pool.sort((x, y) => vetoEdge(x, u, opp) - vetoEdge(y, u, opp))[0];   // IGL tira o SEU pior mapa
}
function applyBan(who, map) { M.veto.pool = M.veto.pool.filter(m => m !== map); M.veto.log.push({ by: who, map }); M.veto.idx++; }
function finalizeVeto() {
  M.veto.done = true; M.veto.maps = M.veto.pool.slice();
  M.series.vetoMaps = M.veto.maps.slice(); M.map = M.veto.maps[0];
}
function advanceVeto() {
  while (M.veto.idx < M.veto.order.length) {
    const who = M.veto.order[M.veto.idx];
    if (who === 'us' && M.veto.manual) break;            // seu turno no modo manual: espera o clique
    applyBan(who, aiBanChoice(who));
  }
  if (M.veto.idx >= M.veto.order.length) finalizeVeto();
  _notify();
}
export function startVeto(manual) {
  const bo = M.series.bo, pool = MAPS.slice();
  const bans = Math.max(0, pool.length - bo);
  const order: string[] = []; for (let i = 0; i < bans; i++) order.push(i % 2 === 0 ? 'us' : 'them');
  M.veto = { pool, log: [], order, idx: 0, need: bo, manual: !!manual, done: false, maps: null };
  advanceVeto();
}
export function userBanMap(map) {
  if (!M.veto || M.veto.done) return;
  if (M.veto.order[M.veto.idx] !== 'us') return;
  if (!M.veto.pool.includes(map)) return;
  applyBan('us', map); advanceVeto();
}
export function resetVeto() { M.veto = null; M.map = null; M.series.vetoMaps = null; _notify(); }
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
/* Pequena parcela "de fora de quadra": ex-time, renovação recente, moral/frustração.
   Desloca só a âncora mental — nunca domina o desempenho da partida. */
function offFieldBias(p, opp) {
  let b = 0;
  if (p.exTeamId != null && opp && p.exTeamId === opp.id) b += rnd(-1, 4);              // sangue nos olhos contra ex-time (ou nervoso)
  if (p.renewedOn && (G.date.getTime() - p.renewedOn) < 45 * 86400000) b += rnd(1, 3);  // renovou há pouco: confiança
  b += Math.round((p.morale - 65) * 0.06);
  b -= Math.round((p.frustration || 0) * 0.04);
  if (p.wantsOut) b -= rnd(0, 3);
  return clamp(b, -4, 4);
}
/* Momentum por jogador (-10..+10) = quanto de "overall" ele ganhou/perdeu dentro das
   suas capacidades. Carregado entre mapas e entre jogos DENTRO do mesmo torneio. */
function initMatchPlayers(team, opp) {
  const at = G.activeTournament;
  const carry = at ? (at.playerMom || (at.playerMom = {})) : null;
  return startingFive(team).map(p => {
    const eo = effectiveOv(p);
    const qual = clamp((eo - 60) / 40, 0, 1);                        // 0..1: resistência a má fase
    // 1º mapa do torneio p/ esse jogador: semeia do momentum PERSISTENTE dele,
    // em grau menor (×0.6) e decaído pela distância em dias até o último jogo (meia-vida ~45d).
    if (carry && carry[p.id] === undefined) {
      const days = p.momentumDay ? (G.date.getTime() - p.momentumDay) / 86400000 : 999;
      carry[p.id] = clamp(Math.round((p.momentum || 0) * 0.6 * Math.exp(-days / 45)), -10, 10);
    }
    const cm = carry ? carry[p.id] : 0;                              // momentum carregado (torneio + entre-torneios)
    const bias = offFieldBias(p, opp);
    const mentAnchor = clamp(cm + Math.round(bias * 0.5), -10, 10);
    return { p, k: 0, d: 0, a: 0,
      tech: clamp(cm + rnd(-2, 2), -10, 10),
      mental: clamp(mentAnchor + rnd(-2, 2), -10, 10),
      _techBase: cm, _mentBase: mentAnchor, _qual: qual,
      _impact: 0, _rk: 0, _rd: 0 };
  });
}
/* Trajetória "crescente": alta persistência (varia devagar), âncora no momentum carregado,
   e o delta do round por cima. Quedas abaixo da âncora são amortecidas pela qualidade. */
function nextPerf(cur, base, delta, qual) {
  let next = base + (cur - base) * 0.90 + delta;
  if (next < base) next = base + (next - base) * (1 - qual * 0.45);  // bom jogador sofre menos no fundo do poço
  return clamp(Math.round(next), -10, 10);
}
export function beginMatch() {
  M.phase = 'live';
  M.round = 0; M.score = { us: 0, them: 0 }; M.history = []; M.momentum = 0; M.ot = null;
  M.finished = false; M.usEco = 800; M.themEco = 800; M.talkLeft = 1; M.pepLeft = 1; M.talkOpen = false; M.halfTalk = false; M.lastTalk = '';
  M.tacticFit = +(0.4 + Math.random() * 1.2).toFixed(2);
  M.usP = initMatchPlayers(userTeam(), M.opp);
  M.themP = initMatchPlayers(M.opp, userTeam());
  _notify();
  M.timer = null;
  playLoop();
}
function playLoop() {
  clearTimeout(M.timer);   // um relógio por partida: sem isso, pausar e retomar rápido somava relógios e acelerava os rounds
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
  us += positionTeamMod(u) + matchupMod(u, opp) + synergyMod(u);      // encaixe + matchup + sinergias
  them += positionTeamMod(opp) + matchupMod(opp, u) + synergyMod(opp);
  const tac = M.tactic; const aggN = M.aggression;
  const sf = styleFit(u, opp, tac, aggN);
  const base = tac === 'default' ? 1.2 : tac === 'eco-heavy' ? (M.usEco < 2000 ? 3 : -1) : 3.2;
  const tacBonus = (base * sf - 1.2) * (M.tacticFit || 1);
  us += clamp(tacBonus, -4, 6);
  if (M.map) { us += teamMapStrength(u, M.map) * 0.22; them += teamMapStrength(opp, M.map) * 0.22;
    const oppSide = M.side === 'CT' ? 'T' : 'CT';
    us += sideMod(u, M.side, M.map); them += sideMod(opp, oppSide, M.map); }   // vantagem de lado (composição + mapa)
  us += clamp(M.momentum * 0.07, -6, 6); them -= clamp(M.momentum * 0.045, -4, 4);
  us += (M.usEco > 3500 ? 2 : M.usEco < 1200 ? -3 : 0);
  them += (M.themEco > 3500 ? 2 : M.themEco < 1200 ? -3 : 0);
  us += teamPerf(M.usP) * 0.30; them += teamPerf(M.themP) * 0.30;
  const noise = (Math.random() + Math.random() + Math.random() - 1.5) * 5.2;
  const diff = us - them + noise;
  let p = 1 / (1 + Math.pow(10, -diff / ROUND_SCALE));
  return clamp(p, 0.38, 0.62);   // round é coinflip: limita o domínio por round p/ permitir zebra ao longo do mapa
}
function wpick(items, weightFn) { let tot = 0; const ws = items.map(it => { const w = Math.max(0.05, weightFn(it)); tot += w; return w; }); let r = Math.random() * tot; for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; }
function driftRow(x, m, momSign) {
  const p = x.p;
  const impact = x._impact || 0;                          // (kills - mortes) do round anterior — o grosso vem daqui
  let dt = impact * 0.9 + rnd(-1, 1);
  let dm = impact * 0.7 + Math.round(m * 0.012) * momSign + rnd(-1, 1);
  if (p.tr.includes('inconsistente')) dt += rnd(-2, 2);
  if (p.tr.includes('cons')) dt = Math.round(dt * 0.6);
  if (p.tr.includes('pavioCurto') && m * momSign < -25) dm -= 2;
  if (p.tr.includes('sangueFrio') || p.tr.includes('clutchMinister')) dm = Math.max(dm, -1);
  x.tech = nextPerf(x.tech, x._techBase, dt, x._qual);
  x.mental = nextPerf(x.mental, x._mentBase, dm, x._qual);
}
function driftPerf() {
  const m = M.momentum;
  M.usP.forEach(x => driftRow(x, m, 1));
  M.themP.forEach(x => driftRow(x, m, -1));
}
function awardRound(winnerArr, loserArr) {
  [...winnerArr, ...loserArr].forEach(x => { x._rk = 0; x._rd = 0; });
  const loserDeaths = rnd(3, 5);
  const winnerDeaths = rnd(0, Math.min(4, loserDeaths - 1));
  const winnerKills = loserDeaths, loserKills = winnerDeaths;
  for (let i = 0; i < winnerKills; i++) { const x = wpick(winnerArr, it => it.p.attrs.aim + it.tech * 3.5); x.k++; x._rk++; if (Math.random() < 0.3) { const mates = winnerArr.filter(y => y !== x); if (mates.length) { wpick(mates, it => it.p.attrs.util + 10).a++; } } }
  for (let i = 0; i < loserKills; i++) { const x = wpick(loserArr, it => it.p.attrs.aim + it.tech * 3.5); x.k++; x._rk++; }
  for (let i = 0; i < loserDeaths; i++) { const x = wpick(loserArr, it => 120 - it.p.attrs.mov - it.mental * 3); x.d++; x._rd++; }
  for (let i = 0; i < winnerDeaths; i++) { const x = wpick(winnerArr, it => 120 - it.p.attrs.mov - it.mental * 3); x.d++; x._rd++; }
  [...winnerArr, ...loserArr].forEach(x => { x._impact = (x._rk || 0) - (x._rd || 0); });
  const wTop = winnerArr.slice().sort((a, b) => b._rk - a._rk)[0];
  const lTop = loserArr.slice().sort((a, b) => b._rk - a._rk)[0];
  return { winnerKills, loserKills, winnerDeaths, wTop, lTop, survivors: 5 - winnerDeaths };
}
function roundEconLabel(eco) { return eco < 1400 ? 'eco' : eco < 3000 ? 'force-buy' : 'full-buy'; }
function narrateRound(win, info, ctx) {
  const u = ctx.u, opp = ctx.opp; const hero = (win ? info.wTop : info.lTop).p; const heroK = (win ? info.wTop : info.lTop)._rk;
  const villain = (win ? info.lTop : info.wTop).p; const usName = u.name, oppName = opp.name;
  const sc = `${M.score.us}-${M.score.them}`; const usEcoL = roundEconLabel(M.usEco);
  // narração roda ANTES de fechar o round: em prorrogação o ot.us ainda não foi incrementado.
  const otc = M.ot;
  const mapWon = win && (otc ? otc.us === 3 : M.score.us === 13);                             // este round FECHA o mapa
  const mapPoint = win && !mapWon && (otc ? otc.us === 2 : (M.score.us === 12 && M.score.them < 12)); // chega ao match point (falta 1)
  const pistol = (M.round === 1 || M.round === 13);
  if (heroK >= 5) return `🔥 ACE de ${hero.n}! Cinco abates e o round é ${win ? usName : oppName}! "${pick(['QUE JOGADA', 'inacreditável', 'tira ele da tela!', 'é monstruoso'])}"`;
  if (heroK === 4) return pick([`${hero.n} com um QUADRO-KILL gigante leva o round para ${win ? usName : oppName}!`, `4K de ${hero.n}! Segurou tudo sozinho. ${sc}`]);
  if (win && hero.tr.includes('clutchKing') && Math.random() < 0.3) return `🥶 CLUTCH! ${hero.n} no 1v${rnd(2, 3)}, sangue-frio absurdo e ${usName} vira o round! ${sc}`;
  if (!win && villain.tr.includes('clutchKing') && Math.random() < 0.25) return `${villain.n} segura o impossível no clutch e ${oppName} rouba o round. ${sc}`;
  if (pistol) return win ? pick([`PISTOL ROUND para ${usName}! ${hero.n} abre o placar com ${heroK}.`, `${usName} domina a pistola — ${hero.n} brilhando. ${sc}`])
                      : pick([`${oppName} leva a pistola com ${villain.n} afiado.`, `Pistol round dos rivais — ${oppName} larga na frente.`]);
  if (mapWon) return `🏆 ${usName} FECHA O MAPA! ${hero.n} converte o match point e leva ${sc}!`;
  if (mapPoint) return `🎯 MATCH POINT ${usName}! ${hero.n} (${heroK}K) — falta 1 round pro mapa. ${sc}`;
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
  let note = '', cls = win ? 'win' : 'lose', info;
  const ourSide = M.side, usEcoBefore = M.usEco, themEcoBefore = M.themEco;
  if (win) {
    M.score.us++; M.momentum = clamp(M.momentum + rnd(3, 7), -100, 100);
    M.usEco = Math.min(8000, M.usEco + rnd(2500, 4000)); M.themEco = Math.max(400, M.themEco - rnd(1200, 2200));
    info = awardRound(M.usP, M.themP);
    note = narrateRound(true, info, { u, opp });
  } else {
    M.score.them++; M.momentum = clamp(M.momentum - rnd(3, 7), -100, 100);
    M.themEco = Math.min(8000, M.themEco + rnd(2500, 4000)); M.usEco = Math.max(400, M.usEco - rnd(1200, 2200));
    info = awardRound(M.themP, M.usP);
    note = narrateRound(false, info, { u, opp });
  }
  // tipo de fim do round (ícone HLTV), do ponto de vista do vencedor
  const winnerSide = win ? ourSide : (ourSide === 'CT' ? 'T' : 'CT');
  let end;
  if (winnerSide === 'T') end = (info && info.survivors >= 3) ? 'bomb' : (Math.random() < 0.55 ? 'bomb' : 'elim');
  else end = (info && info.loserKills === 0) ? 'elim' : (Math.random() < 0.5 ? 'defuse' : Math.random() < 0.5 ? 'time' : 'elim');
  M.history.unshift({ r: M.round, cls, note, score: `${M.score.us}-${M.score.them}`, side: ourSide, won: win, end, usEco: usEcoBefore, themEco: themEcoBefore, mom: M.momentum });
  const total = M.score.us + M.score.them;
  if (M.ot) { resolveOvertimeRound(win); return; }
  if (M.score.us === 12 && M.score.them === 12) { enterOvertime(); return; }   // 12-12 → prorrogação
  if (M.score.us >= 13 || M.score.them >= 13) { endMatch(M.score.us > M.score.them); return; }
  if (total === 12) { M.side = M.side === 'CT' ? 'T' : 'CT'; M.usEco = 800; M.themEco = 800;
    M.history.unshift({ r: '½', cls: '', note: `Troca de lado — agora você joga ${M.side}. Pausado para ajustes.`, score: `${M.score.us}-${M.score.them}` });
    M.paused = true; M.halfTalk = true; M.talkOpen = true; M.talkLeft = 1; M.pepLeft = 1; M.lastTalk = ''; clearTimeout(M.timer); }
}
/* Prorrogação MR3: cada período = melhor de 6 (3 de um lado, 3 do outro); vence quem fizer 4.
   Começa 12-12, então o mapa fecha em 16 (12+4). Empate 3-3 dispara novo período. */
function otBreak(note) {
  M.history.unshift({ r: 'OT', cls: '', note, score: `${M.score.us}-${M.score.them}` });
  M.paused = true; M.halfTalk = true; M.talkOpen = true; M.talkLeft = 1; M.pepLeft = 1; M.lastTalk = ''; clearTimeout(M.timer);
}
function enterOvertime() {
  M.ot = { us: 0, them: 0, period: 1 };
  M.side = M.side === 'CT' ? 'T' : 'CT'; M.usEco = 10000; M.themEco = 10000;
  otBreak(`12-12! Vai para a PRORROGAÇÃO — você começa ${M.side}. Vence o período quem fizer 4 na melhor de 6; 3-3 joga outra.`);
}
function resolveOvertimeRound(win) {
  const ot = M.ot;
  if (win) ot.us++; else ot.them++;
  if (ot.us === 4) { endMatch(true); return; }
  if (ot.them === 4) { endMatch(false); return; }
  const played = ot.us + ot.them;
  if (played === 6) {                                   // 3-3 → novo período
    ot.period++; ot.us = 0; ot.them = 0;
    M.side = M.side === 'CT' ? 'T' : 'CT'; M.usEco = 10000; M.themEco = 10000;
    otBreak(`Empate 3-3! Prorrogação ${ot.period} — lado trocado, você joga ${M.side}.`);
  } else if (played === 3) {                            // metade do período: troca 3 CT / 3 TR
    M.side = M.side === 'CT' ? 'T' : 'CT'; M.usEco = 10000; M.themEco = 10000;
    M.history.unshift({ r: 'OT', cls: '', note: `Troca de lado na prorrogação — agora ${M.side}.`, score: `${M.score.us}-${M.score.them}` });
  }
}
function endMatch(won) {
  M.finished = true; clearTimeout(M.timer);
  const s = M.series || (M.series = { bo: 1, usMaps: 0, themMaps: 0, maps: [], label: '' });
  s.maps.push({ map: M.map, us: M.score.us, them: M.score.them, won });
  if (won) s.usMaps++; else s.themMaps++;
  const need = Math.floor(s.bo / 2) + 1;
  if (s.usMaps < need && s.themMaps < need) {           // série continua: define já o próximo mapa
    const played = s.maps.map(m => m.map);
    const src = (s.vetoMaps && s.vetoMaps.length) ? s.vetoMaps.filter(m => !played.includes(m)) : MAPS.filter(m => !played.includes(m));
    M.nextMap = pick(src.length ? src : MAPS.filter(m => !played.includes(m)));
  }
  if (G.activeTournament) { const t = G.activeTournament.userKDA || (G.activeTournament.userKDA = {});
    M.usP.forEach(x => { const e = t[x.p.id] || (t[x.p.id] = { k: 0, d: 0, maps: 0 }); e.k += x.k; e.d += x.d; e.maps++; });
    // carrega o momentum do jogador pro próximo mapa/jogo do torneio (sticky, com reversão)
    const pm = G.activeTournament.playerMom || (G.activeTournament.playerMom = {});
    [...M.usP, ...M.themP].forEach(x => { const prev = pm[x.p.id] || 0;
      const next = clamp(Math.round(prev * 0.7 + ((x.tech + x.mental) / 2) * 0.3), -10, 10);
      pm[x.p.id] = next;
      x.p.momentum = next; x.p.momentumDay = G.date.getTime(); });   // persiste p/ carregar entre torneios
    G.activeTournament.liveSeries = snapshotSeries(); }
  saveLocal(); _notify();
}
/* M (a partida) fica fora do save. Ao fim de cada mapa guardamos uma cópia no torneio, para que recarregar
   volte à tela de fim de mapa com o placar da série, em vez de rejogar a série do zero. */
function snapshotSeries() {
  const { opp, t, timer, usP, themP, ...rest } = M;
  const line = xs => xs.map(({ p, ...x }) => ({ ...x, pid: p.id }));
  return { ...rest, oppId: opp.id, usP: line(usP), themP: line(themP) };
}
function restoreLiveSeries() {
  const at = G.activeTournament, s = at && at.liveSeries; if (!s) return;
  const opp = findTeamById(s.oppId);
  const line = (xs, team) => xs.map(({ pid, ...x }) => ({ ...x, p: team.roster.find(p => p.id === pid) }));
  const usP = opp ? line(s.usP, userTeam()) : [], themP = opp ? line(s.themP, opp) : [];
  if (!opp || [...usP, ...themP].some(x => !x.p)) { delete at.liveSeries; return; }
  const { oppId, ...rest } = s;
  M = { ...rest, series: { ...s.series, maps: s.series.maps.slice() }, opp, t: at.t, timer: null, usP, themP };
}
export function startNextMap() {
  const played = M.series.maps.map(m => m.map);
  const src = (M.series.vetoMaps && M.series.vetoMaps.length) ? M.series.vetoMaps.filter(m => !played.includes(m)) : MAPS.filter(m => !played.includes(m));
  let next = M.nextMap;
  if (!next || played.includes(next)) next = pick(src.length ? src : MAPS.filter(m => !played.includes(m)));
  M.map = next; M.nextMap = null;
  M.score = { us: 0, them: 0 }; M.round = 0; M.history = []; M.momentum = 0; M.side = Math.random() < .5 ? 'CT' : 'T';
  M.timeoutsLeft = 4; M.pepLeft = 1; M.finished = false; M.paused = false; M.usEco = 800; M.themEco = 800;
  beginMatch();
}
function perfLabel(x) { const s = x.tech + x.mental; return s >= 9 ? ['Acima', '#46d178'] : s <= -9 ? ['Abaixo', '#f3564e'] : ['Dentro', '#c9d1d9']; }
export { perfLabel };
export function talkToPlayer(pid, dim) {
  if (!M.talkOpen) { toast('Só durante um timeout ou na virada de lado.'); return; }
  if (M.talkLeft <= 0) { toast('Você já conversou com um jogador nesta parada.'); return; }
  const x = M.usP.find(y => y.p.id == pid); if (!x) return;
  M.talkLeft--;
  const u = userTeam(); const p = x.p;
  // receptividade: depende do JOGADOR, do TIME, da RELAÇÃO dele com a org, do PERFIL, do MOMENTO — e de um FATOR ALEATÓRIO.
  let r = 0.5;
  r += (u.morale - 60) * 0.004 + (u.infra.psico || 0) * 0.05;                    // time / staff (psicólogo ajuda)
  r += (p.morale - 65) * 0.006 - clamp((p.frustration || 0) * 0.006, 0, 0.4);     // relação/histórico com a org
  if (p.wantsOut) r -= 0.12;
  const ego = p.ego || 50;
  if (dim === 'tech') r -= (ego - 50) * 0.005;                                    // ego alto detesta cobrança tática
  if (p.tr.includes('pavioCurto')) r -= 0.18;
  if (p.tr.includes('ego') || p.tr.includes('estrela')) r -= 0.06;
  if (p.tr.includes('liderNato') || p.tr.includes('cerebro') || p.tr.includes('veterano')) r += 0.12;
  if (p.tr.includes('sangueFrio')) r += 0.06;
  const perf = x.tech + x.mental;                                                 // como ele está rendendo AGORA
  if (dim === 'mental' && perf < -4) r += 0.12;                                   // cabisbaixo agradece o incentivo
  if (dim === 'tech' && perf > 5) r -= 0.06;                                      // quem já vai bem se irrita com cobrança
  if (M.momentum < -25) r += 0.05;                                               // momento ruim: aceita orientação
  r = clamp(r + (Math.random() * 0.24 - 0.12), 0.08, 0.95);                       // fator aleatório
  // desfecho enviesado pela receptividade — pode ajudar muito, pouco, nada, ou sair pela culatra
  const w = { bigUp: 1.5 + r * 4, smallUp: 3 + r * 2, none: 2.5, smallDown: 2.5 + (1 - r) * 2, bigDown: 1 + (1 - r) * 3.5 };
  const tot = w.bigUp + w.smallUp + w.none + w.smallDown + w.bigDown; let rr = Math.random() * tot;
  const o = (rr -= w.bigUp) < 0 ? 'bigUp' : (rr -= w.smallUp) < 0 ? 'smallUp' : (rr -= w.none) < 0 ? 'none' : (rr -= w.smallDown) < 0 ? 'smallDown' : 'bigDown';
  const bonus = dim === 'mental' ? (u.infra.psico || 0) : Math.round(u.coach.tactic * 0.02);
  const better = dim === 'mental' ? 'recuperou a confiança 💪' : 'ajustou a leitura 🎯';
  const eff: any = {
    bigUp:    { a: rnd(3, 5) + bonus,                                   fr: -2, txt: `${p.n} ${better} ({a}).` },
    smallUp:  { a: rnd(1, 2) + Math.round(bonus / 2),                   fr: 0,  txt: `${p.n} ouviu e melhorou um pouco ({a}).` },
    none:     { a: 0,                                                   fr: 0,  txt: `😐 ${p.n} ouviu, mas não mudou nada.` },
    smallDown:{ a: -rnd(1, 3),                                          fr: 3,  txt: `😕 ${p.n} não curtiu muito a conversa ({a}).` },
    bigDown:  { a: -rnd(3, 5) - (p.tr.includes('pavioCurto') ? 2 : 0),  fr: 6,  txt: `⚠️ ${p.n} ${p.tr.includes('pavioCurto') ? 'explodiu com a cobrança' : 'não gostou nada da conversa'} e fechou a cara ({a}).` },
  }[o];
  const amt = eff.a;
  if (dim === 'mental') x.mental = clamp(x.mental + amt, -10, 10); else x.tech = clamp(x.tech + amt, -10, 10);
  if (eff.fr) p.frustration = clamp((p.frustration || 0) + eff.fr, 0, 100);       // conversa ruim cobra caro na relação (fica pro futuro)
  M.lastTalk = eff.txt.replace('{a}', `${amt >= 0 ? '+' : ''}${amt}`);
  _notify();
}
/* match live controls */
export function setMatchSetup(partial) { Object.assign(M, partial); _notify(); }
export function startMatchMap() { if (!M.map) return; beginMatch(); }   // veto define M.map antes de iniciar
export function leaveMatchSetup() { M = null; _notify(); }
export function setSpeed(v) { M.speed = v; _notify(); }
export function togglePause() { M.paused = !M.paused; M.talkOpen = false; if (!M.paused) { M.halfTalk = false; playLoop(); } _notify(); }   // pause tático não abre janela de conversa
export function callTimeout() {
  if (M.timeoutsLeft <= 0) return;
  M.timeoutsLeft--;
  M.momentum = Math.round(M.momentum * 0.85);                  // atenua levemente o momentum p/ os dois lados (mais perto de zero)
  M.tacticFit = clamp(M.tacticFit + (Math.random() * 0.4 - 0.12), 0.3, 1.7);
  M.paused = true; M.talkOpen = true; M.halfTalk = false; M.talkLeft = 1; M.pepLeft = 1; M.lastTalk = ''; clearTimeout(M.timer); _notify();
}
export function pepTalk() {
  if (!M.talkOpen) { toast('Só durante um timeout ou na virada de lado.'); return null; }
  if (M.pepLeft <= 0) { toast('Você já fez o pep talk nesta parada.'); return null; }
  M.pepLeft--;
  const u = userTeam();
  // receptividade do time a esse tipo de motivação (coach motivador + moral + psicólogo), com ruído
  const recept = clamp((u.coach.motivation - 40) / 60 * 0.5 + (u.morale - 50) / 50 * 0.3 + (u.infra.psico > 0 ? 0.2 : 0) + (Math.random() * 0.3 - 0.15), 0, 1);
  // distribuição enviesada pela receptividade, mas sempre imprevisível: pode ser grande p/ cima/baixo, pequeno, ou nada
  const w = { bigUp: 2 + recept * 4, smallUp: 3 + recept * 2, none: 3, smallDown: 3 + (1 - recept) * 2, bigDown: 2 + (1 - recept) * 4 };
  const tot = w.bigUp + w.smallUp + w.none + w.smallDown + w.bigDown; let r = Math.random() * tot;
  const o = (r -= w.bigUp) < 0 ? 'bigUp' : (r -= w.smallUp) < 0 ? 'smallUp' : (r -= w.none) < 0 ? 'none' : (r -= w.smallDown) < 0 ? 'smallDown' : 'bigDown';
  const eff = {
    bigUp:    { m: () => rnd(4, 7),   mo: rnd(8, 16),  txt: '🔥 O discurso pegou fogo — o time se levantou!' },
    smallUp:  { m: () => rnd(1, 3),   mo: rnd(2, 6),   txt: '👍 Deu uma animada leve no time.' },
    none:     { m: () => 0,           mo: 0,           txt: '😐 O discurso caiu no vazio — sem efeito.' },
    smallDown:{ m: () => -rnd(1, 3),  mo: -rnd(2, 6),  txt: '😕 Não soou bem; o time ficou meio abalado.' },
    bigDown:  { m: () => -rnd(4, 7),  mo: -rnd(8, 16), txt: '😬 Saiu pela culatra — o time travou!' },
  }[o];
  M.momentum = clamp(M.momentum + eff.mo, -100, 100);
  M.usP.forEach(x => x.mental = clamp(x.mental + eff.m(), -10, 10));
  M.lastTalk = eff.txt;
  _notify();
  return o;
}
export function setLiveTactic(t) { M.tactic = t; _notify(); }
export function setLiveAgg(v) { M.aggression = v; _notify(); }
export function seriesNeed() { return Math.floor(M.series.bo / 2) + 1; }

function travelCost(t, team) {
  const home = team.country;
  const far = ['us', 'ca', 'br', 'mn', 'au', 'sr'];
  let c = 2;
  if (t.country !== home) c += 2;
  if (far.includes(t.country) && !far.includes(home)) c += 3;
  if (team.infra.nutri > 0) c -= 2;
  return Math.max(1, c);
}

/* ---------------- TRANSFERS ---------------- */
function findPlayerById(id) {
  for (const t of G.world) { const p = t.roster.find(x => x.id == id); if (p) return p; }
  return G.freeAgents.find(x => x.id == id);
}
function ownerTeamOf(playerId) { return G.world.find(t => t.roster.some(p => p.id == playerId)); }
export { findPlayerById, findTeamById, ownerTeamOf };

/* TRAVA DE REVENDA: quem chega só pode ser vendido depois de 90 dias, e quem sai só volta a negociar com você depois de 90.
   Fecha a compra e revenda com lucro dentro da mesma janela. Devolvem a data de liberação, ou null se já está livre. */
const MARKET_LOCK_DAYS = 90;
const lockUntil = day => { const end = day == null ? 0 : day + MARKET_LOCK_DAYS * DAY_MS; return end > G.date.getTime() ? new Date(end) : null; };
export function saleLock(player) { return lockUntil(player.joinedDay); }
export function signLock(player) { return lockUntil(player.leftDay); }
function standardBuyout(p) { return Math.round(p.value * (p.tr.includes('estrela') ? 5 : p.contract >= 3 ? 4 : 3.2)); }
/* saída do time do usuário: marca a data e, no clube novo, a cláusula volta ao padrão */
function markLeft(player) { player.leftDay = G.date.getTime(); player.joinedDay = null; player.buyout = standardBuyout(player); }
export function startTransfer(player, fromTeam) {
  const u = userTeam();
  const back = signLock(player);
  if (back) { toast(`${player.n} acabou de sair do seu time. Volta a negociar em ${fmtDate(back)}.`); return; }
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
export function getNegotiation(id) { return (G.negotiations || []).find(n => n.id == id) || null; }
export function submitClubOffer(player, team, fee, buyoutPaid, negId: any = null) {
  let neg = negId != null ? G.negotiations.find(n => n.id == negId) : null;
  if (neg) { neg.fee = fee; neg.buyoutPaid = buyoutPaid; neg.stage = 'clubPending'; neg.counterFee = undefined;
    neg.replyDate = G.date.getTime() + 86400000 * rnd(1, 2); }
  else {
    neg = { id: Date.now() + Math.floor(Math.random() * 999), playerId: player.id, playerName: player.n, playerNat: player.nat,
      fromTeamId: team.id, fromTeamName: team.name, fee, buyoutPaid, stage: 'clubPending',
      replyDate: G.date.getTime() + 86400000 * rnd(1, 2), terms: null };
    G.negotiations.push(neg);
  }
  // cláusula paga = liberação obrigatória e imediata → já cai na negociação de contrato
  if (buyoutPaid) {
    neg.acceptedFee = neg.fee; neg.stage = 'clubAccepted';
    pushNews('bom', 'Mercado', `Cláusula paga — ${team.name} liberou ${player.n} na hora!`, `Liberação imediata por ${fmtFull(neg.fee)}. Agora acerte o contrato com o jogador.`);
    saveLocal();
    openModal({ type: 'contract', playerId: player.id, fromTeamId: team.id, negId: neg.id });
    return;
  }
  pushNews('serio', 'Mercado', `${negId != null ? 'Nova proposta' : 'Proposta'} enviada: ${fmtMoney(fee)} por ${player.n} (${team.name}).`,
    `Você ofereceu ${fmtFull(fee)} ao ${team.name}. Aguarde 1–2 dias pela resposta. Acompanhe em Mercado › Negociações.`);
  closeModal(); saveLocal(); render();
}
/* ---- Negociação de contrato DINÂMICA (em tela, meio-termo a cada rodada, com fadiga) ----
   Dimensões: cada uma tem um ideal (o sonho do jogador), direção (dir +1 = quanto maior melhor
   p/ ele; -1 = quanto menor melhor) e peso (importância). A satisfação considera TODAS elas. */
function negoDims(player, u?, fromTeam?) {
  const vet = player.age >= 29;
  const ego = player.ego || 50;
  const form = player.form || 0;                         // momento
  const proj = player.potential || player.ov;
  const gap = proj - player.ov;                          // potencial ainda por desabrochar
  const quality = Math.max(player.ov, proj);             // capacidade + potencial (o maior domina)
  const elite = quality >= 82;
  const expSal = expectedSalary(player);
  const val = player.value || 0;
  // ir p/ time MELHOR (rank menor que o atual) reduz exigência; pior aumenta. (+ = destino melhor)
  const moveEase = (fromTeam && u) ? clamp((fromTeam.rank - u.rank) * 0.004, -0.10, 0.12) : 0;
  // salário ideal: base + momento + ego + potencial, atenuado se o destino for um upgrade
  const salMult = 1.28 + clamp(form * 0.004, -0.08, 0.10) + (ego > 68 ? 0.08 : 0) + (gap > 8 ? 0.06 : 0) - moveEase;
  const idealSal = Math.round(expSal * salMult / 500) * 500;
  // multa rescisória = indenização se dispensado → quanto MAIOR melhor p/ ele; escala com o salário
  const months = clamp(13 + (vet ? 3 : 0) + (ego > 68 ? 2 : 0) - Math.round(moveEase * 15), 9, 20);
  const idealMulta = Math.round(idealSal * months / 5000) * 5000;
  // DURAÇÃO: preferência = BLEND (não binário). Velho → prefere LONGO (vai declinar, quer segurança);
  // craque/qualidade alta → prefere CURTO (controle da carreira); muito potencial a desabrochar → CURTO.
  // Os fatores se somam/cancelam; o peso cresce quando a preferência é forte. Ninguém RECUSA o oposto.
  const durPref = clamp((player.age - 26) * 0.06 + (76 - quality) * 0.04 - gap * 0.03, -1.1, 1.1);   // + = prefere longo
  const idealYears = clamp(Math.round(2.5 + durPref * 1.4), 1, 4);
  const years = { key: 'years', ideal: idealYears, dir: durPref >= 0 ? 1 : -1, w: 0.3 + Math.min(0.6, Math.abs(durPref) * 0.55), step: 1 };
  return [
    { key: 'salary', ideal: idealSal,                                dir: +1, w: 1.0 + (ego > 68 ? 0.5 : 0) + (vet ? 0.3 : 0), step: 500, stubborn: ego > 74 },
    years,
    { key: 'prize',  ideal: 16 + (ego > 68 ? 6 : 0) + (form > 5 ? 3 : 0), dir: +1, w: 0.5, step: 1 },
    { key: 'multa',  ideal: idealMulta,                              dir: +1, w: 0.9, step: 5000 },
    { key: 'buyout', ideal: Math.round(val * (elite ? 2.0 : 2.6) / 1000) * 1000, dir: -1, w: 0.2, step: 1000 },
    { key: 'profit', ideal: 6 + (vet ? 2 : 0),                       dir: +1, w: 0.2, step: 1 },
  ];
}
function satOf(off, ref, dir) { if (ref <= 0) return 1; return dir > 0 ? off / ref : (off <= 0 ? 2 : ref / off); }
const GRIPE = { salary: 'quer salário mais alto', years: 'quer contrato mais longo', prize: 'quer fatia maior da premiação', profit: 'quer mais participação no lucro', buyout: 'quer um buyout mais baixo', multa: 'quer uma multa rescisória maior (proteção se for dispensado)' };
/** valores dos sonhos do jogador (pré-preenche a tela ao abrir) */
export function contractIdeal(player, u?, fromTeam?) { const o: any = {}; negoDims(player, u, fromTeam).forEach(x => o[x.key] = x.ideal); return o; }
/** paciência inicial (energia da negociação). Some conforme a fadiga progressiva; alto = aguenta mais. */
export function contractPatience(player) { const ego = player.ego || 50; return clamp(100 + (ego < 55 ? 18 : 0) + (player.age <= 23 ? 12 : 0) - (ego > 72 ? 24 : 0), 60, 140); }
/** valor do PACOTE vs o ideal (0..1 p/ exibição). Over-pagar um campo compensa outro (teto 1.4);
    violar o piso teimoso (ego alto no salário) derruba tudo. */
export function offerHappiness(player, offer, u?, fromTeam?) {
  const dims = negoDims(player, u, fromTeam); let wsum = 0, s = 0, stub = false;
  dims.forEach(x => { const sat = satOf(offer[x.key] ?? 0, x.ideal, x.dir); wsum += x.w; s += x.w * Math.min(1.4, sat); if (x.stubborn && sat < 0.9) stub = true; });
  return wsum ? clamp((s / wsum) * (stub ? 0.6 : 1), 0, 1) : 1;
}
/** ESTIMATIVA de humor p/ a UI: banda grosseira + viés estável por jogador, pra o usuário
    nunca ter certeza exata de quão perto está do que o jogador quer. */
const MOOD = ['Contrariado', 'Meio frio', 'Em cima do muro', 'Parece interessado', 'Parece empolgado'];
export function contractMoodEstimate(player, offer, u?, fromTeam?) {
  const h = offerHappiness(player, offer, u, fromTeam);
  const bias = ((hash(player.n + '#mood') % 17) - 8) / 100;         // ±8% de viés, estável por jogador
  const est = clamp(h + bias, 0, 1);
  const band = est >= 0.93 ? 4 : est >= 0.84 ? 3 : est >= 0.74 ? 2 : est >= 0.6 ? 1 : 0;
  return { band, label: MOOD[band] };
}
/** avalia a proposta. Modelo de PACOTE (compensação entre campos) + FADIGA PROGRESSIVA (a paciência
    drena rápido quando você não melhora / fica longe da régua, devagar quando evolui de verdade). */
export function evalOffer(player, offer, patience, lastScore, u?, fromTeam?) {
  const dims = negoDims(player, u, fromTeam);
  let wsum = 0, pkg = 0, stubViol = false; const gripes: any[] = []; const display: any = {};
  dims.forEach(x => {
    const off = offer[x.key] ?? 0; const sat = satOf(off, x.ideal, x.dir);
    wsum += x.w; pkg += x.w * Math.min(1.4, sat);                    // pacote: over-pagar compensa (teto 1.4)
    if (x.stubborn && sat < 0.9) stubViol = true;                    // piso duro (não troca esse por outros)
    const short = x.dir > 0 ? off < x.ideal - 1e-6 : off > x.ideal + 1e-6;
    if (short) {
      gripes.push({ key: x.key, score: x.w * (1 - Math.min(1, sat)), stubborn: x.stubborn, dir: x.dir });
      display[x.key] = x.stubborn ? x.ideal : Math.round(((off + x.ideal) / 2) / x.step) * x.step;   // sugere meio-termo rumo ao ideal
    } else display[x.key] = off;
  });
  const score = pkg / wsum;                                           // ~1 = pacote tão valioso quanto o ideal dele
  const BAR = 0.97;
  if (score >= BAR && !stubViol) return { outcome: 'accept', score };
  if (score < 0.62) return { outcome: 'walk', reason: 'lowball', score };
  // fadiga progressiva
  const gap = Math.max(0, BAR - score);
  const improved = lastScore != null && score > lastScore + 0.004;
  const stalled = lastScore != null && score <= lastScore + 0.004;
  let cost = 15 + gap * 140 + (stalled ? 26 : 0) + (stubViol ? 16 : 0);
  if (improved) cost *= 0.5;                                          // melhora real poupa paciência
  const newPat = Math.round(patience - cost);
  if (newPat <= 0) return { outcome: 'walk', reason: 'fatigue', score };
  gripes.sort((a, b) => b.score - a.score);
  const top = gripes.slice(0, 2).map(g => g.key === 'years'
    ? (g.dir < 0 ? 'quer um contrato mais curto (controle da carreira)' : 'quer um contrato mais longo (segurança)')
    : GRIPE[g.key]);
  const stub = gripes.find(g => g.stubborn);
  const feedback = (stubViol && stub ? `No ${stub.key === 'salary' ? 'salário' : stub.key} ele não abre mão. ` : '')
    + `Ele ${top.join(' e ')}. Suba esse campo ou compense em outro — o pacote precisa valer mais.`;
  return { outcome: 'counter', display, feedback, score, patience: newPat };
}
/** fecha o contrato no acordo atual (chamado quando evalOffer retorna 'accept') */
export function acceptContractDeal(playerId, fromTeamId, negId, terms) {
  const player = findPlayerById(playerId); if (!player) return;
  const signing = fromTeamId == null ? Math.round((player.value || 0) * 0.25) : 0;
  const full = { salary: terms.salary, years: terms.years, prize: terms.prize, profit: terms.profit, buyout: terms.buyout, multa: terms.multa, signing };
  let neg = negId ? G.negotiations.find(n => n.id == negId) : null;
  if (neg) { neg.terms = full; }
  else { neg = { id: Date.now() + Math.floor(Math.random() * 999), playerId: player.id, playerName: player.n, playerNat: player.nat,
    fromTeamId: null, fromTeamName: 'Agente livre', fee: signing, buyoutPaid: false, stage: 'ready', terms: full }; G.negotiations.push(neg); }
  neg.stage = 'ready';
  closeModal();
  completeTransfer(neg);
  if (neg.stage === 'done') toast(`✍️ ${player.n} assinou com você!`);
  saveLocal(); render();
}
/** jogador abandona: proposta insultuosa ('lowball') ou negociação arrastada ('fatigue') */
export function abandonContract(playerId, negId, reason) {
  const player = findPlayerById(playerId);
  if (negId) { const neg = G.negotiations.find(n => n.id == negId); if (neg) neg.stage = 'failed'; }
  const msg = reason === 'lowball' ? 'Ele achou a proposta um desrespeito e encerrou a conversa.' : 'A negociação se arrastou demais e ele perdeu o interesse.';
  if (player) { pushNews('ruim', 'Mercado', `${player.n} encerrou a negociação.`, msg); toast(`${player.n} saiu da negociação.`); }
  closeModal(); saveLocal(); render();
}
export function submitContract(playerId, fromTeamId, negId, terms) {
  const player = findPlayerById(playerId); if (!player) return;
  let neg = negId ? G.negotiations.find(n => n.id == negId) : null;
  if (neg) { neg.terms = terms; neg.stage = 'playerPending'; }
  else { neg = { id: Date.now() + Math.floor(Math.random() * 999), playerId: player.id, playerName: player.n, playerNat: player.nat,
    fromTeamId: null, fromTeamName: 'Agente livre', fee: terms.signing, buyoutPaid: false, stage: 'playerPending', terms }; G.negotiations.push(neg); }
  closeModal();
  playerDecision(neg);                       // negociação em tempo real: o jogador responde na hora
  // feedback imediato na tela (o detalhe completo também vai pra Notícias)
  if (neg.stage === 'done') toast(`✍️ ${player.n} assinou com você!`);
  else if (neg.stage === 'playerCountered') toast(`${player.n} topa, mas fez uma exigência — veja em Mercado › Negociações.`);
  else if (neg.stage === 'failed') toast(`${player.n} não aceitou a proposta.`);
  saveLocal(); render();
}
/* há uma negociação aguardando a SUA resposta? (libera p/ contrato, contraproposta de clube ou de jogador) */
function userNegPending() { return (G.negotiations || []).some(n => ['clubAccepted', 'clubCountered', 'playerCountered'].includes(n.stage)); }
export { userNegPending };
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
function teamAvgOv(t) { const f = startingFive(t); return f.length ? f.reduce((a, p) => a + p.ov, 0) / f.length : 60; }
/* Avalia o PACOTE de contrato pela ótica do jogador. Preferências NÃO são aleatórias:
   derivam de idade/potencial/ego; e há puxões situacionais (time comprador briga por título,
   química no time atual segura, qualidade dos futuros companheiros atrai). */
/* fonte ÚNICA da expectativa salarial — usada tanto na aceitação (evaluateContract)
   quanto no que a UI mostra ("espera ~X"). Antes a UI usava outra fórmula (sem piso),
   por isso sugeria valores muito abaixo do que o jogador de fato aceitava. */
export function expectedSalary(player) { return Math.max(8000, Math.round((player.value || 0) * 0.013)); }
/* salário que costuma destravar o aceite (mesmo alvo do contra-pedido de salário) */
export function salaryAsk(player) { return Math.round(expectedSalary(player) * 1.18 / 1000) * 1000; }
function evaluateContract(player, terms, u, fromTeam) {
  const expected = expectedSalary(player);
  const young = player.age <= 23 && (player.potential || 0) > player.ov + 4;
  const vet = player.age >= 29;
  // pesos por dimensão (determinísticos pelo perfil)
  const w = { sal: 1.0, yrs: 0.5, prize: 0.45 };
  if (young) { w.yrs += 0.6; w.prize += 0.35; w.sal -= 0.15; }   // jovem: segurança + projeto
  if (vet) { w.sal += 0.4; w.prize += 0.3; w.yrs -= 0.3; }        // veterano: dinheiro agora
  if ((player.ego || 50) > 68) w.sal += 0.35;                     // ego alto: salário/status
  // quão bem a oferta atende cada dimensão (1.0 = par)
  const salScore = (terms.salary || 0) / expected;
  const yrsScore = clamp((terms.years || 2) / 2.5, 0.3, 1.6);
  const prizeScore = (terms.prize || 0) / 12;
  const wsum = w.sal + w.yrs + w.prize;
  const offer = (w.sal * salScore + w.yrs * yrsScore + w.prize * prizeScore) / wsum;
  // modificadores situacionais
  let situ = u.rank <= 4 ? 0.18 : u.rank <= 10 ? 0.08 : u.rank > 20 ? -0.10 : 0;   // comprador briga por título?
  situ += clamp((teamAvgOv(u) - 80) * 0.012, -0.12, 0.18);                          // futuros companheiros fortes atraem
  let note = '';
  if (fromTeam) {
    const chem = computeChemistry(fromTeam);
    situ -= clamp((chem - 55) * 0.005, 0, 0.22);                                    // química alta no time atual segura
    situ += clamp((fromTeam.rank - u.rank) * 0.010, -0.18, 0.18);                   // sair p/ time melhor atrai; pior, repele
    if (chem >= 70) note = `Ele está entrosado no ${fromTeam.name}. `;
    else if (fromTeam.rank < u.rank) note = `Ele já está num time mais forte (${fromTeam.name}). `;
  }
  if (young && u.rank <= 6) situ += 0.08;                                           // jovem ama projeto vencedor
  const score = offer + situ;
  // o que ele mais quer = dimensão de maior peso onde está mais aquém
  const gaps = [
    { field: 'salary', w: w.sal, score: salScore, value: salaryAsk(player), label: `salário de ${fmtMoney(salaryAsk(player))}/mês` },
    { field: 'prize', w: w.prize, score: prizeScore, value: Math.min(35, (terms.prize || 0) + 7), label: `${Math.min(35, (terms.prize || 0) + 7)}% de premiação` },
    { field: 'years', w: w.yrs, score: yrsScore, value: Math.min(4, (terms.years || 2) + 1), label: `contrato de ${Math.min(4, (terms.years || 2) + 1)} anos` },
  ];
  const want = gaps.filter(g => g.score < 1.05).sort((a, b) => (b.w * (1.1 - b.score)) - (a.w * (1.1 - a.score)))[0] || gaps[0];
  const perfil = young ? 'jovem em ascensão' : vet ? 'veterano' : 'no auge';
  return { score, want, expected, reason: `${note}Como ${perfil}${u.rank <= 6 ? ' e seu time briga por título' : ''}, ele valoriza ${want.field === 'salary' ? 'salário' : want.field === 'prize' ? 'premiação' : 'estabilidade'}.` };
}
function playerDecision(neg) {
  const player = findPlayerById(neg.playerId); const u = userTeam();
  if (!player) { neg.stage = 'failed'; return; }
  const fromTeam = neg.fromTeamId != null ? findTeamById(neg.fromTeamId) : null;
  const ev = evaluateContract(player, neg.terms || {}, u, fromTeam);
  if (ev.score >= 1.0) { neg.stage = 'ready'; completeTransfer(neg); }
  else if (ev.score >= 0.82) {
    neg.counterField = ev.want.field; neg.counterValue = ev.want.value;
    neg.wantSalary = ev.want.field === 'salary' ? ev.want.value : (neg.terms.salary || ev.expected);
    neg.stage = 'playerCountered';
    pushNews('serio', 'Mercado', `${player.n} topa, mas quer ${ev.want.label}.`, `${ev.reason} Aceite a exigência ou desista em Negociações.`);
  } else {
    neg.stage = 'failed';
    const base = `${ev.reason} A proposta não foi convincente.`;
    if (neg.fromTeamId != null && neg.acceptedFee) pushNews('ruim', 'Mercado', `${player.n} recusou o contrato. Negócio cancelado.`, `${base} A liberação do clube se perdeu.`);
    else pushNews('ruim', 'Mercado', `${player.n} recusou sua proposta.`, `${base} Melhore o pacote (salário, premiação ou duração — conforme o perfil dele).`, { type: 'reoffer', negId: neg.id, playerId: player.id });
  }
}
export function acceptPlayerCounter(negId) {
  const neg = G.negotiations.find(n => n.id == negId); if (!neg) return;
  if (neg.counterField === 'prize') neg.terms.prize = neg.counterValue;
  else if (neg.counterField === 'years') neg.terms.years = neg.counterValue;
  else neg.terms.salary = neg.counterValue || neg.wantSalary;
  neg.stage = 'ready'; completeTransfer(neg); saveLocal(); render();
}
function completeTransfer(neg) {
  const u = userTeam(); const player = findPlayerById(neg.playerId);
  if (!player || signLock(player)) { neg.stage = 'failed'; return; }
  const fee = neg.fromTeamId != null ? neg.acceptedFee : (neg.terms.signing || 0);
  if (u.budget < fee) { neg.stage = 'failed'; pushNews('ruim', 'Mercado', `Negócio por ${player.n} caiu: caixa insuficiente (${fmtMoney(fee)}).`); return; }
  if (u.roster.length >= 7) { neg.stage = 'failed'; pushNews('ruim', 'Mercado', `Elenco cheio — não foi possível registrar ${player.n}.`); return; }
  u.budget -= fee;
  recordFinance('out', 'transferencia', fee, `Contratação de ${player.n}${neg.fromTeamId != null ? '' : ' (agente livre)'}`);
  const src = neg.fromTeamId != null ? findTeamById(neg.fromTeamId) : null;
  if (src) { src.roster = src.roster.filter(p => p.id !== player.id); src.budget += fee; player.exTeamId = src.id; }
  else { G.freeAgents = G.freeAgents.filter(p => p.id !== player.id); }
  player.salary = neg.terms.salary; player.contract = neg.terms.years; player.prizeShare = neg.terms.prize; player.profitShare = neg.terms.profit; player.buyout = neg.terms.buyout;
  player.frustration = 0; player.wantsOut = false; player.demandPending = null; player.benched = u.roster.filter(p => !p.benched).length >= 5;
  player.joinedDay = G.date.getTime();
  u.roster.push(player);
  computeChemistry(u);
  G.transferLog.unshift({ in: player.n, from: src ? src.name : 'Agente livre', price: fee, date: fmtDate(G.date) });
  neg.stage = 'done';
  pushNews('bom', 'Mercado', `✍️ Oficial: ${player.n} é o novo reforço da ${u.name}`,
    `Está fechado. A ${u.name} anunciou a contratação de ${player.n} (${player.age} anos, ${player.nat ? flag(player.nat) + ' ' : ''}OV ${player.ov})${src ? `, que estava no ${src.name}` : ', que estava livre no mercado'}, num acordo que movimenta ${fmtMoney(fee)}.\n\n${player.ov >= 82 ? `Trata-se de uma contratação de peso: um ${(player.roles && player.roles[0]) || 'jogador'} de nível internacional que chega para elevar imediatamente o teto da equipe.` : `Aposta com espaço para crescer — potencial ${potentialLabel(player)} — que a comissão vê como peça de rotação e projeto de médio prazo.`} ${src ? `Do outro lado, o ${src.name} perde uma peça e já corre atrás de reposição antes do próximo evento.` : ''}\n\nJogador: ${player.n} (OV ${player.ov})\nFunção: ${(player.roles && player.roles[0]) || '—'}\nOrigem: ${src ? src.name : 'Agente livre'}\nValor da transferência: ${fmtMoney(fee)}\nSalário: ${fmtMoney(player.salary)}/mês\nContrato: ${player.contract} ano(s)\nPotencial: ${potentialLabel(player)}`);
  if (src) replenishTeam(src);
}
export function withdrawNegotiation(negId) {
  const neg = G.negotiations.find(n => n.id == negId); if (!neg) return;
  neg.stage = 'failed'; pushNews('serio', 'Mercado', `Você desistiu da negociação por ${neg.playerName}.`);
  saveLocal(); render();
}
/* reabre a proposta de contrato a partir da notícia de recusa, já pré-preenchida com a oferta anterior.
   Só faz sentido para agente livre (numa compra de clube a liberação se perde na recusa). */
export function reopenContractOffer(negId) {
  const neg = G.negotiations.find(n => n.id == negId);
  if (!neg) { toast('Essa negociação não está mais disponível.'); return; }
  const u = userTeam(); const player = findPlayerById(neg.playerId);
  if (!player) { toast('Jogador indisponível.'); return; }
  if (neg.fromTeamId == null && !(G.freeAgents || []).some(p => p.id === player.id)) { toast(`${player.n} já não está no mercado de agentes livres.`); return; }
  if (u.roster.some(p => p.id === player.id)) { toast(`${player.n} já está no seu elenco.`); return; }
  if (u.roster.length >= 7) { toast('Elenco cheio (máx 7). Dispense ou venda alguém antes.'); return; }
  if (G.negotiations.some(n => n.playerId === player.id && n.id !== neg.id && !['failed', 'done'].includes(n.stage))) { toast('Já existe uma negociação em andamento por esse jogador.'); return; }
  openModal({ type: 'contract', playerId: player.id, fromTeamId: neg.fromTeamId, negId: neg.id });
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

/* ---------------- MERCADO DA IA (janela) ---------------- */
function aiTransferFee(p) { return Math.round(p.value * (1.0 + Math.random() * 0.45)); }   // 1.0–1.45× o valor (mercado mais caro)
function bestAiBuyer(player, fromTeam) {
  return G.world.filter(t => !t.isUser && t !== fromTeam && t.roster.length < 7 && t.budget >= player.value * 0.9)
    .sort((a, b) => b.budget - a.budget)[0] || null;
}
function aiTransfer(player, fromTeam, toTeam) {
  const fee = aiTransferFee(player);
  fromTeam.roster = fromTeam.roster.filter(p => p.id !== player.id); fromTeam.budget += fee;
  toTeam.budget -= fee; player.exTeamId = fromTeam.id;
  player.frustration = 0; player.wantsOut = false; player.demandPending = null;
  player.benched = toTeam.roster.filter(p => !p.benched).length >= 5;
  toTeam.roster.push(player);
  G.transferLog.unshift({ out: player.n, from: fromTeam.name, to: toTeam.name, price: fee, date: fmtDate(G.date), ai: true });
  if (player.ov >= 78) pushNews('serio', 'Mercado', `🔁 ${player.n} (OV ${player.ov}) saiu do ${fromTeam.name} para o ${toTeam.name} por ${fmtMoney(fee)}.`);
  if (fromTeam.roster.length < 5) replenishTeam(fromTeam);
  computeChemistry(fromTeam); computeChemistry(toTeam);
}
function promoteYouthAI(team) {
  const five = startingFive(team);
  const vet = five.filter(p => p.age >= (p.declineAge || 32)).sort((a, b) => a.ov - b.ov)[0];
  const prospect = team.roster.filter(p => p.benched && p.age <= 22 && (p.potential || 0) > p.ov + 4).sort((a, b) => (b.potential || 0) - (a.potential || 0))[0];
  if (!vet || !prospect) return;
  vet.benched = true; prospect.benched = false; computeChemistry(team);
  if (prospect.ov >= 72 || (team.rank || 30) <= 16) pushNews('serio', 'Base', `🌱 ${team.name} promoveu a jovem promessa ${prospect.n} (${prospect.age}a) ao time titular.`);
}
/* roda 1×/mês durante a janela: resolve vontades de saída e faz upgrades proativos */
function aiMarketTick() {
  if (!isWindowOpen()) return;
  const ais = () => G.world.filter(t => !t.isUser);
  let moves = 0; const MAX = 8;
  // (1) vontades: segura renovando OU vende p/ outro time da IA
  ais().forEach(team => {
    team.roster.slice().forEach(p => {
      if (moves >= MAX) return;
      if (!p.wantsOut && !(p.demandPending && Math.random() < 0.4)) return;
      const canRenew = team.budget > p.salary * 12;
      if (canRenew && Math.random() < 0.5) {
        p.salary = Math.round(p.salary * 1.2); p.contract = Math.max(p.contract || 1, 2);
        p.frustration = clamp((p.frustration || 0) - 55, 0, 100); p.wantsOut = false; p.demandPending = null;
      } else if (team.roster.length > 5) {
        const buyer = bestAiBuyer(p, team);
        if (buyer) { aiTransfer(p, team, buyer); moves++; }
      }
    });
  });
  // (2) upgrades proativos: troca o pior titular por um agente livre melhor, ou promove jovem
  ais().forEach(team => {
    if (moves >= MAX || team.roster.length < 5) return;
    const chance = clamp(0.15 + team.budget / 3000000, 0.15, 0.6);
    if (Math.random() > chance) return;
    const weakest = startingFive(team).slice().sort((a, b) => a.ov - b.ov)[0]; if (!weakest) return;
    const target = G.freeAgents.filter(fp => fp.ov >= weakest.ov + 2 && valueOf(fp) <= team.budget * 0.6).sort((a, b) => b.ov - a.ov)[0];
    if (!target) { promoteYouthAI(team); return; }
    G.freeAgents = G.freeAgents.filter(p => p !== target);
    team.budget -= Math.round(valueOf(target) * 0.9);
    target.benched = false; target.frustration = 0; target.wantsOut = false; target.demandPending = null;
    team.roster.push(target); weakest.benched = true;
    if (team.roster.length > 7) {                          // mantém elenco enxuto
      const cut = team.roster.filter(p => p.benched).sort((a, b) => a.ov - b.ov)[0] || weakest;
      team.roster = team.roster.filter(p => p.id !== cut.id); cut.benched = false; G.freeAgents.push(cut);
    }
    computeChemistry(team);
    G.transferLog.unshift({ in: target.n, to: team.name, from: 'Agente livre', price: Math.round(valueOf(target) * 0.9), date: fmtDate(G.date), ai: true });
    if (target.ov >= 80) pushNews('serio', 'Mercado', `✍️ ${team.name} reforçou com ${target.n} (OV ${target.ov}).`);
    moves++;
  });
  // (3) clubes ricos roubam um titular melhor de um time mais fraco (fluxo realista de estrelas)
  ais().sort((a, b) => b.budget - a.budget).slice(0, 6).forEach(team => {
    if (moves >= MAX || team.roster.length >= 7 || Math.random() > 0.5) return;
    const weakest = startingFive(team).slice().sort((a, b) => a.ov - b.ov)[0]; if (!weakest) return;
    let best = null, seller = null;
    ais().forEach(s => {
      if (s === team || s.roster.length <= 5 || (s.rank || 30) <= (team.rank || 30)) return;
      startingFive(s).forEach(cand => {
        if (cand.ov >= weakest.ov + 3 && cand.value <= team.budget * 0.55 && (!best || cand.ov > best.ov)) { best = cand; seller = s; }
      });
    });
    if (!best || !seller) return;
    aiTransfer(best, seller, team);
    best.benched = false; weakest.benched = true;                     // entra titular no lugar do pior
    if (team.roster.length > 7) { const cut = team.roster.filter(p => p.benched).sort((a, b) => a.ov - b.ov)[0]; if (cut) { team.roster = team.roster.filter(p => p.id !== cut.id); cut.benched = false; G.freeAgents.push(cut); } }
    computeChemistry(team);
    moves++;
  });
  if (G.transferLog.length > 200) G.transferLog = G.transferLog.slice(0, 200);
}
/* a IA faz proposta por um jogador SEU quando faz sentido (org rica + upgrade + cabe no caixa).
   Prioriza quem pediu pra sair. Não é obrigatório; baixa frequência; 1 proposta por vez. */
function aiBidForUserPlayers() {
  if (!isWindowOpen() || G.pendingOffer) return;
  const u = userTeam();
  if (!u.roster.length) return;                                      // precisa ter alguém pra mirar
  const sellables = u.roster.filter(p => (!p.benched || p.wantsOut) && !saleLock(p));
  if (!sellables.length) return;
  const rich = G.world.filter(t => !t.isUser && t.roster.length < 7).sort((a, b) => b.budget - a.budget).slice(0, 4);
  for (const team of rich) {
    if (Math.random() > 0.22) continue;
    const weakest = startingFive(team).slice().sort((a, b) => a.ov - b.ov)[0]; if (!weakest) continue;
    const target = sellables
      .filter(p => p.ov >= weakest.ov + 2 && p.value <= team.budget * 0.6)
      .sort((a, b) => (b.wantsOut ? 1 : 0) - (a.wantsOut ? 1 : 0) || b.ov - a.ov)[0];
    if (!target) continue;
    const fee = Math.round(target.value * (1.0 + Math.random() * 0.5));
    G.pendingOffer = { playerId: target.id, playerName: target.n, ov: target.ov, fromTeamId: team.id, fromTeamName: team.name,
      fee, salary: Math.round(target.salary * (1.1 + Math.random() * 0.3)), years: rnd(2, 3), wantsOut: !!target.wantsOut };
    pushNews('serio', 'Mercado', `💰 ${team.name} ofereceu ${fmtMoney(fee)} por ${target.n}${target.wantsOut ? ' (que pediu pra sair)' : ''}. Decida em Início.`);
    return;
  }
}
export function respondOffer(accept) {
  const o = G.pendingOffer; if (!o) return;
  G.pendingOffer = null;
  const u = userTeam(); const p = u.roster.find(x => x.id === o.playerId); const buyer = findTeamById(o.fromTeamId);
  if (!p || !buyer) { saveLocal(); render(); return; }
  if (accept) {
    u.roster = u.roster.filter(x => x.id !== p.id); u.budget += o.fee;
    recordFinance('in', 'transferencia', o.fee, `Venda de ${p.n} ao ${buyer.name}`);
    p.exTeamId = u.id; p.salary = o.salary; p.contract = o.years; markLeft(p); p.frustration = 0; p.wantsOut = false; p.demandPending = null;
    p.benched = buyer.roster.filter(x => !x.benched).length >= 5;
    buyer.budget -= o.fee; buyer.roster.push(p);
    computeChemistry(u); computeChemistry(buyer);
    G.transferLog.unshift({ out: p.n, from: u.name, to: buyer.name, price: o.fee, date: fmtDate(G.date) });
    u.morale = clamp(u.morale - 2);
    pushNews('serio', 'Mercado', `✍️ Negócio fechado: ${p.n} é do ${buyer.name}`,
      `Transferência confirmada — ${u.name} aceitou a proposta do ${buyer.name} por ${p.n}.\n\nJogador: ${p.n} (OV ${p.ov})\nComprador: ${buyer.name}\nValor recebido: ${fmtMoney(o.fee)}\nCaixa após a venda: ${fmtMoney(u.budget)}\nElenco: ${u.roster.length} atleta(s)\n\n${u.roster.length < 5 ? 'ATENÇÃO: elenco abaixo do mínimo de 5 — contrate reforços antes do próximo evento.' : 'Reinvista o valor em reforços ou infraestrutura enquanto a janela estiver aberta.'}`);
    if (u.roster.length < 5) pushNews('ruim', 'Elenco', `⚠️ ${u.name} ficou com ${u.roster.length} jogador(es). Contrate reforços na janela — entrar em eventos curto de elenco é arriscado.`);
  } else {
    pushNews('bom', 'Mercado', `${u.name} recusou a proposta do ${o.fromTeamName} por ${o.playerName}.`);
    if (o.wantsOut) { p.frustration = clamp((p.frustration || 0) + 18, 0, 100); p.morale = clamp((p.morale || 60) - 6);
      pushNews('ruim', 'Vestiário', `${p.n} não gostou de ter a saída barrada — a insatisfação aumentou.`); }
  }
  saveLocal(); render();
}
export function sellQuote(player) {
  const buyers = G.world.filter(t => !t.isUser && t.roster.length < 7 && t.budget > player.value * 0.8).sort((a, b) => b.budget - a.budget);
  const buyer = buyers[0];
  const mood = seeded(hash(`${player.id}|${player.n}|${G.year}|${G.date.getMonth() < 3 ? 1 : 2}`))();   // a cotação vale para a janela toda: reabrir não sorteia de novo
  const offer = buyer ? Math.round(player.value * (0.85 + mood * 0.4)) : Math.round(player.value * 0.7);
  return { buyer, buyerName: buyer ? buyer.name : null, offer, canSell: isWindowOpen() && userTeam().roster.length > 5 && !saleLock(player) };
}
export function doSell(playerId, offer, buyerId) {
  const u = userTeam(); const player = u.roster.find(p => p.id == playerId); if (!player) return;
  if (!isWindowOpen()) { toast('Venda só na janela (jan/jun/jul).'); return; }
  const lock = saleLock(player);
  if (lock) { toast(`${player.n} chegou há pouco. Só pode ser vendido a partir de ${fmtDate(lock)}.`); return; }
  if (u.roster.length <= 5) { toast('Você precisa de pelo menos 5 jogadores.'); return; }
  const buyer = buyerId != null ? findTeamById(buyerId) : null;
  u.budget += offer; u.roster = u.roster.filter(p => p.id !== player.id); player.exTeamId = u.id; markLeft(player);
  recordFinance('in', 'transferencia', offer, `Venda de ${player.n}${buyer ? ' ao ' + buyer.name : ' (mercado)'}`);
  if (buyer) { buyer.budget -= offer; buyer.roster.push(player); } else G.freeAgents.push(player);
  computeChemistry(u);
  G.transferLog.unshift({ out: player.n, to: buyer ? buyer.name : 'Mercado', price: offer, date: fmtDate(G.date) });
  pushNews('serio', 'Mercado', `💸 ${u.name} vende ${player.n}${buyer ? ` ao ${buyer.name}` : ''}`,
    `Você acionou o mercado e negociou ${player.n}.\n\nJogador: ${player.n} (OV ${player.ov})\nDestino: ${buyer ? buyer.name : 'agente livre'}\nValor recebido: ${fmtMoney(offer)}\nCaixa após a venda: ${fmtMoney(u.budget)}\nElenco: ${u.roster.length} atleta(s)\n\n${u.roster.length < 5 ? 'ATENÇÃO: elenco abaixo de 5 — reforce antes do próximo evento.' : 'Boa hora para reinvestir em reforços ou infraestrutura.'}`);
  closeModal(); saveLocal(); render();
}
export function releaseFee(player) { return Math.round(player.salary * player.contract * 6); }
export function doRelease(playerId) {
  const u = userTeam(); const player = u.roster.find(p => p.id == playerId); if (!player) return;
  if (u.roster.length <= 5) { toast('Precisa de no mínimo 5 jogadores.'); return; }
  const fee = releaseFee(player);
  u.budget -= fee; u.roster = u.roster.filter(p => p.id !== player.id); markLeft(player); G.freeAgents.push(player);
  recordFinance('out', 'rescisao', fee, `Rescisão de ${player.n}`);
  computeChemistry(u);
  pushNews('serio', 'Mercado', `✂️ ${player.n} foi dispensado`,
    `A diretoria rescindiu o contrato de ${player.n} e o atleta virou agente livre.\n\nJogador: ${player.n} (OV ${player.ov})\nMulta rescisória: ${fmtMoney(fee)}\nCaixa após a rescisão: ${fmtMoney(u.budget)}\nElenco: ${u.roster.length} atleta(s)\n\nRescindir custa caro (salário × anos de contrato). Só compensa para abrir vaga a um reforço melhor ou cortar uma folha que não rende.`);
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

/** Promove um reserva a titular trocando por um titular específico (vai pro banco). */
export function swapStarter(promoteId, benchId) {
  const u = userTeam();
  const pin = u.roster.find(x => x.id == promoteId), pout = u.roster.find(x => x.id == benchId);
  if (!pin || !pout) return;
  pin.benched = false; pout.benched = true;
  ensureFiveBench(); computeChemistry(u); saveLocal(); render();
}

/** Remove uma notícia da inbox (não afeta convites/propostas/pedidos). */
export function dismissNews(id) { G.news = G.news.filter(n => n.id !== id); saveLocal(); render(); }
/** Limpa todas as notícias da inbox. */
export function clearNews() { G.news = []; saveLocal(); render(); }

/* ---------------- INFRA ---------------- */
/* `build(l)` = meses para CONCLUIR o nível l, por tipo:
   - OBRA física (HQ, Centro de Treino): lenta e escala forte com o nível (construção/mudança de sede).
   - STAFF (analista, psico, nutri, fisio): rápida — é contratar e integrar profissional (1–3 meses).
   - SETOR (mídia): intermediária (montar equipe/estrutura). */
export const INFRA = [
  { k: 'hq', n: 'HQ / Gaming House', max: 5, cat: 'obra', desc: 'Base do time. Eleva teto de moral e conforto.', cost: l => 200000 * l, build: l => Math.round(6 * Math.pow(1.42, l - 1)) },   // 6·9·12·17·24 meses
  { k: 'treino', n: 'Centro de Treino', max: 5, cat: 'obra', desc: 'Acelera evolução dos jogadores e a forma.', cost: l => 180000 * l, build: l => Math.round(4 * Math.pow(1.40, l - 1)) },   // 4·6·8·11·15 meses
  { k: 'analista', n: 'Analista', max: 3, cat: 'staff', desc: 'Dossiês de scouting mais profundos e anti-strats.', cost: l => 120000 * l, build: l => l },   // 1·2·3 meses
  { k: 'psico', n: 'Psicólogo', max: 3, cat: 'staff', desc: 'Reduz tilt, melhora moral e pep talks.', cost: l => 100000 * l, build: l => l },
  { k: 'nutri', n: 'Nutricionista', max: 3, cat: 'staff', desc: 'Reduz fadiga de viagem e melhora stamina.', cost: l => 90000 * l, build: l => l },
  { k: 'fisio', n: 'Fisioterapeuta', max: 3, cat: 'staff', desc: 'Recuperação de lesões mais rápida.', cost: l => 90000 * l, build: l => l },
  { k: 'midia', n: 'Setor de Mídia', max: 3, cat: 'setor', desc: 'Aumenta receita de patrocínio e engajamento.', cost: l => 110000 * l, build: l => 2 * l },   // 2·4·6 meses
];
export function upgradeInfra(k) {
  const u = userTeam(); const item = INFRA.find(x => x.k === k); const lvl = u.infra[k];
  u.infraBuild = u.infraBuild || {};
  if (u.infraBuild[k]) { toast('Já há uma obra em andamento nesta instalação.'); return; }
  if (lvl >= item.max) { toast('Nível máximo.'); return; }
  const cost = item.cost(lvl + 1);
  if (u.budget < cost) { toast('Caixa insuficiente.'); return; }
  u.budget -= cost;
  recordFinance('out', 'infra', cost, `${item.cat === 'staff' ? 'Contratação' : 'Obra'}: ${item.n} → nível ${lvl + 1}`);
  const months = item.build(lvl + 1);
  u.infraBuild[k] = { kind: 'upgrade', monthsLeft: months, to: lvl + 1 };
  const verb = item.cat === 'staff' ? '🧑‍💼 Contratação iniciada' : item.cat === 'setor' ? '📡 Montagem iniciada' : '🏗️ Obra iniciada';
  pushNews('serio', 'Infraestrutura', `${verb}: ${item.n} → nível ${lvl + 1} (${fmtMoney(cost)}). Conclusão em ~${months} ${months === 1 ? 'mês' : 'meses'}.`);
  saveLocal(); render();
}
export function maintainInfra(k) {
  const u = userTeam(); const item = INFRA.find(x => x.k === k); const lvl = u.infra[k];
  u.infraBuild = u.infraBuild || {}; u.infraWear = u.infraWear || {};
  if (u.infraBuild[k]) { toast('Já há uma obra em andamento.'); return; }
  if (lvl <= 0) { toast('Nada para manter aqui.'); return; }
  const cost = Math.round(item.cost(lvl) * 0.4);
  if (u.budget < cost) { toast('Caixa insuficiente.'); return; }
  u.budget -= cost;
  recordFinance('out', 'infra', cost, `Manutenção: ${item.n}`);
  u.infraBuild[k] = { kind: 'maint', monthsLeft: 2 };
  pushNews('serio', 'Infraestrutura', `🔧 Manutenção iniciada: ${item.n} (${fmtMoney(cost)}). ~2 meses para renovar.`);
  saveLocal(); render();
}
/* tick mensal: avança obras/manutenções e desgasta as instalações (níveis altos desgastam mais rápido). */
function tickInfra() {
  const u = userTeam(); if (!u) return;
  u.infraBuild = u.infraBuild || {}; u.infraWear = u.infraWear || {};
  Object.keys(u.infraBuild).forEach(k => {
    const b = u.infraBuild[k]; const item = INFRA.find(x => x.k === k);
    if (--b.monthsLeft <= 0) {
      if (b.kind === 'upgrade') { u.infra[k] = b.to; u.infraWear[k] = 0; if (k === 'psico' || k === 'hq') u.morale = clamp(u.morale + 4);
        pushNews('bom', 'Infraestrutura', `✅ ${item.n} concluído — agora nível ${u.infra[k]}.`); }
      else { u.infraWear[k] = 0; pushNews('bom', 'Infraestrutura', `✅ Manutenção concluída: ${item.n} como novo.`); }
      delete u.infraBuild[k];
    }
  });
  INFRA.forEach(item => {
    const lvl = u.infra[item.k]; if (lvl <= 0 || u.infraBuild[item.k]) return;
    u.infraWear[item.k] = (u.infraWear[item.k] || 0) + (1.5 + lvl * 1.1);
    if (u.infraWear[item.k] >= 100) {
      u.infra[item.k] = Math.max(0, lvl - 1); u.infraWear[item.k] = 45;
      pushNews('ruim', 'Infraestrutura', `📉 ${item.n} se deteriorou e caiu para o nível ${u.infra[item.k]}. Faça manutenção para segurar o padrão.`);
    }
  });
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
  p.salarySchedule = sched; p.salary = sched[0]; p.contract = years; p.buyout = buyout; p.renewedOn = G.date.getTime();
  p.frustration = clamp(p.frustration - 40); p.morale = clamp(p.morale + 8); p.wantsOut = false; p.demandPending = null;
  pushNews('bom', 'Vestiário', `${p.n} renovou por ${years} ano(s)! Salário progressivo de ${fmtMoney(sched[0])} a ${fmtMoney(sched[sched.length - 1])}/mês.`, `Progressão acordada: ${sched.map((s, i) => 'Ano ' + (i + 1) + ': ' + fmtMoney(s)).join(' · ')}.`);
  closeModal(); saveLocal(); render(); return true;
}

/* ---------------- STATE NORMALIZATION (migração / defaults) ----------------
   Garante que todos os campos novos existam, tanto em jogo novo quanto ao
   carregar um save antigo. Idempotente. */
/* saves de era pequena criados com o suíço de 16: converte os eventos que ainda não aconteceram.
   Um torneio travado na fase suíça volta ao registro de line-up, já no formato certo. */
function fixSmallEraFormat(now) {
  if (G.world.length >= 16) return;
  const uid = G.userId;
  const fix = t => {
    if (!t || t.format !== 'swiss16') return;
    Object.assign(t, bigEventFormat(G.world.length));
    const userFirst = (a, b) => (b === uid ? 1 : 0) - (a === uid ? 1 : 0);
    if (t.invites) t.invites.sort((a, b) => userFirst(a.teamId, b.teamId));
    if (t.field) t.field = t.field.slice().sort(userFirst).slice(0, t.fieldSize);
  };
  const at = G.activeTournament;
  if (at && at.stage === 'swiss' && at.format === 'swiss16') { G.matchToday = { tournament: at.t }; G.activeTournament = null; }
  if (G.matchToday && !G.activeTournament) fix(G.matchToday.tournament);
  (G.calendar || []).forEach(t => { if (t.date.getTime() >= now && !G.nextTournamentDone.has(eventKey(t))) fix(t); });
}
function normalizeState() {
  if (!G) return;
  const now = (G.date instanceof Date ? G.date : new Date(G.date)).getTime();
  if (G.pendingInvite === undefined) G.pendingInvite = null;
  if (G.pendingOffer === undefined) G.pendingOffer = null;
  if (G.retiredNames == null) G.retiredNames = [];
  if (G.marketBaseline == null || G.marketBaseline <= 0) G.marketBaseline = G.world.reduce((s, t) => s + Math.max(0, t.budget || 0), 0);
  if (G.eventNews === undefined) G.eventNews = [];
  if (G.finance == null) G.finance = [];
  if (G.nextEventDay == null) G.nextEventDay = now + 120 * DAY_MS;
  if (G.eventsThisYear == null) { G.eventsThisYear = 0; G.eventYear = (G.date instanceof Date ? G.date : new Date(G.date)).getFullYear(); }
  G.world.forEach(t => {
    if (t.lastPlayedDate == null) t.lastPlayedDate = now;
    if (t.qualSlots == null) t.qualSlots = [];
    if (t.minorsThisYear == null) t.minorsThisYear = 0;
    if (t.history == null) t.history = [];
    if (t.results == null) t.results = seedResults(t.rep != null ? t.rep : Math.round((t.points || 100) / 10), now);
    if (t.rankDelta == null) t.rankDelta = 0;
    (t.roster || []).forEach(p => { if (p.career == null) p.career = []; });
  });
  (G.freeAgents || []).forEach(p => { if (p.career == null) p.career = []; if (p.idleMonths == null) p.idleMonths = 0; });
  (G.calendar || []).forEach(t => {
    if (t.fieldSize == null) t.fieldSize = (t.format === 'swiss8' ? 8 : 16);
    if (t.format == null) t.format = (t.fieldSize === 8 ? 'swiss8' : 'swiss16');
    if (t.playoffSize == null) t.playoffSize = (t.fieldSize === 8 ? 4 : 8);
    if (t.mandatory == null) t.mandatory = !!t.major;
    if (t.invites === undefined) t.invites = null;
    if (t.fieldLocked === undefined) t.fieldLocked = false;
  });
  fixSmallEraFormat(now);
  recalcRanking(); // rank inicial via janela móvel (já popula t.points dos resultados)
  const u = userTeam();
  if (u && !u.sponsors) seedSponsors(u);   // migra saves antigos: carteira de patrocínios
  if (u) {
    if (u.seasonBestPlace == null) u.seasonBestPlace = 99;
    if (u.seasonEvents == null) u.seasonEvents = 0;
    // migra saves pré-demandas: dá uma vontade a cada patrocinador que não tem
    const cur = (G.date instanceof Date ? G.date : new Date(G.date));
    const ym = cur.getFullYear() * 12 + cur.getMonth();
    sponsorList(u).forEach(sp => { if (!sp.demand) { sp.demand = makeSponsorDemand(u, sp.cat, sp.tier, ym); sp.tolerance = SPONSOR_DEMAND_TOL; if (sp.strikes == null) sp.strikes = 0; sp.warned = !!sp.warned; } });
  }
}
export { normalizeState };

/* ---------------- SAVE / LOAD ---------------- */
/* Persistência: IndexedDB (principal, autosave por ação + autoload no boot).
   localStorage `csm_saves` vira LEGADO — só é lido uma vez para migrar saves antigos.
   serialize()/deserialize() são preservados → arquivos .json exportados continuam compatíveis. */
function serialize() {
  return JSON.stringify(G, function (k, v) { return this[k] instanceof Date ? { __d: this[k].getTime() } : (k === 'nextTournamentDone' && v instanceof Set ? { __set: [...v] } : v); });
}
function deserialize(str) {
  return JSON.parse(str, (k, v) => v && v.__d ? new Date(v.__d) : (v && v.__set ? new Set(v.__set) : v));
}

/* ---- IndexedDB (wrapper mínimo, sem dependência) ---- */
const IDB_NAME = 'csmanager', IDB_STORE = 'saves';
let _idbP = null;
function idbOpen() {
  if (_idbP) return _idbP;
  _idbP = new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE, { keyPath: 'slot' }); };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) { reject(e); }
  });
  return _idbP;
}
function idbAll() { return idbOpen().then(db => new Promise((res, rej) => { const t = db.transaction(IDB_STORE, 'readonly'); const r = t.objectStore(IDB_STORE).getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => rej(r.error); })); }
function idbPut(entry) { return idbOpen().then(db => new Promise((res, rej) => { const t = db.transaction(IDB_STORE, 'readwrite'); t.objectStore(IDB_STORE).put(entry); t.oncomplete = () => res(); t.onerror = () => rej(t.error); })); }
function idbDel(slot) { return idbOpen().then(db => new Promise((res, rej) => { const t = db.transaction(IDB_STORE, 'readwrite'); t.objectStore(IDB_STORE).delete(slot); t.oncomplete = () => res(); t.onerror = () => rej(t.error); })); }

/* Cache síncrono em memória (mantém listLocalSaves() síncrono p/ a UI) + fila de escrita com debounce. */
let _savesCache = [];                  // [slot, {name,date,data,savedAt,schemaVersion}][]
let _saveTimer = null, _pendingEntry = null;
/* cada carreira tem o próprio slot: nome pelo relógio real, nunca pela data do jogo (igual em toda carreira da era) */
function newSlotName() { return 'slot_' + Date.now(); }
function _flushSave() { _saveTimer = null; const e = _pendingEntry; _pendingEntry = null; if (e) idbPut(e).catch(() => {}); }
function saveLocal() {
  try {
    const slot = G.slotName || 'auto';
    const entry = { slot, name: userTeam().name, date: fmtDate(G.date), data: serialize(), savedAt: Date.now(), schemaVersion: VERSION };
    if (_pendingEntry && _pendingEntry.slot !== slot) _flushSave();   // trocou de carreira: grava a anterior antes
    _pendingEntry = entry;
    const meta = { name: entry.name, date: entry.date, data: entry.data, savedAt: entry.savedAt, schemaVersion: entry.schemaVersion };
    const i = _savesCache.findIndex(x => x[0] === slot);
    if (i >= 0) _savesCache[i] = [slot, meta]; else _savesCache.push([slot, meta]);
    if (_saveTimer) clearTimeout(_saveTimer);
    _saveTimer = setTimeout(_flushSave, 250);
  } catch (e) {}
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && _pendingEntry) _flushSave(); });

export function downloadSave() {
  const blob = new Blob([serialize()], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `csmanager_${userTeam().name.replace(/\s+/g, '')}_${fmtDate(G.date).replace(/\s+/g, '-')}.json`;
  a.click();
  toast('Save baixado! Use o .json para migrar para outro dispositivo.');
}
/* confere o mínimo para o jogo abrir; lança erro se o arquivo não for um save */
function assertSave(g) {
  const ok = g && typeof g === 'object' && g.date instanceof Date && !isNaN(g.date.getTime())
    && Array.isArray(g.calendar) && Array.isArray(g.news)
    && Array.isArray(g.world) && g.world.every(t => t && Array.isArray(t.roster)) && g.world.some(t => t.id === g.userId);
  if (!ok) throw new Error('save inválido');
}
/* tudo ou nada: se qualquer passo falhar, o jogo aberto continua como estava */
function _hydrateFromString(txt, slotName) {
  const prevG = G, prevM = M;
  try { _hydrate(txt, slotName); } catch (e) { G = prevG; M = prevM; throw e; }
}
function _hydrate(txt, slotName) {
  const g = deserialize(txt); assertSave(g);
  G = g; M = null; G.slotName = slotName || newSlotName();
  // o contador de ids das notícias recomeça a cada abertura: renumera para não repetir id
  G.news.forEach((n, i) => { n.id = G.news.length - i; }); NEWS_ID = G.news.length + 1;
  if (!(G.nextTournamentDone instanceof Set)) G.nextTournamentDone = new Set(G.nextTournamentDone || []);
  G.world.forEach(t => { t.roster.forEach(p => { if (!p.attrs) p.attrs = deriveAttrs(p); }); });
  normalizeState();
  computeChemistry(userTeam()); scheduleNext();
  restorePendingEvent(); restoreLiveSeries();
}
export function loadFromText(txt, slotName?) {
  try { _hydrateFromString(txt, slotName); saveLocal(); render(); toast('Save carregado!'); }
  catch (e) { toast('Arquivo de save inválido.'); }
}
export function listLocalSaves() { return _savesCache.slice().sort((a, b) => (b[1].savedAt || 0) - (a[1].savedAt || 0)); }
export function deleteSave(slot) { _savesCache = _savesCache.filter(x => x[0] !== slot); idbDel(slot).catch(() => {}); render(); }

/* Migra saves antigos de localStorage p/ IDB (uma vez, se o IDB estiver vazio). */
async function _migrateLegacy() {
  try {
    const raw = localStorage.getItem('csm_saves'); if (!raw) return;
    const all = JSON.parse(raw || '{}'); const slots = Object.keys(all); if (!slots.length) return;
    const existing = await idbAll(); if (existing.length) return;
    for (const slot of slots) { const s = all[slot]; if (s && s.data) await idbPut({ slot, name: s.name, date: s.date, data: s.data, savedAt: s.savedAt || Date.now(), schemaVersion: s.schemaVersion || null }); }
  } catch (e) {}
}
/* Boot: migra legado, hidrata o cache e AUTOCARREGA o save mais recente (estilo Basketball-GM). */
export async function bootLoad() {
  let loaded = false;
  try {
    await _migrateLegacy();
    const all = await idbAll();
    _savesCache = all.map(e => [e.slot, { name: e.name, date: e.date, data: e.data, savedAt: e.savedAt, schemaVersion: e.schemaVersion }]);
    // do mais recente ao mais antigo: um save corrompido não impede de abrir os outros
    for (const [slot, s] of listLocalSaves()) {
      try { _hydrateFromString(s.data, slot); loaded = true; break; } catch (e) {}
    }
  } catch (e) {}
  render();
  return loaded;
}
export function newGameReset() { G = null; M = null; render(); }
export function advance() { advanceDay(true); saveLocal(); }
/** Persist a direct state mutation and re-render (used by UI controls that set tactics/trainMap). */
export function persist() { saveLocal(); render(); }

/* ---------------- display helpers ---------------- */
export function scaleColor(v) { return v >= 90 ? '#ff5230' : v >= 75 ? '#f5a623' : v >= 50 ? '#37b24d' : '#8a93a0'; }
export const ovColor = scaleColor; export const barColor = scaleColor;
export const ATTR_LABELS: Record<string, string> = { aim: 'Mira', spray: 'Controlo de Recuo', awp: 'AWP', mov: 'Movimentação', util: 'Granadas / Utility', qi: 'QI Tático', clutch: 'Clutch', cons: 'Consistência', lead: 'Liderança', comm: 'Comunicação', react: 'Reflexos', stam: 'Resistência' };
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

/* ---------------- team brand colors (#7) ----------------
   Cor de marca por organização (matiz HSL principal, lightness fixada p/ ler bem no dark).
   Times sem entrada explícita recebem um matiz determinístico pelo nome. */
const TEAM_HUE = {
  'Vitality': 52, 'Spirit': 190, 'Falcons': 150, 'MOUZ': 0, 'Natus Vincere': 47,
  'NAVI': 47, 'FaZe': 4, 'G2': 354, 'FURIA': 174, 'The MongolZ': 14, 'Astralis': 2,
  'Liquid': 211, 'Team Liquid': 211, 'Heroic': 50, 'Aurora': 282, 'BetBoom': 40,
  'Virtus.pro': 28, 'Cloud9': 205, 'GamerLegion': 96, 'paiN': 350, 'Complexity': 222,
  '9z': 264, 'Fnatic': 24, 'ENCE': 158, 'Eternal Fire': 18, 'MIBR': 130, 'NIP': 36,
  'Ninjas in Pyjamas': 36, 'SK': 8, 'mousesports': 0,
};
/** Matiz (0-360) da marca de um time — explícito ou derivado do nome. */
export function teamHue(team) {
  const name = typeof team === 'string' ? team : (team && team.name) || '';
  if (TEAM_HUE[name] != null) return TEAM_HUE[name];
  return Math.abs(hash(name)) % 360;
}
/** String HSL "h s% l%" pronta p/ as CSS vars de accent (dark-friendly). */
export function teamPrimaryHSL(team, l = 56, s = 88) { return `${teamHue(team)} ${s}% ${l}%`; }

/* ---------------- board confidence & familiarity (#9) ----------------
   Derivações puras (não mutam o estado): confiança da diretoria a partir de
   rank vs expectativa, finanças, moral e títulos; objetivo de temporada por
   reputação; entrosamento por estilo a partir do fit do elenco. */

/** Objetivo da temporada cobrado pela diretoria, por reputação. */
export function seasonObjective(team) {
  const r = team.rep || 60;
  if (r >= 90) return 'Vencer um Major';
  if (r >= 82) return 'Chegar a um playoff de Major';
  if (r >= 72) return 'Terminar no Top 8 do ranking';
  if (r >= 62) return 'Top 16 e classificar para Majors';
  return 'Subir de tier e equilibrar as finanças';
}

/** Confiança da diretoria 0-100 + rótulo + objetivo. */
export function boardConfidence(team) {
  const target = clamp(Math.round((100 - (team.rep || 60)) / 2.2) + 1, 1, 30); // rank "esperado" pela rep
  const rank = team.rank || 30;
  let v = 62;
  v += clamp((target - rank) * 3.2, -30, 30);           // melhor que o esperado sobe; pior desce
  v += (team.budget || 0) >= 0 ? 4 : -16;               // finanças no vermelho pesam
  v += clamp(((team.morale || 60) - 60) * 0.3, -10, 10);
  const titles = (team.history || []).filter(h => h.result === '🏆').length;
  v += clamp(titles * 4, 0, 16);
  v = clamp(Math.round(v), 0, 100);
  const label = v >= 80 ? 'Diretoria confiante' : v >= 60 ? 'Diretoria satisfeita' : v >= 40 ? 'Diretoria preocupada' : 'Sob pressão — emprego em risco';
  return { value: v, label, objective: seasonObjective(team) };
}

/* ---------------- posicionamento tático (quadro) ----------------
   As posições definidas no quadro tático AFETAM a partida: jogador fora da
   função ideal rende menos. positionTeamMod entra no roundWinProb (−5..+1). */
export const POSITION_SLOTS = [
  { id: 'entry', role: 'Entry', label: 'Entry' },
  { id: 'lurker', role: 'Lurker', label: 'Lurker' },
  { id: 'awp', role: 'AWP', label: 'AWP' },
  { id: 'support', role: 'Support', label: 'Support' },
  { id: 'igl', role: 'IGL', label: 'IGL' },
];
function autoPositions(team) {
  const five = startingFive(team); const used = new Set(); const res = {};
  POSITION_SLOTS.forEach(s => { const p = five.find(x => !used.has(x.id) && x.roles[0] === s.role); if (p) { res[s.id] = p.id; used.add(p.id); } });
  POSITION_SLOTS.forEach(s => {
    if (res[s.id]) return;
    const rem = five.filter(x => !used.has(x.id)).sort((a, b) => roleFit(b, s.role) - roleFit(a, s.role));
    if (rem.length) { res[s.id] = rem[0].id; used.add(rem[0].id); }
  });
  return res;
}
/** Mapa slot→jogador validado (migra formato antigo por lado; auto-preenche se inválido). */
export function positionMap(team) {
  if (!team.tactics) team.tactics = { style: 'default', aggression: 50, vetoByIGL: true, mapPool: {} };
  let pos = team.tactics.positions;
  if (pos && (pos.CT || pos.T)) pos = pos.CT || pos.T;                 // formato antigo (por lado)
  const five = startingFive(team); const valid = new Set(five.map(p => p.id));
  const ok = pos && POSITION_SLOTS.every(s => pos[s.id] && valid.has(pos[s.id]))
    && new Set(POSITION_SLOTS.map(s => pos[s.id])).size === POSITION_SLOTS.length;
  if (!ok) pos = autoPositions(team);
  team.tactics.positions = pos;
  return pos;
}
/** Encaixe por slot: fit do jogador na função do slot vs a melhor função dele (delta ≤ 0). */
export function positionFit(team) {
  const pos = positionMap(team); const five = startingFive(team);
  return POSITION_SLOTS.map(s => {
    const p = five.find(x => x.id === pos[s.id]); if (!p) return null;
    const fit = roleFit(p, s.role);
    const best = Math.max(...POSITION_SLOTS.map(o => roleFit(p, o.role)));
    return { slot: s, player: p, fit, delta: fit - best };
  }).filter(Boolean);
}
/** Encaixe absoluto SUAVE (−3..0): só pune escalações realmente erradas.
 *  A camada decisiva é o matchup contra o adversário (matchupMod). */
export function positionTeamMod(team) {
  const info = positionFit(team); if (!info.length) return 0;
  const avg = info.reduce((s, x) => s + x.delta, 0) / info.length;     // sempre ≤ 0
  return Math.round(clamp(avg * 0.25, -3, 0) * 10) / 10;
}

/* Matchup tático: ciclo de counters entre funções (pedra-papel-tesoura de 5).
   AWP segura a Entrada → Entry pressiona o IGL → IGL antecipa o Lurker →
   Lurker pune o Support → Support cega o AWP. Comparamos o PERFIL (shape) dos
   dois lineups — fit relativo à própria média — então não existe escalação
   universalmente ótima: depende de contra quem se joga. */
export const ROLE_COUNTERS = { awp: 'entry', entry: 'igl', igl: 'lurker', lurker: 'support', support: 'awp' };
function axisShape(team) {
  const info = positionFit(team); if (!info.length) return null;
  const avg = info.reduce((s, x) => s + x.fit, 0) / info.length;
  const o = {}; info.forEach(x => { o[x.slot.id] = x.fit - avg; });
  return o;
}
/** Detalhe do matchup: contribuição de cada eixo (±0.8) e total (±4). */
export function matchupDetail(team, opp) {
  const a = axisShape(team), b = axisShape(opp);
  if (!a || !b) return { total: 0, rows: [] };
  const rows = POSITION_SLOTS.map(s => {
    const against = ROLE_COUNTERS[s.id];
    const value = Math.round(clamp((a[s.id] - b[against]) * 0.05, -0.8, 0.8) * 10) / 10;
    return { from: s.id, against, value };
  });
  const total = Math.round(rows.reduce((s, r) => s + r.value, 0) * 10) / 10;
  return { total, rows };
}
export function matchupMod(team, opp) { return matchupDetail(team, opp).total; }

/* Sinergias internas: pares de funções que interagem em jogo. O rendimento
   combina a aptidão dos dois nas funções com a QUÍMICA da dupla (chemPairs —
   duplas reais, idioma, tempo de casa). Companheiro certo na função certa. */
export const SYNERGY_PAIRS = [
  { a: 'entry', b: 'support', label: 'Trade de entrada', desc: 'a flash do support abre espaço pro entry' },
  { a: 'awp', b: 'igl', label: 'Setups do AWP', desc: 'a leitura do IGL cria as linhas do sniper' },
  { a: 'lurker', b: 'entry', label: 'Duas frentes', desc: 'abertura de um lado, flanco do outro' },
];
function pairChemOf(team, A, B) {
  const cp = team.chemPairs || {};
  return cp[A.n + '|' + B.n] ?? cp[B.n + '|' + A.n] ?? 50;
}
/** Detalhe das sinergias do lineup: ±0.7 por par, total ±2. */
export function synergyDetail(team) {
  computeChemistry(team);                                   // garante chemPairs fresco
  const pos = positionMap(team); const five = startingFive(team);
  const roleOf = id => POSITION_SLOTS.find(s => s.id === id).role;
  const get = id => five.find(p => p.id === pos[id]);
  const rows = SYNERGY_PAIRS.map(pr => {
    const A = get(pr.a), B = get(pr.b); if (!A || !B) return null;
    const fitPart = ((roleFit(A, roleOf(pr.a)) + roleFit(B, roleOf(pr.b))) / 2 - 62) / 45;
    const chem = pairChemOf(team, A, B);
    const value = Math.round(clamp(fitPart * 0.5 + (chem - 50) / 100 * 0.6, -0.7, 0.7) * 10) / 10;
    return { ...pr, A, B, chem, value };
  }).filter(Boolean);
  const total = Math.round(clamp(rows.reduce((s, r) => s + r.value, 0), -2, 2) * 10) / 10;
  return { total, rows };
}
export function synergyMod(team) { return synergyDetail(team).total; }

const STYLE_ATTRS = {
  default: ['cons', 'qi', 'aim'], aggressive: ['aim', 'react', 'mov'], contact: ['aim', 'spray', 'react'],
  tactical: ['util', 'qi', 'comm'], anti: ['qi', 'cons', 'comm'], 'eco-heavy': ['clutch', 'util', 'cons'],
};
const STYLE_LABEL = { default: 'Padrão', aggressive: 'Agressivo', contact: 'Contato', tactical: 'Tático', anti: 'Anti-strat', 'eco-heavy': 'Econômico' };

/** Entrosamento (fit) do elenco titular por estilo tático, 0-100. */
export function styleFamiliarity(team) {
  const five = startingFive(team);
  if (!five.length) return [];
  return Object.keys(STYLE_ATTRS).map(style => {
    const ks = STYLE_ATTRS[style];
    let s = 0;
    five.forEach(p => { ks.forEach(k => { s += p.attrs[k] || 0; }); });
    const avg = s / (five.length * ks.length);          // 20..99
    return { style, label: STYLE_LABEL[style], value: clamp(Math.round((avg - 20) / 79 * 100), 0, 100) };
  }).sort((a, b) => b.value - a.value);
}


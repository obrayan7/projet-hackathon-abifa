/* Couche d'accès à l'API (mode réel). Le backend est l'autorité : droits, scores, quotas gratuit/PRO, paiement.
   Aucune donnée métier n'est stockée dans le navigateur (seulement un brouillon de texte, le temps de la session). */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Iconographie sobre : traits fins, couleur héritée, aucun emoji dans les espaces professionnels.
const IC = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  'user-check': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 21v-4h6v4"/><path d="M8 8h2M14 8h2M8 12h2M14 12h2"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  flag: '<path d="M4 22V4"/><path d="M4 5h11l-1 3 1 3H4"/>',
  card: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 10h20M6 15h4"/>',
  tag: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 4 3 5-7"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1 7 4.5-2.5L16.5 21l-1-7"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  video: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  checks: '<path d="m3 6 2 2 3-3M3 13l2 2 3-3M3 20l2 2 3-3"/><path d="M11 6h10M11 13h10M11 20h10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  star: '<path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z"/>'
};
const ico = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[n] || ''}</svg>`;
const LOGO = new URL('../images/logo.png', document.currentScript.src).href;
const LOGIN = new URL('../../login.html', document.currentScript.src).href;
const ORIGIN = (window.SKILLUP_API || '').replace(/\/$/, '');
const API = ORIGIN + '/api';
const L = { declare: ['Déclaré', 'b-decl'], demontre: ['Démontré', 'b-demo'], valide: ['Validé', 'b-val'] };
const bd = (s) => `<span class="badge ${L[s][1]}">${L[s][0]}</span>`;
const okUrl = (u) => { try { return new URL(u).protocol === 'https:'; } catch (e) { return false; } };
const SKST = { DECLARED: 'declare', DEMONSTRATED: 'demontre', VALIDATED: 'valide' };
class ApiError extends Error { constructor(m, s) { super(m); this.status = s; } }
async function req(method, path, body) {
  const o = { method, credentials: 'include', headers: {} };
  if (body instanceof FormData) o.body = body;
  else if (body !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
  let r;
  try { r = await fetch(API + path, o); } catch (e) { throw new ApiError('Connexion au serveur impossible. Vérifiez votre connexion internet.', 0); }
  let j = null;
  try { j = await r.json(); } catch (e) { /* corps vide */ }
  if (r.status === 401 && !path.startsWith('/auth/')) { location.href = LOGIN; throw new ApiError('Session expirée.', 401); }
  if (!r.ok || !j || j.success === false) throw new ApiError((j && j.message) || 'Erreur ' + r.status, r.status);
  return j.data;
}
const get = (p) => req('GET', p), post = (p, b) => req('POST', p, b === undefined ? {} : b), put = (p, b) => req('PUT', p, b), patch = (p, b) => req('PATCH', p, b), del = (p) => req('DELETE', p);
const S = { user: null, plan: 'GRATUIT', endsAt: null, profile: { titre: '', bio: '', ville: '', langues: '', dispo: '', portfolio: '' }, share: { p: 1, w: 1 }, skills: [], chal: [], subs: [], recs: { total: 0, shown: [] }, applied: new Set(), rp: {}, res: null, say: '', said: 0, flt: '', openC: null, sub: { t: 'image', d: '' }, busy: false, up: 0 };
try { S.res = JSON.parse(sessionStorage.getItem('sk-res')); S.say = sessionStorage.getItem('sk-say') || ''; } catch (e) { /* brouillon facultatif */ }
const save = () => { try { sessionStorage.setItem('sk-res', JSON.stringify(S.res)); sessionStorage.setItem('sk-say', S.say || ''); } catch (e) { /* ignoré */ } };
const KIND = { IMAGE: 'image', VIDEO: 'video', DOCUMENT: 'document', LINK: 'lien' };
const SUBST = { PENDING: 'En attente', VALIDATED: 'Validé', REVISION: 'À revoir' };
const money = (n) => Number(n || 0).toLocaleString('fr-FR');
function hydrate(o) {
  S.user = { ...(S.user || {}), name: o.user.name, role: 'jeune' };
  S.plan = o.plan === 'PRO' ? 'PRO' : 'GRATUIT'; S.endsAt = o.subscription ? o.subscription.endsAt : null;
  const p = o.profile;
  S.profile = { titre: p.title, bio: p.bio, ville: p.city, langues: p.languages, dispo: p.availability, portfolio: p.portfolioUrl };
  S.share = { p: p.shareProofs ? 1 : 0, w: p.shareWorks ? 1 : 0 };
  S.skills = o.skills.map((s) => ({ n: s.name, l: s.level, st: SKST[s.status] }));
  S.chal = o.challenges.map((c) => ({ id: c.id, skill: c.skill, t: c.title, desc: c.description, crit: c.criteria, dur: c.duration }));
  S.subs = o.submissions.map((s) => ({ id: s.id, chal: s.challengeId, skill: s.skill, ct: s.challengeTitle, type: KIND[s.kind], name: s.fileName || s.url || '', url: s.url, thumb: s.kind === 'IMAGE' && s.fileUrl ? ORIGIN + s.fileUrl : '', desc: s.description, date: new Date(s.createdAt).toLocaleDateString('fr-FR'), st: SUBST[s.status], comment: s.comment }));
  S.recs = { total: o.recommendations.total, shown: o.recommendations.shown.map((x) => ({ id: x.jobId, t: x.title, c: x.company, b: x.budgetMin || x.budgetMax ? `${money(x.budgetMin)} à ${money(x.budgetMax)} FCFA` : 'Budget à discuter', d: x.deadline || '—', m: x.reasons.have.map((h) => ({ n: h.skill })), sc: x.score })) };
  S.applied = new Set(o.applied);
  S.said = S.said || (S.skills.length || S.res ? 1 : 0);
}
const refresh = async () => hydrate(await get('/youth/overview'));
const first = () => (S.user?.name || '').split(' ')[0];
const skillSt = (n) => (S.skills.find((s) => s.n === n) || {}).st || 'declare';
const WT = { valide: 1, demontre: 0.7, declare: 0.3 };
const trust = () => Math.round(S.skills.reduce((a, s) => a + WT[s.st], 0) / Math.max(1, S.skills.length) * 100); // indicatif (le score de matching est calculé par le serveur)
const rec = () => ({ all: { length: S.recs.total }, shown: S.recs.shown });

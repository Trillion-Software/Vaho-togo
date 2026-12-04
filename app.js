'use strict';
/*
  Logique de l'application Vaho.
  RÈGLE : ce fichier ne décide de rien d'important. Les rôles, les limites (3 dons par semaine,
  7 contacts par jour, 2 heures), les soldes, l'approbation et les paiements sont imposés par
  Supabase (dossier 2-supabase). Ici on ne fait qu'afficher et demander.
*/
const sb = supabase.createClient(VAHO.SUPABASE_URL, VAHO.SUPABASE_KEY);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const S = {
  view: 'splash', tab: 'signup', user: null, profile: null, isAdmin: false, accepted: false,
  ads: [], contacts: {}, stats: null, hist: [], quota: null, region: 'Toutes', msg: null, busy: null,
  f: {}, pf: null, photos: [], rp: null, del: false, reset: null, payId: null, pay: null,
  from: 'auth', doc: 'politique', act: Date.now(), fails: Object.create(null), vk: ''
};
try { S.accepted = localStorage.getItem('vaho_consent') === VAHO.CONSENT_VERSION; } catch (_) { /* stockage indisponible */ }

/* ---------- aides ---------- */
const bad = t => { S.msg = { k: 'bad', t }; render(); };
const when = iso => { const m = Math.max(1, Math.ceil((Date.parse(iso) - Date.now()) / 60000)); return m >= 60 ? Math.ceil(m / 60) + ' h' : m + ' min'; };
function explain(e) {
  const [code, arg] = String((e && e.message) || e || '').split('|');
  const T = {
    SOLDE_INSUFFISANT: 'Solde insuffisant. Recharge ton compte pour voir ce contact (100 FCFA par contact).',
    LIMITE_CONTACTS: 'Tu as atteint la limite de 7 contacts par jour. Réessaie dans ' + (arg ? when(arg) : 'quelques heures') + '.',
    LIMITE_DONS: 'Tu as atteint la limite de 3 dons par semaine. Tu pourras publier de nouveau dans ' + (arg ? when(arg) : 'quelques jours') + '.',
    LIMITE_SIGNALEMENTS: 'Tu as envoyé trop de signalements aujourd’hui. Réessaie demain.',
    ANNONCE_INDISPONIBLE: 'Cette annonce n’est plus disponible.',
    NUMERO_INVALIDE: 'Numéro invalide. Exemple : +228 90 12 34 56.',
    PHOTO_INVALIDE: 'Une photo n’est pas valide. Réessaie avec d’autres photos.',
    ROLE_INTERDIT: 'Cette action n’est pas disponible pour ton type de compte.'
  };
  if (!T[code] && e && e.code === '23514') return { code, text: 'Un des champs est invalide. Vérifie les longueurs et réessaie.' };
  return { code, text: T[code] || 'Une erreur est survenue. Réessaie dans un instant.' };
}
// attend au moins 2 secondes (spinner) sans jamais lever d'exception
async function spin(txt, fn) {
  S.busy = txt; render();
  const r = await Promise.all([fn().then(v => ({ v }), e => ({ e })), sleep(2000)]);
  S.busy = null; return r[0];
}
async function fnError(e) { try { return (await e.context.json()).error; } catch (_) { return null; } }
function resetSession() {
  S.user = null; S.profile = null; S.isAdmin = false; S.ads = []; S.contacts = {}; S.stats = null; S.hist = []; S.quota = null;
  S.region = 'Toutes'; S.pf = null; S.reset = null; S.pay = null; S.payId = null; S.rp = null; S.del = false;
  S.photos.forEach(p => URL.revokeObjectURL(p.url)); S.photos = [];
}

/* ---------- données ---------- */
async function refreshProfile() {
  const { data } = await sb.from('profiles').select('nom,role,solde,hist_cleared_at').eq('id', S.user.id).single();
  if (data) S.profile = data;
}
async function refreshAds() {
  const { data } = await sb.from('ads').select('id,owner,titre,categorie,region,ville,quartier,description,photos,contact_type,status,created_at').order('created_at', { ascending: false });
  S.ads = data || [];
}
async function refreshContacts() {
  const { data } = await sb.rpc('my_contacts');
  S.contacts = {}; (data || []).forEach(c => { S.contacts[c.ad_id] = c; });
}
async function loadParams() {
  if (S.profile.role === 'preneur') {
    const h = await sb.rpc('my_history'); S.hist = h.data || [];
    const s = await sb.rpc('my_stats'); S.stats = s.data || null;
  }
  await refreshProfile();
}
async function loadQuota() {
  const { data } = await sb.rpc('my_quota'); S.quota = data || { used: 0 };
  const q = $('quota'); if (q) q.textContent = S.quota.used;
}
async function loadUser() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return false;
  S.user = session.user;
  S.isAdmin = !!(session.user.app_metadata && session.user.app_metadata.role === 'admin'); // simple indication d'affichage : le serveur décide
  const { data: p } = await sb.from('profiles').select('nom,role,solde,hist_cleared_at').eq('id', S.user.id).single();
  if (!p) { await sb.auth.signOut(); resetSession(); return false; }
  S.profile = p; S.accepted = true;
  if (S.isAdmin) await new Promise(res => { const s = document.createElement('script'); s.src = 'admin.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  await refreshAds();
  if (p.role === 'preneur') await refreshContacts();
  return true;
}

/* ---------- navigation ---------- */
async function go(v) {
  S.view = v; S.msg = null; S.del = false; S.rp = null;
  if (v === 'publier') { S.photos.forEach(p => URL.revokeObjectURL(p.url)); S.photos = []; S.pf = null; }
  render(); window.scrollTo(0, 0);
  try {
    if (v === 'params' && S.profile) { await refreshAds(); await loadParams(); render(); }
    if (v === 'publier') await loadQuota();
    if (v === 'annonces' && S.user) { await refreshAds(); if (S.profile.role === 'preneur') await refreshContacts(); render(); }
    if (v === 'admin' && typeof adminLoad === 'function') { await adminLoad(); render(); }
  } catch (_) { /* l'écran reste utilisable */ }
}
async function enter(msg) {
  if (!(await loadUser())) return bad('Connexion impossible. Réessaie.');
  const v = S.isAdmin ? 'admin' : S.payId ? 'pay' : 'annonces';
  await go(v);
  if (S.payId && v === 'pay') checkPayment();
  if (msg) { S.msg = { k: 'ok', t: msg }; render(); }
}
function next() {
  if (S.view !== 'splash') return;
  bootP.then(() => { if (S.view !== 'splash') return; if (S.user) enter(); else go('auth'); });
}
async function checkPayment() {
  S.pay = { status: 'checking' }; render();
  for (let i = 0; i < 8; i++) {
    const { data, error } = await sb.functions.invoke('kprimepay', { body: { action: 'verify', payment_id: S.payId } });
    const st = !error && data && data.status;
    if (st === 'paid' || st === 'failed') { S.pay = { status: st }; break; }
    await sleep(4000);
  }
  if (S.pay.status === 'checking') S.pay = { status: 'pending' };
  try { await refreshProfile(); } catch (_) { /* ignoré */ }
  render();
}

/* ---------- photos ---------- */
function showThumbs() {
  const el = $('thumbs'); if (!el) return;
  el.innerHTML = S.photos.map((p, i) => `<div class="th"><img src="${esc(p.url)}" alt="Photo ${i + 1}"><button class="btn alt" ${A('rmPhoto', i)} aria-label="Retirer la photo ${i + 1}">Retirer</button></div>`).join('');
  $('f-ph').hidden = S.photos.length >= 3; $('phc').textContent = S.photos.length + ' sur 3 photos ajoutées';
}
function addPhotos(inp) {
  const files = [...inp.files].filter(f => /^image\//.test(f.type)).slice(0, 3 - S.photos.length); inp.value = '';
  files.forEach(f => {
    const src = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); // ré-encodage : retire aussi les données de localisation (EXIF)
      c.toBlob(b => { URL.revokeObjectURL(src); if (b && S.photos.length < 3) { S.photos.push({ blob: b, url: URL.createObjectURL(b) }); showThumbs(); } }, 'image/jpeg', 0.8);
    };
    im.onerror = () => URL.revokeObjectURL(src); im.src = src;
  });
}

/* ---------- actions (appelées par data-a) ---------- */
const ACT = {
  next() { next(); },
  go(p) { return go(p); },
  goLogin() { S.tab = 'login'; return go('auth'); },
  tab(p) { S.tab = p === 'login' ? 'login' : 'signup'; S.msg = null; render(); },
  doc(p) { if (!DOCS[p]) return; if (S.view !== 'doc') S.from = S.view; S.doc = p; return go('doc'); },
  closeDoc() { return go(S.from || 'auth'); },
  scrollList() { const l = $('liste'); if (l) l.scrollIntoView({ behavior: 'smooth' }); },
  region(p) { S.region = REGIONS.includes(p) ? p : 'Toutes'; render(); },
  accept() {
    if (!$('ok') || !$('ok').checked) return bad('Coche la case pour accepter ces règles et continuer.');
    S.accepted = true; try { localStorage.setItem('vaho_consent', VAHO.CONSENT_VERSION); } catch (_) { /* ignoré */ }
    S.tab = 'signup'; return go('auth');
  },

  async signup() {
    if (S.busy !== null) return;
    const n = val('n'), e = val('e').toLowerCase(), p = $('p').value, r = $('r').value; S.f = { n, e };
    if (!n || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return bad('Renseigne ton nom et une adresse e-mail valide.');
    if (p.length < 8) return bad('Le mot de passe doit compter au moins 8 caractères.');
    const res = await spin('', () => sb.auth.signUp({ email: e, password: p, options: { data: { nom: n, role: r, consent_version: VAHO.CONSENT_VERSION }, emailRedirectTo: location.origin + location.pathname } }));
    if (res.e || res.v.error) return bad('Cette adresse e-mail n’est pas disponible, ou le mot de passe est trop faible.');
    S.f = {};
    if (res.v.data.session) return enter('Bienvenue ' + n + '. Ton compte est créé.');
    S.tab = 'login'; S.view = 'auth'; S.msg = { k: 'ok', t: 'Compte créé. Confirme ton adresse e-mail avec le message que tu viens de recevoir, puis connecte-toi.' }; render();
  },
  async login() {
    if (S.busy !== null) return;
    const e = val('e').toLowerCase(), p = $('p').value; S.f = { e };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return bad('E-mail ou mot de passe incorrect.');
    const fl = S.fails[e] || { n: 0, at: 0 };
    if (fl.n >= 5) { const left = 60000 - (Date.now() - fl.at); if (left > 0) return bad('Trop d’essais. Réessaie dans ' + Math.ceil(left / 1000) + ' secondes.'); fl.n = 0; }
    const res = await spin('', () => sb.auth.signInWithPassword({ email: e, password: p }));
    if (res.e || res.v.error) { fl.n++; fl.at = Date.now(); S.fails[e] = fl; return bad('E-mail ou mot de passe incorrect.'); }
    delete S.fails[e]; S.f = {}; return enter();
  },
  async logout() { await sb.auth.signOut(); resetSession(); S.tab = 'login'; return go('auth'); },

  forgot() { S.reset = null; return go('oubli'); },
  async sendCode() {
    const e = val('e').toLowerCase(); S.f = { e };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return bad('Renseigne ton adresse e-mail.');
    await sb.auth.resetPasswordForEmail(e); // même réponse que le compte existe ou non
    S.reset = { email: e, at: Date.now() };
    S.msg = { k: 'ok', t: 'Si cette adresse existe, un code à 6 chiffres vient d’être envoyé par e-mail.' }; render();
  },
  async resend() {
    if (!S.reset || Date.now() - S.reset.at < 60000) return;
    await sb.auth.resetPasswordForEmail(S.reset.email); S.reset.at = Date.now();
    S.msg = { k: 'ok', t: 'Un nouveau code vient d’être envoyé.' }; render();
  },
  async confirmReset() {
    const c = val('c'), p = $('p').value;
    if (!/^\d{6}$/.test(c)) return bad('Le code compte 6 chiffres.');
    if (p.length < 8) return bad('Le nouveau mot de passe doit compter au moins 8 caractères.');
    const v = await sb.auth.verifyOtp({ email: S.reset.email, token: c, type: 'recovery' });
    if (v.error) return bad('Code incorrect ou expiré.');
    const u = await sb.auth.updateUser({ password: p });
    await sb.auth.signOut(); resetSession();
    if (u.error) return bad('Ce mot de passe n’est pas accepté. Choisis-en un autre.');
    S.tab = 'login'; S.view = 'auth'; S.msg = { k: 'ok', t: 'Mot de passe modifié. Tu peux te connecter.' }; render();
  },

  async unlock(p) {
    const id = Number(p); if (!Number.isInteger(id)) return;
    const { data, error } = await sb.rpc('reveal_contact', { p_ad_id: id });
    if (error) {
      const x = explain(error);
      if (x.code === 'SOLDE_INSUFFISANT') { await go('params'); S.msg = { k: 'bad', t: x.text }; render(); return; }
      S.msg = { k: 'bad', t: x.text }; render(); return ACT.scrollList();
    }
    S.contacts[id] = data; await refreshProfile(); render();
  },
  askReport(p) { S.rp = Number(p); render(); },
  cancelReport() { S.rp = null; render(); },
  async sendReport(p) {
    const reason = val('rr'); S.rp = null;
    const { error } = await sb.rpc('report_ad', { p_ad_id: Number(p), p_reason: reason });
    S.msg = error ? { k: 'bad', t: explain(error).text } : { k: 'ok', t: 'Merci. Ton signalement a été envoyé à l’administrateur.' }; render(); ACT.scrollList();
  },

  rmPhoto(p) { const i = Number(p); if (S.photos[i]) { URL.revokeObjectURL(S.photos[i].url); S.photos.splice(i, 1); showThumbs(); } },
  async publish() {
    if (S.busy !== null) return;
    const c = document.querySelector('input[name=ct]:checked');
    const f = S.pf = { t: val('f-t'), c: val('f-c'), r: val('f-r'), v: val('f-v'), q: val('f-q'), d: val('f-d'), p: val('f-p'), ct: c ? c.value : '' };
    if (!f.t || !f.v || !f.q) return bad('Le titre, la ville et le quartier sont obligatoires.');
    if (!f.ct) return bad('Choisis comment le preneur te contactera : appel ou WhatsApp.');
    if (!looksPhone(f.p)) return bad('Numéro invalide. Exemple : +228 90 12 34 56.');
    S.busy = 'Envoi de ton annonce…'; render();
    const up = []; let err = null;
    for (const ph of S.photos) {
      const path = `${S.user.id}/${crypto.randomUUID()}.jpg`;
      const r = await sb.storage.from(VAHO.PHOTO_BUCKET).upload(path, ph.blob, { contentType: 'image/jpeg' });
      if (r.error) { err = r.error; break; } up.push(path);
    }
    if (!err) {
      const r = await sb.rpc('create_ad', { p_titre: f.t, p_categorie: f.c, p_region: f.r, p_ville: f.v, p_quartier: f.q, p_description: f.d, p_contact_type: f.ct, p_phone: f.p, p_photos: up });
      err = r.error;
    }
    S.busy = null;
    if (err) { if (up.length) await sb.storage.from(VAHO.PHOTO_BUCKET).remove(up); return bad(explain(err).text); }
    S.pf = null; await go('params'); S.msg = { k: 'ok', t: 'Annonce envoyée. Elle sera visible par les preneurs après approbation par l’administrateur.' }; render();
  },
  async removeAd(p) {
    const id = Number(p), a = S.ads.find(x => x.id === id); if (!a) return;
    const { error } = await sb.from('ads').delete().eq('id', id);
    if (error) return bad('Impossible de retirer cette annonce.');
    if (a.photos && a.photos.length) await sb.storage.from(VAHO.PHOTO_BUCKET).remove(a.photos);
    await refreshAds(); render();
  },

  async pickAmount(p) {
    const n = Number(p); if (S.busy !== null || !VAHO.PACKS.includes(n)) return;
    const r = await spin('Un instant…', () => sb.functions.invoke('kprimepay', { body: { action: 'create', amount: n } }));
    const d = r.v && r.v.data; let u = null;
    try { u = new URL(d && d.checkout_url); } catch (_) { u = null; }
    if (r.e || r.v.error || !u) return bad('Impossible de lancer le paiement pour le moment. Réessaie dans un instant.');
    if (u.protocol !== 'https:' || !/(^|\.)kprimepay\.com$/.test(u.hostname)) return bad('Adresse de paiement invalide.');
    S.busy = 'Un instant…'; render(); location.assign(u.href); // page officielle de KPrimePay
  },
  payDone() { S.payId = null; S.pay = null; return go('params'); },
  async clearHist() { await sb.rpc('clear_history'); await loadParams(); S.msg = { k: 'ok', t: 'Historique réinitialisé.' }; render(); },
  askDelete() { S.del = true; render(); },
  cancelDelete() { S.del = false; render(); },
  async delAccount() {
    const pw = $('dp').value; if (!pw) return bad('Entre ton mot de passe.');
    const r = await spin('Un instant…', () => sb.functions.invoke('account', { body: { action: 'delete-self', password: pw } }));
    if (r.e || r.v.error) { const code = r.v && r.v.error ? await fnError(r.v.error) : null; return bad(code === 'MOT_DE_PASSE_INCORRECT' ? 'Mot de passe incorrect.' : 'Suppression impossible pour le moment. Réessaie.'); }
    await sb.auth.signOut(); resetSession(); S.tab = 'signup'; S.view = 'auth'; S.msg = { k: 'ok', t: 'Ton compte a été supprimé définitivement.' }; render();
  }
};

/* ---------- affichage ---------- */
function render() {
  if (!S.accepted && !['splash', 'politique', 'doc'].includes(S.view)) S.view = 'politique';
  else if (S.accepted && !S.user && !['splash', 'auth', 'oubli', 'politique', 'doc'].includes(S.view)) S.view = 'auth';
  if (S.user && ['auth', 'oubli', 'politique'].includes(S.view)) S.view = S.isAdmin ? 'admin' : 'annonces';
  if (S.view === 'admin' && !(S.isAdmin && typeof vAdmin === 'function')) S.view = S.user ? 'annonces' : 'auth';
  if (S.view === 'publier' && !(S.profile && S.profile.role === 'donateur')) S.view = S.user ? 'annonces' : 'auth';
  const u = S.user, role = S.profile && S.profile.role;
  const V = { splash: vSplash, politique: vConsent, doc: vDoc, auth: vAuth, oubli: vOubli, annonces: vAnnonces, publier: vPublier, params: vParams, apropos: vApropos, pay: vPay, admin: typeof vAdmin === 'function' ? vAdmin : null };
  let nav = '';
  if (u && !S.isAdmin) {
    const items = [['annonces', 'Annonces']]; if (role === 'donateur') items.push(['publier', 'Publier un don']); items.push(['params', 'Paramètres'], ['apropos', 'À propos']);
    nav = items.map(([v, l]) => `<button ${A('go', v)}${S.view === v ? ' aria-current="page"' : ''}>${l}</button>`).join('');
  }
  $('hd').innerHTML = S.view === 'splash' ? '' : `<header><div class="wrap bar"><span class="brand">Vaho</span><nav aria-label="Navigation principale">${nav}</nav></div></header>`;
  $('ft').hidden = S.view === 'splash';
  document.documentElement.className = S.view === 'splash' ? 'ds' : '';
  const k = u && !S.isAdmin ? { annonces: 'bg3', params: role === 'donateur' ? 'bg4' : 'bg5', apropos: 'white' }[S.view] : '';
  $('bgl').className = k ? 'on ' + k : ''; document.body.className = k === 'white' ? 'white' : k ? 'photo' : '';
  $('ov').innerHTML = S.busy === null ? '' : `<div class="busy" role="status" aria-live="polite"><div class="spin" aria-hidden="true"></div>${S.busy ? `<p>${esc(S.busy)}</p>` : '<span class="sr">Chargement</span>'}</div>`;
  $('app').innerHTML = V[S.view]();
  if (S.view === 'publier') showThumbs();
}

/* ---------- événements ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a]'); if (!t || t.disabled) return;
  const f = ACT[t.dataset.a]; if (!f) return;
  e.preventDefault();
  Promise.resolve(f(t.dataset.p)).catch(() => { S.busy = null; bad('Une erreur est survenue. Réessaie dans un instant.'); });
});
document.addEventListener('change', e => { if (e.target.id === 'f-ph') addPhotos(e.target); });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT' && !['checkbox', 'radio', 'file'].includes(e.target.type)) { const b = document.querySelector('main .btn:not(.alt)'); if (b) b.click(); }
});
['click', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { S.act = Date.now(); }, true));
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && S.user) { resetSession(); S.view = 'auth'; S.tab = 'login'; render(); } });

/* ---------- minuteries ---------- */
setInterval(() => {
  const b = $('rs'); if (!b || !S.reset) return;
  const l = Math.max(0, 60 - Math.floor((Date.now() - S.reset.at) / 1000));
  b.disabled = l > 0; b.textContent = l > 0 ? 'Renvoyer le code dans ' + l + ' s' : 'Renvoyer le code';
}, 1000);
setInterval(() => {
  if (!S.user) return;
  if (Date.now() - S.act > 1800000) { sb.auth.signOut(); return; } // 30 minutes sans activité
  if (!S.isAdmin && S.view === 'annonces') { // un contact se referme seul après 2 heures, sans notification
    const k = Object.keys(S.contacts).filter(i => activeContact(i)).join();
    if (k !== S.vk) { S.vk = k; render(); }
  }
}, 30000);

/* ---------- démarrage ---------- */
const pid = new URLSearchParams(location.search).get('paiement');
if (pid && UUID.test(pid)) { S.payId = pid; history.replaceState(null, '', location.pathname); }
const bootP = loadUser().catch(() => false);
render();
setTimeout(next, 4200);

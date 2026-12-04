'use strict';
/* Vues (HTML). Aucune donnée secrète ici. Les actions passent par data-a (voir app.js). */
const note = () => S.msg ? `<div class="note ${S.msg.k}" role="status">${esc(S.msg.t)}</div>` : '';
const bk = (a, p) => `<button class="link back" ${A(a, p)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>Retour</button>`;
const photoUrl = p => `${VAHO.SUPABASE_URL}/storage/v1/object/public/${VAHO.PHOTO_BUCKET}/${String(p).split('/').map(encodeURIComponent).join('/')}`;
const activeContact = id => { const c = S.contacts[id]; return c && Date.parse(c.expires_at) > Date.now() ? c : null; };
const contactHtml = c => { const w = c.contact_type === 'whatsapp', d = String(c.phone).replace(/\D/g, ''); return `<div class="contact">${w ? 'WhatsApp' : 'Appel'} : <a href="${w ? 'https://wa.me/' + d : 'tel:+' + d}"${w ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(c.phone)}</a></div>`; };
const docBtns = () => `<button class="btn alt" ${A('doc', 'conditions')}>Conditions d’utilisation</button><button class="btn alt" ${A('doc', 'politique')}>Politique de confidentialité</button><button class="btn alt" ${A('doc', 'cookies')}>Cookies</button>`;
const legalPanel = () => `<div class="panel"><h3>Informations légales et aide</h3><div class="row">${docBtns()}</div><p class="meta" style="margin-top:var(--s2)">Besoin d’aide ? Écris à <a href="mailto:${esc(VAHO.SUPPORT_EMAIL)}" style="color:var(--ink)">${esc(VAHO.SUPPORT_EMAIL)}</a>.</p></div>`;
const delPanel = () => {
  const pre = S.profile.role === 'preneur' ? 'Ton compte, ton solde restant et ton historique' : 'Ton compte et tes annonces';
  return S.del
    ? `<div class="panel"><h3>Supprimer mon compte</h3><p class="meta" style="margin:var(--s1) 0 var(--s2)">Cette action est définitive. ${pre} seront supprimés. Confirme avec ton mot de passe.</p><div class="f"><label for="dp">Mot de passe</label><input id="dp" maxlength="72" type="password" autocomplete="current-password"></div><div class="row"><button class="btn danger" ${A('delAccount')}>Supprimer définitivement</button><button class="btn alt" ${A('cancelDelete')}>Annuler</button></div></div>`
    : `<div class="panel"><h3>Supprimer mon compte</h3><p class="meta" style="margin:var(--s1) 0 var(--s2)">Tu peux supprimer ton compte définitivement.</p><button class="btn danger" ${A('askDelete')}>Supprimer mon compte</button></div>`;
};

function vSplash() { return `<div class="splash" ${A('next')}><div class="mk mk1" role="img" aria-label="Logo Vaho"></div><p>Vaho vous souhaite<br>la bienvenue !</p></div>`; }

function vConsent() {
  return `<main><div class="narrow" style="max-width:560px">${note()}<h2>Avant de commencer</h2><p style="margin-bottom:var(--s3)">Pour utiliser Vaho, tu dois accepter nos règles. Tu peux les lire ici :</p><div class="row" style="margin:0 0 var(--s3)">${docBtns()}</div><div class="panel"><label style="display:flex;gap:var(--s1);align-items:flex-start"><input id="ok" type="checkbox" style="width:auto;min-height:0;margin-top:6px"><span>J’ai lu et j’accepte les conditions d’utilisation, la politique de confidentialité et l’utilisation des cookies.</span></label><div class="row"><button class="btn" ${A('accept')}>Continuer</button></div></div></div></main>`;
}

function vDoc() {
  const d = DOCS[S.doc] || DOCS.politique;
  return `<main><div class="narrow" style="max-width:720px">${bk('closeDoc')}<h2>${esc(d[0])}</h2><p class="meta" style="margin-bottom:var(--s3)">Dernière mise à jour : 3 décembre 2026.</p><div class="panel stack">${d[1].map(x => `<div><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div>`).join('')}</div></div></main>`;
}

function vAuth() {
  const s = S.tab === 'signup';
  return `<main><div class="narrow">${note()}<h2>${s ? 'Créer un compte' : 'Se connecter'}</h2>
<div class="tabs"><button class="chip" aria-pressed="${s}" ${A('tab', 'signup')}>Créer un compte</button><button class="chip" aria-pressed="${!s}" ${A('tab', 'login')}>Se connecter</button></div>
<div class="panel">
${s ? `<div class="f"><label for="n">Nom</label><input id="n" maxlength="60" value="${esc(S.f.n || '')}" autocomplete="name"></div>` : ''}
<div class="f"><label for="e">E-mail</label><input id="e" maxlength="120" type="email" value="${esc(S.f.e || '')}" autocomplete="username"></div>
<div class="f"><label for="p">Mot de passe</label><input id="p" maxlength="72" type="password" autocomplete="${s ? 'new-password' : 'current-password'}"></div>
${s ? `<div class="f"><label for="r">Je veux</label><select id="r"><option value="donateur">Donner des objets</option><option value="preneur">Prendre des objets</option></select></div>` : ''}
<button class="btn" ${A(s ? 'signup' : 'login')}>${s ? 'Créer mon compte' : 'Me connecter'}</button>
${s ? '' : `<p style="margin-top:var(--s2)"><button class="link" ${A('forgot')}>Mot de passe oublié ?</button></p>`}
</div><p class="meta" style="margin-top:var(--s2)">Besoin d’aide ? Écris à ${esc(VAHO.SUPPORT_EMAIL)}.</p></div></main>`;
}

function vOubli() {
  const two = !!S.reset, left = two ? Math.max(0, 60 - Math.floor((Date.now() - S.reset.at) / 1000)) : 0;
  return `<main><div class="narrow">${bk('goLogin')}${note()}<h2>Mot de passe oublié</h2><div class="panel">
${two ? `<div class="f"><label for="c">Code à 6 chiffres</label><input id="c" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
<div class="f"><label for="p">Nouveau mot de passe</label><input id="p" maxlength="72" type="password" autocomplete="new-password"></div>
<button class="btn" ${A('confirmReset')}>Changer le mot de passe</button>
<p style="margin-top:var(--s2)"><button id="rs" class="btn alt" ${A('resend')}${left > 0 ? ' disabled' : ''}>${left > 0 ? 'Renvoyer le code dans ' + left + ' s' : 'Renvoyer le code'}</button></p>`
    : `<div class="f"><label for="e">E-mail du compte</label><input id="e" maxlength="120" type="email" value="${esc(S.f.e || '')}"></div><button class="btn" ${A('sendCode')}>Recevoir un code</button>`}
</div></div></main>`;
}

function imgBlock(a) {
  if (!a.photos || !a.photos.length) return `<div class="img">${esc(a.categorie)}</div>`;
  return `<div class="rail" tabindex="0" role="group" aria-label="Photos : ${esc(a.titre)}">${a.photos.map((p, i) => `<img src="${esc(photoUrl(p))}" alt="${esc(a.titre)}, photo ${i + 1}">`).join('')}</div>${a.photos.length > 1 ? `<p class="meta" style="padding:var(--s1) var(--s2) 0">${a.photos.length} photos, fais défiler</p>` : ''}`;
}
function rpt(a) {
  if (S.profile.role !== 'preneur') return '';
  if (S.rp === a.id) return `<div class="f" style="margin:var(--s1) 0 0"><label for="rr">Motif du signalement</label><select id="rr">${REASONS.map(r => `<option>${esc(r)}</option>`).join('')}</select><div class="row"><button class="btn alt" ${A('sendReport', a.id)}>Envoyer</button><button class="btn alt" ${A('cancelReport')}>Annuler</button></div></div>`;
  return `<button class="link" style="align-self:flex-start;min-height:36px" ${A('askReport', a.id)}>Signaler ce donateur</button>`;
}

function vAnnonces() {
  const list = S.ads.filter(a => a.status === 'approved' && (S.region === 'Toutes' || a.region === S.region));
  const chips = ['Toutes'].concat(REGIONS).map(r => `<button class="chip" aria-pressed="${S.region === r}" ${A('region', r)}>${r}</button>`).join('');
  const cards = list.map(a => {
    const c = activeContact(a.id);
    const act = S.profile.role !== 'preneur' ? '<p class="meta">Contact réservé aux preneurs.</p>' : c ? contactHtml(c) : `<button class="btn" ${A('unlock', a.id)}>Voir le contact, 100 FCFA</button>`;
    return `<article class="card">${imgBlock(a)}<div class="body"><h3>${esc(a.titre)}</h3><p class="meta">${esc(a.categorie)} à ${esc(a.ville)}, ${esc(a.quartier)}, région ${esc(a.region)}</p><p>${esc(a.description)}</p>${act}${rpt(a)}</div></article>`;
  }).join('');
  return `<section class="hero"><div class="wrap"><div class="plate"><h1>Ce qui ne sert plus chez toi peut servir chez un autre.</h1><p>Donne tes meubles et ustensiles un peu usés à des Togolais qui en ont besoin. Publier est gratuit.</p><button class="btn" ${A('scrollList')}>Voir les annonces</button></div></div></section>
<main id="liste"><div class="wrap">${note()}<h2>Annonces</h2><div class="chips" role="group" aria-label="Filtrer par région">${chips}</div>${cards ? `<div class="grid">${cards}</div>` : '<p>Aucune annonce dans cette région pour le moment.</p>'}</div></main>`;
}

function vPublier() {
  const f = S.pf || {}, o = (a, s) => a.map(x => `<option${x === s ? ' selected' : ''}>${esc(x)}</option>`).join('');
  return `<main><div class="narrow" style="max-width:640px">${bk('go', 'annonces')}${note()}<h2>Publier un don</h2><p class="meta" style="margin-bottom:var(--s3)">Gratuit pour les donateurs. Ton numéro reste caché tant qu’un preneur n’a pas payé pour le voir. Dons publiés ces 7 derniers jours : <span id="quota">${S.quota ? S.quota.used : 0}</span> sur 3. Ton annonce sera visible après approbation par l’administrateur.</p><div class="panel">
<div class="f"><label for="f-t">Titre</label><input id="f-t" maxlength="80" value="${esc(f.t || '')}" placeholder="Ex. Canapé trois places"></div>
<div class="two"><div class="f"><label for="f-c">Catégorie</label><select id="f-c">${o(CATS, f.c)}</select></div><div class="f"><label for="f-r">Région</label><select id="f-r">${o(REGIONS, f.r)}</select></div></div>
<div class="f"><label for="f-v">Ville et quartier</label><div class="two"><input id="f-v" maxlength="40" value="${esc(f.v || '')}" placeholder="Ville" aria-label="Ville"><input id="f-q" maxlength="40" value="${esc(f.q || '')}" placeholder="Quartier" aria-label="Quartier"></div></div>
<div class="f"><label for="f-d">Description</label><textarea id="f-d" rows="3" maxlength="400">${esc(f.d || '')}</textarea></div>
<div class="f"><label for="f-ph">Photos de l’article (jusqu’à 3)</label><input id="f-ph" type="file" accept="image/*" multiple><p class="meta" id="phc"></p><div id="thumbs" class="thumbs"></div></div>
<div class="f"><label for="f-p">Numéro</label><input id="f-p" type="tel" maxlength="20" value="${esc(f.p || '')}" placeholder="+228"></div>
<fieldset class="f" style="border:0;padding:0;margin:0 0 var(--s2)"><legend>Le preneur te contactera par</legend><div class="row" style="margin:0"><label class="opt"><input type="radio" name="ct" value="appel"${f.ct === 'appel' ? ' checked' : ''}>Appel</label><label class="opt"><input type="radio" name="ct" value="whatsapp"${f.ct === 'whatsapp' ? ' checked' : ''}>WhatsApp</label></div></fieldset>
<button class="btn" ${A('publish')}>Publier gratuitement</button></div></div></main>`;
}

function vParams() {
  const u = S.profile;
  if (u.role === 'donateur') {
    const rows = S.ads.filter(a => a.owner === S.user.id).map(a => `<tr><td>${esc(a.titre)}<br><span class="meta">${a.status === 'approved' ? 'En ligne' : a.status === 'refused' ? 'Refusée par l’administrateur' : 'En attente d’approbation'}</span></td><td>${esc(a.region)}</td><td><button class="btn alt" ${A('removeAd', a.id)}>Retirer</button></td></tr>`).join('');
    return `<section class="settings"><div class="wrap stack">${bk('go', 'annonces')}${note()}<h2>Paramètres</h2>
<div class="panel"><p class="meta">Compte donateur</p><h3 style="margin-top:4px">${esc(u.nom)}</h3><p>${esc(S.user.email)}</p><div class="row"><button class="btn" ${A('go', 'publier')}>Publier un don</button><button class="btn alt" ${A('logout')}>Se déconnecter</button></div></div>
<div class="panel"><h3>Mes annonces</h3><div class="scroll">${rows ? `<table><tbody>${rows}</tbody></table>` : '<p class="meta" style="margin-top:var(--s1)">Tu n’as encore publié aucun don.</p>'}</div></div>
${delPanel()}${legalPanel()}</div></section>`;
  }
  const st = S.stats || { solde: u.solde, seen: 0, spent: 0, recharged: 0 };
  const rows = S.hist.map(h => `<tr><td>${esc(h.label)}</td><td>${h.amount > 0 ? '+' : ''}${fr(h.amount)}</td></tr>`).join('');
  const next = Math.max(1, Math.ceil((Date.parse(u.hist_cleared_at) + 72 * 3600000 - Date.now()) / 3600000));
  return `<section class="settings"><div class="wrap stack">${bk('go', 'annonces')}${note()}<h2>Paramètres</h2>
<div class="panel"><h3>Tableau de bord</h3><div class="stats"><div><p class="meta">Solde disponible</p><p class="big">${fr(st.solde)}</p></div><div><p class="meta">Contacts vus</p><p class="big">${st.seen}</p></div><div><p class="meta">Total dépensé</p><p class="big">${fr(st.spent)}</p></div><div><p class="meta">Total rechargé</p><p class="big">${fr(st.recharged)}</p></div></div></div>
<div class="panel"><h3>Recharger mon compte</h3><p class="meta" style="margin-top:var(--s1)">Choisis un montant. Tu choisis ensuite ton moyen de paiement (Mix by Yas ou Moov Money) sur la page de KPrimePay. Le paiement par carte bancaire n’est pas proposé.</p><div class="row">${VAHO.PACKS.map(n => `<button class="btn alt" ${A('pickAmount', n)}>${fr(n)}</button>`).join('')}</div></div>
<div class="panel"><h3>Historique</h3><p class="meta" style="margin:var(--s1) 0 var(--s2)">Effacé automatiquement toutes les 72 heures. Prochain effacement dans ${next} h.</p><div class="row" style="margin:0 0 var(--s2)"><button class="btn alt" ${A('clearHist')}>Réinitialiser l’historique</button></div><div class="scroll">${rows ? `<table><tbody>${rows}</tbody></table>` : '<p class="meta" style="margin-top:var(--s1)">Aucun mouvement. Recharge ton compte pour voir des contacts.</p>'}</div></div>
<div class="row"><button class="btn alt" ${A('logout')}>Se déconnecter</button></div>
${delPanel()}${legalPanel()}</div></section>`;
}

function vApropos() {
  return `<section class="aboutsec"><div class="wrap">${bk('go', 'annonces')}<img src="logo-vaho.png" alt="Logo officiel de Vaho" width="320" height="320">
<div style="max-width:60ch"><h2>À propos de Vaho</h2>
<p>Vaho permet à des Togolais de donner des meubles et des ustensiles encore utiles à des personnes qui en ont besoin. Rien n’est jeté, tout est réutilisé.</p>
<p>Donner est gratuit. Pour voir le contact d’un donateur, le preneur paie 100 FCFA. Les annonces sont classées par région : Maritime, Plateaux, Centrale, Kara et Savanes.</p>
<p>Une question ? Écris à ${esc(VAHO.SUPPORT_EMAIL)}.</p></div></div></section>`;
}

function vPay() {
  const st = (S.pay && S.pay.status) || 'checking';
  const T = { checking: 'Vérification de ton paiement…', paid: 'Paiement reçu. Ton compte est rechargé.', pending: 'Ton paiement n’est pas encore confirmé. Si tu as payé, ton solde sera mis à jour dans quelques minutes.', failed: 'Le paiement n’a pas abouti. Aucun montant n’a été ajouté à ton solde.' };
  return `<main><div class="narrow"><h2>Paiement KPrimePay</h2><div class="panel"><p>${T[st]}</p>${st === 'checking' ? '' : `<div class="row"><button class="btn" ${A('payDone')}>Voir mon compte</button></div>`}</div></div></main>`;
}

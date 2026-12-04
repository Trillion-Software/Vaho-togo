'use strict';
/*
  Écran administrateur. Ce fichier n'est chargé que si le jeton de connexion porte le rôle admin,
  mais cela n'est qu'un confort d'affichage : CHAQUE action ci-dessous est de toute façon
  vérifiée et refusée par Supabase si la personne n'est pas administrateur (voir 2-supabase).
*/
const AD = { d: {}, pend: [], reps: [], cf: null };
async function adminLoad() {
  const [d, p, r] = await Promise.all([sb.rpc('admin_dashboard'), sb.rpc('admin_pending_ads'), sb.rpc('admin_reports')]);
  AD.d = d.data || {}; AD.pend = p.data || []; AD.reps = r.data || [];
  await refreshAds();
}
function vAdmin() {
  const d = AD.d, dt = x => x ? new Date(x).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const earn = (k, lab, amt, since) => `<div class="panel"><p class="meta">${lab}</p><p class="big">${fr(amt || 0)}</p><p class="meta">Depuis le ${dt(since)}</p><div class="row">${AD.cf === k ? `<button class="btn danger" ${A('admReset', k)}>Confirmer</button><button class="btn alt" ${A('admAsk', '')}>Annuler</button>` : `<button class="btn alt" ${A('admAsk', k)}>Réinitialiser</button>`}</div></div>`;
  const pend = AD.pend.map(a => `<tr><td><strong>${esc(a.titre)}</strong><br><span class="meta">${esc(a.categorie)}, ${esc(a.ville)}, ${esc(a.quartier)}, région ${esc(a.region)}</span><br>${esc(a.description)}<br><span class="meta">Donateur : ${esc(a.owner_email)}</span>${(a.photos || []).length ? `<div class="thumbs">${a.photos.map(p => `<div class="th"><img src="${esc(photoUrl(p))}" alt="Photo de ${esc(a.titre)}"></div>`).join('')}</div>` : ''}</td><td><div class="row" style="margin:0"><button class="btn" ${A('admStatus', a.id + ':approved')}>Approuver</button><button class="btn alt" ${A('admStatus', a.id + ':refused')}>Refuser</button></div></td></tr>`).join('');
  const reps = AD.reps.map(r => { const key = 'd' + r.id; return `<tr><td>${esc(r.titre)}<br><span class="meta">${esc(r.reason)}, signalé par ${esc(r.reporter_email)}</span></td><td>${esc(r.owner_email)}</td><td><div class="row" style="margin:0">${AD.cf === key ? `<button class="btn danger" ${A('admDelDonor', r.id)}>Confirmer</button><button class="btn alt" ${A('admAsk', '')}>Annuler</button>` : `<button class="btn danger" ${A('admAsk', key)}>Supprimer le donateur</button><button class="btn alt" ${A('admDismiss', r.id)}>Ignorer</button>`}</div></td></tr>`; }).join('');
  const live = S.ads.filter(a => a.status === 'approved').map(a => `<tr><td>${esc(a.titre)}</td><td>${esc(a.region)}</td><td><button class="btn alt" ${A('admRemove', a.id)}>Retirer</button></td></tr>`).join('');
  return `<main><div class="wrap stack">${note()}<div class="top"><h2 style="margin:0">Espace administrateur</h2><button class="btn alt" ${A('logout')}>Se déconnecter</button></div>
<div class="two">${earn('month', 'Gagné ce mois', d.mois, d.mois_depuis)}${earn('year', 'Gagné cette année', d.annee, d.annee_depuis)}</div>
<div class="two"><div class="panel"><p class="meta">Comptes créés</p><p class="big">${d.comptes || 0}</p></div><div class="panel"><p class="meta">Annonces en ligne</p><p class="big">${d.annonces || 0}</p></div><div class="panel"><p class="meta">Contacts vus</p><p class="big">${d.contacts_vus || 0}</p></div><div class="panel"><p class="meta">Total rechargé</p><p class="big">${fr(d.recharge_total || 0)}</p></div></div>
<div class="panel"><h3>Annonces à approuver</h3><div class="scroll">${pend ? `<table><tbody>${pend}</tbody></table>` : '<p class="meta" style="margin-top:var(--s1)">Aucune annonce en attente.</p>'}</div></div>
<div class="panel"><h3>Signalements</h3><div class="scroll">${reps ? `<table><tbody>${reps}</tbody></table>` : '<p class="meta" style="margin-top:var(--s1)">Aucun signalement.</p>'}</div></div>
<div class="panel"><h3>Modération</h3><div class="scroll">${live ? `<table><tbody>${live}</tbody></table>` : '<p class="meta" style="margin-top:var(--s1)">Aucune annonce en ligne.</p>'}</div></div></div></main>`;
}
const admDone = async (error, okMsg) => { AD.cf = null; if (error) S.msg = { k: 'bad', t: 'Action refusée ou impossible.' }; else { S.msg = okMsg ? { k: 'ok', t: okMsg } : null; await adminLoad(); } render(); };
Object.assign(ACT, {
  admAsk(p) { AD.cf = p || null; render(); },
  async admReset(p) { const r = await sb.rpc('admin_reset_counter', { p_key: p }); return admDone(r.error, 'Compteur réinitialisé.'); },
  async admStatus(p) { const [id, st] = String(p).split(':'); const r = await sb.rpc('admin_set_status', { p_ad_id: Number(id), p_status: st }); return admDone(r.error, st === 'approved' ? 'Annonce approuvée.' : 'Annonce refusée.'); },
  async admDismiss(p) { const r = await sb.rpc('admin_dismiss_report', { p_id: Number(p) }); return admDone(r.error); },
  async admDelDonor(p) { const r = await sb.functions.invoke('account', { body: { action: 'admin-delete-donor', report_id: Number(p) } }); return admDone(r.error, 'Donateur supprimé.'); },
  async admRemove(p) {
    const id = Number(p), a = S.ads.find(x => x.id === id), r = await sb.from('ads').delete().eq('id', id);
    if (!r.error && a && a.photos && a.photos.length) await sb.storage.from(VAHO.PHOTO_BUCKET).remove(a.photos);
    return admDone(r.error, 'Annonce retirée.');
  }
});

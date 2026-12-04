'use strict';
const $ = id => document.getElementById(id);
const val = id => (($(id) && $(id).value) || '').trim();
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fr = n => Number(n).toLocaleString('fr-FR') + ' FCFA';
// attributs d'action : aucun gestionnaire en ligne (compatible avec la politique CSP)
const A = (a, p) => `data-a="${a}"${p === undefined ? '' : ` data-p="${esc(p)}"`}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const REGIONS = ['Maritime', 'Plateaux', 'Centrale', 'Kara', 'Savanes'];
const CATS = ['Meubles', 'Ustensiles de cuisine', 'Effets personnels', 'Autre'];
const REASONS = ['Fausse annonce', 'Demande d’argent', 'Comportement abusif', 'Autre'];
// contrôle de confort côté écran ; la vraie validation est faite par la base de données
const looksPhone = p => { const d = String(p).replace(/\D/g, ''); return (String(p).trim().startsWith('+') && d.length >= 8 && d.length <= 15) || d.length === 8 || (d.startsWith('228') && d.length === 11); };

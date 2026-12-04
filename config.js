'use strict';
/*
  Configuration PUBLIQUE de Vaho.
  Ici, seules les informations publiques par conception sont permises :
  - l'adresse de ton projet Supabase,
  - la clé "publishable" (sb_publishable_...) ou, à défaut, la clé "anon".
  Ces deux valeurs sont visibles dans tout navigateur, c'est normal : la sécurité vient des règles
  de la base (voir le dossier 2-supabase), pas du secret de ces valeurs.

  NE METS JAMAIS ICI : la clé "secret" (sb_secret_...), la clé "service_role", une clé KPrimePay,
  l'e-mail de l'administrateur, un mot de passe ou un jeton.
*/
const VAHO = {
  SUPABASE_URL: 'https://ppwkmwlfyqqekzwllxiy.supabase.co',
  SUPABASE_KEY: 'sb_publishable_rhd9djTT14ziqiu0I4O-Tg_X5ptw9-L',
  SUPPORT_EMAIL: 'vaho.tg@outlook.com',
  PACKS: [700, 1500, 5000],
  PHOTO_BUCKET: 'ad-photos',
  CONSENT_VERSION: '2026-12-03'
};

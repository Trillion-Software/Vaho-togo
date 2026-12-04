'use strict';
/* Textes légaux affichés dans l'application (à faire relire par un juriste avant le lancement). */
const DOCS={
conditions:['Conditions d’utilisation',[
['Objet','Vaho permet à des personnes au Togo de donner gratuitement des objets d’occasion et à d’autres personnes de les récupérer. Vaho met les personnes en relation. Vaho ne vend pas les objets et ne participe pas à leur remise.'],
['Compte','La création d’un compte par e-mail est obligatoire pour publier ou consulter les annonces. Les informations données doivent être exactes. Tu gardes ton mot de passe secret et tu es responsable de l’usage de ton compte.'],
['Donateurs','Publier une annonce est gratuit, dans la limite de 3 dons par semaine. Chaque annonce est vérifiée et approuvée par l’administrateur avant d’être visible. Tu ne donnes que des objets qui t’appartiennent, tu les décris honnêtement et tu indiques leur état réel. Les objets dangereux, interdits ou volés sont refusés.'],
['Preneurs','Tu recharges ton compte de 700, 1500 ou 5000 FCFA, sur la page officielle de KPrimePay, par Mix by Yas ou Moov Money uniquement, sans carte bancaire. Afficher le contact d’un donateur coûte 100 FCFA, débités au moment de l’affichage. Un contact reste visible pendant 2 heures, puis il faut payer de nouveau pour le revoir. Tu peux afficher au plus 7 contacts par jour. Les règles de remboursement seront précisées avant l’activation des paiements.'],
['Remise des objets','La rencontre et la remise se font directement entre le donateur et le preneur, sous leur responsabilité. Vaho ne garantit ni l’état de l’objet ni la rencontre. Nous conseillons un lieu public, en journée.'],
['Comportements interdits','Demander de l’argent pour un objet annoncé comme don, publier de fausses annonces, harceler un autre utilisateur ou utiliser un contact dans un autre but que le don.'],
['Modération','Un preneur peut signaler un donateur. L’administrateur peut retirer une annonce ou supprimer le compte d’un donateur qui ne respecte pas ces conditions.'],
['Contact','Pour toute question : vaho.tg@outlook.com.']]],
politique:['Politique de confidentialité',[
['Qui sommes-nous','Vaho est une plateforme togolaise de dons d’objets d’occasion. Pour toute question sur tes données, écris à vaho.tg@outlook.com.'],
['Données que nous collectons','Ton nom, ton adresse e-mail, ton mot de passe (conservé sous forme protégée, jamais lisible), ton rôle de donateur ou de preneur, les annonces que tu publies (titre, description, photos, région, ville et quartier, numéro d’appel ou WhatsApp) et l’historique de tes recharges et de tes contacts vus.'],
['Pourquoi nous les utilisons','Pour créer et sécuriser ton compte, afficher les annonces par région, gérer ton solde, montrer le contact d’un donateur après le paiement de 100 FCFA, répondre à tes demandes et retirer les annonces inappropriées.'],
['Qui voit ton numéro','Le numéro de téléphone d’un donateur n’est visible que par un preneur connecté qui a payé 100 FCFA pour ce contact. Il n’est jamais affiché publiquement.'],
['Partage de tes données','Nous ne vendons pas tes données. Elles sont hébergées chez notre prestataire technique Supabase. Les paiements passent par la passerelle KPrimePay, par Mix by Yas ou Moov Money.'],
['Durée de conservation','Tes données sont gardées tant que ton compte existe. L’historique affiché dans les paramètres d’un preneur est effacé automatiquement toutes les 72 heures. Tu peux demander sa suppression à tout moment. Tu peux aussi supprimer toi-même ton compte depuis tes paramètres.'],
['Tes droits','Tu peux demander l’accès à tes données, leur correction, leur suppression, ou t’opposer à leur usage, en écrivant à vaho.tg@outlook.com.'],
['Sécurité','L’accès à l’espace d’administration est réservé à un seul administrateur, protégé par un e-mail et un mot de passe personnels.'],
['Changements','Si cette politique change, nous te demanderons de l’accepter de nouveau.']]],
cookies:['Cookies',[
['Qu’est-ce qu’un cookie','Un cookie est un petit fichier enregistré dans ton navigateur quand tu utilises un site.'],
['Ceux que Vaho utilise','Seulement ce qui est nécessaire au fonctionnement, dans les cookies ou le stockage local de ton navigateur : garder ta session ouverte après ta connexion et retenir que tu as accepté ces règles.'],
['Ceux que Vaho n’utilise pas','Aucun cookie de publicité et aucun suivi de ta navigation sur d’autres sites.'],
['Ton choix','Tu peux supprimer les cookies dans les réglages de ton navigateur. Dans ce cas, tu devras te reconnecter et accepter de nouveau ces règles.'],
['Contact','Pour toute question : vaho.tg@outlook.com.']]]};

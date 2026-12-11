// L'onglet « Applications » (RGI_02014, Antoine a PCP049-1123-p : « Choix A : 1A / 2A : un onglet « Applications », et
// l'adresse courte 88systems.io/cdp/factures qui renvoie vers la page derriere la connexion ») : une carte par ecran de
// travail auquel la personne a droit (son equipe, son nom, ce qu'il fait, son adresse, sa mise a jour, « Ouvrir »),
// sur le modele de l'option 1A de la fiche de choix. Les ecrans viennent de /api/automatisations (champ « ecran »,
// donne seulement a qui a le droit sur l'automatisation) ; chacun s'ouvre dans un nouvel onglet, avec son bandeau.
"use strict";

// RGI_02024 (Antoine a PCP049-1123-ag : « Choix A : L'écran s'ouvre dans le portail : « Ouvrir » affiche l'écran sous le
// bandeau et le menu, l'onglet Applications reste allumé, sans nouvel onglet ») : « Ouvrir » mene a cette meme page,
// `?ecran=<id>`, qui montre l'ecran servi par l'API dans un cadre ; l'API ne le laisse afficher que par le portail
// RGI_02060 : un ecran qui a une adresse courte s'ouvre par elle (88systems.io/cdp/factures)
function lienEcran(a) {
  return a.ecran.court || "applications.html?" + new URLSearchParams({ ecran: a.id });
}

// RGI_02032 (Antoine a PCP049-1124-a : l'option C de la fiche « tete de l'ecran », « la barre collee a l'ecran ») : ni
// titre ni lien au-dessus ; une barre fine d'un seul tenant avec le cadre, « ‹ Applications / <nom> » a gauche, l'equipe a
// droite, pour laisser toute la hauteur a l'ecran. Le nom et l'equipe sont lus dans la page de l'ecran.
function vueEcran(a) {
  const e = a.ecran, nom = e.nom || a.nom;
  const retour = el("a", "ap-retour");
  retour.href = "applications.html";
  retour.append(ico("chevron", 16), "Applications");
  const fil = el("div", "ap-fil");
  fil.append(retour, el("span", "ap-sep", "/"), el("h1", null, nom));
  const tete = el("div", "ap-tete");
  tete.append(fil);
  // RGI_02045 (depot d'Antoine du 2026-11-24 a 13h54 : « ce truc "Aperçu : factures reçues du 19 au 24 novembre [...]" on
  // va le supprimer, et juste mettre un "A l'essai" à la place de "Comptabilité fournisseurs" [...] A l'essai surligné en
  // jaune bien sur ») : un ecran dont l'automatisation est en rodage ou en construction porte « À l'essai », a la place
  // de l'equipe ; les autres, leur equipe. Le message d'apercu (RGI_02040) n'est plus montre.
  if (a.rodage || statutDe(a) === "construction") tete.append(el("span", "ap-essai", "À l'essai"));
  else if (e.equipe) tete.append(el("span", "ap-eq-t", e.equipe));
  const cadre = el("iframe", "ap-cadre");
  cadre.title = nom;
  cadre.src = API + "/api/automatisations/" + encodeURIComponent(a.id) + "/page";
  const app = el("div", "ap-app");
  app.append(tete, cadre);
  return [app];
}

function carteAppli(a) {
  const e = a.ecran, nom = e.nom || a.nom, url = lienEcran(a);
  // RGI_02034 (Antoine a PCP049-1124-j : « il faut supprimer "Comptabilité fournisseurs · Aucune facture" » ; la phrase
  // « Traitement automatique des factures fournisseurs ») : ni equipe ni compte ; la phrase vient de la page de l'ecran,
  // l'objectif de l'automatisation a defaut
  const li = el("li", "carte ap-c");
  li.append(el("h2", "ap-nom", nom));
  const quoi = e.description || a.objectif;
  li.append(el("p", "ap-quoi", quoi || ""));   // DEC_02069 : une case par colonne, meme vide, pour garder la grille
  const ouvrir = el("a", "btn b-l");
  ouvrir.href = url;
  ouvrir.setAttribute("aria-label", "Ouvrir " + nom);
  ouvrir.append("Ouvrir");
  const pied = el("div", "ap-pied");
  // RGI_02023 (Antoine, page de pilotage, 2026-11-23 : « dans la page application, tu peux déjà supprimer tout ca :
  // "88systems.io/cdp/factures Mis à jour le 23/11 à 23:07" et "Les écrans de travail préparés par vos automatisations.
  // Chacun s'ouvre dans un nouvel onglet." ») : ni l'adresse, ni la mise a jour, ni la phrase d'introduction
  pied.append(ouvrir);
  li.append(pied);
  // DEC_02088 (choix 1A d'Antoine a PCP049-1206-l) : la ligne entiere ouvre l'application ; « Ouvrir » reste a droite
  li.addEventListener("click", (e) => { if (!e.target.closest("a")) location.href = url; });
  return li;
}

function vueApplications([autos]) {
  const applis = autos.automatisations.filter((a) => a.ecran);
  // l'ecran voulu : `?ecran=` (son identifiant ou son adresse courte), ou l'adresse courte qui a servi la page ; RGI_02060 :
  // l'adresse affichee devient l'adresse courte de l'ecran ouvert, et « applications » si aucun n'est ouvert
  const q = new URLSearchParams(location.search), voulu = q.get("ecran") || nomDeChemin();
  const ouvert = voulu && applis.find((a) => a.id === voulu || (a.ecran.court && a.ecran.court === voulu));
  q.delete("ecran");
  const reste = q.toString() ? "?" + q : "";
  if (ouvert) {
    if (ouvert.ecran.court) adressePropre(ouvert.ecran.court, reste);
    return vueEcran(ouvert);
  }
  if (nomDeChemin() !== "applications") adressePropre("applications", reste);
  const h1 = el("h1", null, "Applications");
  // DEC_02378 (choix B d'Antoine a PCP049-1211-e) : l'onglet existe pour chaque client, vide s'il le faut
  // la page vide prend la carte de Cartographie, sans bouton (Antoine, 2026-12-11, a PCP049-1211-h : « dans l'onglet
  // application, je veux une carte un peu comme ca, meme si ya aucun bouton cliquable vu que pas d'application »)
  if (!applis.length) {
    const carte = el("div", "carte ca");
    carte.append(el("p", "ca-t", "Aucune application pour l'instant"),
      el("p", "discret", "Vos applications seront ici dès qu'elles sont mises en service."));
    return [h1, carte];   // RGI_02023 : la page n'a pas de phrase d'introduction, la carte seule
  }
  const ul = el("ul", "ap-liste");
  // DEC_02069 (choix 1B d'Antoine a PCP049-1205-ar : « ok pour 1B. Exceptionnellement, enleve lentete de colonne ouvrir ») :
  // une liste a l'en-tete bleu, comme Rapports ; la colonne du bouton sans titre
  const lt = el("li", "ap-lt");
  lt.setAttribute("aria-hidden", "true");
  lt.append(el("span", null, "Application"), el("span", null, "Description"), el("span"));
  ul.append(lt, ...applis.map(carteAppli));
  return [h1, ul];
}

// l'ecran ouvert ne se redessine pas a chaque relecture des automatisations : son cadre se rechargerait sous la main
let ecranPose = false;
demarrer(() => suivre([SOURCES.autos], (d, premier) => {
  if (ecranPose) return;
  const vue = vueApplications(d);
  ecranPose = vue.some((x) => x.classList.contains("ap-app"));
  poser(vue, premier);
}));

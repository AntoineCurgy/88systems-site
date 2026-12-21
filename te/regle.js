"use strict";

const parLien = (methode, corps, jeton) => appeler(methode, "/api/lien/regle", corps, "json", undefined, { Authorization: "Lien " + jeton });
const FAIT = { valide: "validé", refuse: "refusé" };

function montrer(...contenu) {
  const boite = el("section", "rp court");
  boite.append(...contenu);
  $("contenu").replaceChildren(boite);
}

function versEcran(d) {
  if (!d || !d.ecran) return [];
  const p = el("p", "qn-p"), a = el("a", "lien", "Ouvrir l'écran des règles");
  a.href = d.ecran;
  p.append(a);
  return [p];
}

function dire(titre, d, ...textes) {
  document.title = titre;
  const h = el("h1", null, titre);
  h.tabIndex = -1;
  montrer(h, ...textes.map((t) => el("p", "qn-p", t)), ...versEcran(d));
  h.focus();
}

const lienPerdu = () => dire("Ce lien ne fonctionne plus", null, `Ouvrez l'écran des règles depuis le portail, ou écrivez à ${CONTACT}.`);

function faits(r) {
  const dl = el("dl", "rg-f");
  [["Société", [r.societe, r.nom_societe].filter(Boolean).join(" · ")], ["Opérations", r.motif ? `« ${r.motif} »` : ""],
   ["Compte proposé", r.compte], ["Tiers proposé", r.tiers]].forEach(([k, v]) => { if (v) dl.append(el("dt", null, k), el("dd", null, v)); });
  return dl;
}

function heure(iso) { return majLisible(iso); }

function deja(d) {
  return dire("Votre avis est déjà enregistré", d, `Vous avez ${FAIT[d.deja.avis] || "donné votre avis sur"} cette règle (${heure(d.deja.le)}).`,
    "Pour changer d'avis, ouvrez l'écran des règles.");
}

function vueAvis(d, avis, jeton) {
  if (d.change) return dire("Cette règle a changé depuis l'email", d, "Ouvrez l'écran des règles pour la voir telle qu'elle est aujourd'hui.");
  if (d.deja) return deja(d);
  if (["validee", "refusee", "posee"].includes(d.etat)) return dire("Cette règle est déjà tranchée", d, "Rien n'est à faire de votre part.");
  const refuser = avis === "refuse", titre = refuser ? "Refuser la règle" : "Valider la règle";
  document.title = titre;
  const fen = el("form"), zone = el("textarea", "dm-t"), message = el("p", "discret"), envoyer = bouton("btn", refuser ? "Confirmer le refus" : "Confirmer la validation");
  fen.noValidate = true;
  envoyer.type = "submit";
  message.setAttribute("role", "status");
  const suite = el("p", "qn-p", refuser ? "Elle ne partira pas vers Sage. Dites en une phrase pourquoi vous la refusez." : "Elle partira vers Sage au passage de demain matin.");
  fen.append(el("h1", null, titre), faits(d.regle), suite);
  if (refuser) {
    zone.id = "motif";
    zone.maxLength = 1000;
    const lab = el("label", "sr", "Pourquoi refusez-vous cette règle ?");
    lab.htmlFor = "motif";
    fen.append(lab, zone);
  }
  const qui = el("p", "rp-q", `Vous donnez votre avis en tant que ${d.nom}.`), pasMoi = bouton("lien", "Ce n'est pas moi");
  pasMoi.type = "button";
  pasMoi.addEventListener("click", () => dire(`Cet avis est demandé à ${d.nom}`, null, "Rien n'est enregistré, vous pouvez fermer cette page."));
  qui.append(el("br"), pasMoi);
  const pied = el("div", "rp-p");
  pied.append(qui, envoyer);
  fen.append(pied, message, ...versEcran(d));
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    const motif = zone.value.trim();
    if (refuser && !motif) { message.textContent = "Dites en une phrase pourquoi vous refusez."; return zone.focus(); }
    envoyer.disabled = true;
    message.textContent = "Enregistrement…";
    const { statut, donnees } = await parLien("POST", { avis, motif }, jeton);
    envoyer.disabled = false;
    if (statut === 401) return lienPerdu();
    if (statut !== 200 || !donnees) { message.textContent = (donnees && donnees.erreur) || PANNE_SERVICE; return; }
    dire("Merci, votre avis est enregistré", donnees, `Vous avez ${FAIT[avis]} cette règle (${heure(donnees.deja.le)}).`,
      "Vous recevez un email qui le confirme. Pour changer d'avis avant demain matin, ouvrez l'écran des règles.");
  });
  montrer(fen);
}

async function ouvrir() {
  const ancre = new URLSearchParams(location.hash.slice(1)), jeton = ancre.get("j") || "", avis = ancre.get("a");
  if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(jeton) || !["valide", "refuse"].includes(avis)) return lienPerdu();
  const { statut, donnees } = await parLien("GET", undefined, jeton);
  if (statut === 401 || statut === 403) return lienPerdu();
  if (statut !== 200 || !donnees) return dire("Cette page n'a pas pu s'ouvrir", null, PANNE_SERVICE);
  vueAvis(donnees, avis, jeton);
}
window.addEventListener("hashchange", ouvrir);
ouvrir();

"use strict";

const parLien = (methode, chemin, corps, delai, jeton) => appeler(methode, "/api/lien" + chemin, corps, "json", delai, { Authorization: "Lien " + jeton });

function montrer(court, ...contenu) {
  const boite = el("section", "rp" + (court ? " court" : ""));
  boite.append(...contenu);
  $("contenu").replaceChildren(boite);
}

function dire(titre, ...textes) {
  document.title = titre;
  montrer(true, el("h1", null, titre), ...textes.map((t) => el("p", "qn-p", t)));
}

const lienPerdu = () => dire("Ce lien ne fonctionne plus", `Ouvrez le dernier email reçu pour cette question, ou écrivez à ${CONTACT}.`);

function confirmee(q) {
  const x = q.reponses[q.reponses.length - 1], titre = el("h1", null, "Merci, votre réponse est enregistrée");
  titre.tabIndex = -1;
  montrer(true, titre, el("p", "dm-ok", x.libelle || "Votre message est transmis."),
    el("p", "qn-p", `${q.suite} Vous recevrez le résultat par email.`),
    el("p", "rp-q", `Vous pouvez fermer cette page. Pour changer d'avis, faites une nouvelle demande au portail, ou écrivez à ${CONTACT}.`));
  titre.focus();
}

function insecables(racine) {
  const noeuds = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  while (noeuds.nextNode()) {
    const n = noeuds.currentNode;
    n.data = n.data.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/« /g, "«\u00a0").replace(/ (?=[»:;?!%€])/g, "\u00a0");
  }
}

function vueReponse(d, code, jeton) {
  const q = d.question, fen = el("form");
  fen.noValidate = true;
  document.title = q.objet;
  $("numero").textContent = `Demande ${d.numero}` + (d.ouverte ? ", ouverte par 88Systems" : "");
  const f = formulaireQuestion(fen, q, {
    code, perdu: "Ce lien ne fonctionne plus : ouvrez le dernier email reçu.",
    verrou: `Cette réponse est enregistrée et ne change plus. Pour changer d'avis, faites une nouvelle demande au portail, ou écrivez à ${CONTACT}.`, poster: (corps, delai) => parLien("POST", "/reponse", corps, delai, jeton), fini: confirmee,
  });
  const cas = el("div", "rp-b"), reponse = el("div", "rp-b"), deux = el("div", "rp-2");
  reponse.append(el("h2", "rp-t", q.repondre ? "Votre réponse" : "La question"));
  cas.append(el("h2", "rp-t", "La situation"), f.pourquoi, f.faits, ...f.gestes, ...f.risque);
  deux.append(cas, reponse);
  fen.append(el("h1", null, q.objet), deux);
  if (!q.repondre) {
    reponse.append(el("p", "qn-q", q.question), f.deja);
    if (!fermee(q) && !q.verrouillee) reponse.append(el("p", "discret", "Cette question est posée à une autre personne : vous pouvez la lire, sans y répondre."));
    insecables(fen);
    return montrer(false, fen);
  }
  const qui = el("p", "rp-q", `Vous répondez en tant que ${d.nom}.`), pasMoi = bouton("lien", "Ce n'est pas moi"), pied = el("div", "rp-p");
  pasMoi.type = "button";
  pasMoi.addEventListener("click", () => dire(`Cette question est adressée à ${d.nom}`, "Rien n'est enregistré, vous pouvez fermer cette page.",
    "Si c'était une erreur, rechargez la page."));
  qui.append(el("br"), pasMoi);
  pied.append(qui, f.envoyer);
  reponse.append(f.deja, f.choix, f.labZone, f.zone, f.pieces, pied, f.message);
  insecables(fen);
  montrer(false, fen);
  if (code !== null) f.viser();
}

async function ouvrir() {
  const ancre = new URLSearchParams(location.hash.slice(1)), jeton = ancre.get("j") || "";
  if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(jeton)) return lienPerdu();
  const { statut, donnees } = await parLien("GET", "/question", undefined, undefined, jeton);
  if (statut === 401 || statut === 403) return lienPerdu();
  if (statut !== 200 || !donnees || !donnees.question) return dire("Cette page n'a pas pu s'ouvrir", PANNE_SERVICE);
  vueReponse(donnees, ancre.get("c"), jeton);
}
window.addEventListener("hashchange", ouvrir);
ouvrir();

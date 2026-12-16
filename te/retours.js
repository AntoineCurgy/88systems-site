"use strict";

const jourCourtRetour = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}` : (iso || ""); };

const ETATS_RETOUR = { recu: ["Reçu", "t-ferme"], en_cours: ["En cours", "t-ambre"], corrige: ["Traité", "t-vert"],
                       referme: ["Sans suite", "t-ferme"] };
const TYPES_RETOUR = [["anomalie", "Anomalie"], ["amelioration", "Amélioration"], ["demande", "Nouveau besoin"], ["autre", "Autre"]];
const SANS_RAPPORT = ["demande", "autre"];
const MOT_TYPE = { anomalie: "Anomalie", amelioration: "Amélioration", besoin: "Nouveau besoin", question: "Question",
                   a_qualifier: "À qualifier" };
const EXEMPLES = { anomalie: "Dans le rapport de ce matin, la ligne… affiche… alors que…",
                   amelioration: "J'aimerais ajouter dans le rapport une colonne…",
                   demande: "J'aimerais recevoir chaque semaine un contrôle sur…",
                   autre: "Votre demande, en quelques lignes…" };
const GROUPES = [["", "Tous", () => true], ["ouverts", "Ouverts", (r) => r.etat === "recu" || r.etat === "en_cours"],
                 ["corriges", "Traités", (r) => r.etat === "corrige"], ["refermes", "Sans suite", (r) => r.etat === "referme"]];
const PIECES_MAX = 5;
const PIECE_MO = 5;
const PIECES_MO = 10;
const PIECES_ACCEPTEES = ".png,.jpg,.jpeg,.gif,.webp,.pdf,.xlsx,.xls,.docx,.doc,.pptx,.csv,.txt,.eml,.msg";
const DELAI_PIECES = 120000;
const SOURCE_RETOURS = { chemin: "/api/retours", verifier: (d) => Array.isArray(d.retours) };
const filtres = { g: "", q: "" };

function tagRetour(etat) {
  const [mot, classe] = ETATS_RETOUR[etat] || ETATS_RETOUR.recu;
  return el("span", "tag " + classe, mot);
}

function vueRetours([rets, autos]) {
  majBandeau(rets.genere_le);
  const liste = rets.retours;
  const avis = el("p", "avis");
  avis.setAttribute("aria-live", "polite");

  const barre = el("div", "gb-barre");
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "État");
  for (const [v, texte, garde] of GROUPES) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, liste.filter(garde).length));
    b.dataset.v = v;
    b.addEventListener("click", () => { filtres.g = v; filtrer(); });
    barre.append(b);
  }
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher un ticket"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = filtres.q;
  champ.addEventListener("input", () => { filtres.q = champ.value.trim().toLowerCase(); filtrer(); });
  lab.append(champ);
  const nouveau = bouton("btn rt-n", "＋ Nouveau ticket");
  nouveau.addEventListener("click", () => ouvrirNouveau(autos.automatisations, nouveau));
  const outils = el("div", "outils ligne rt-outils");
  outils.append(barre, el("span", "rt-sp"), lab, nouveau);

  if (!liste.length) {
    return [el("h1", null, "Tickets"), outils, vueVide("Aucun ticket pour l'instant",
      "Signalez une anomalie, proposez une amélioration ou faites une demande : elle arrive à l'équipe qui suit l'automatisation, et son état s'affiche ici.")];
  }

  const carte = el("div", "carte gd-c");
  const table = el("table", "gd rt");
  const cg = el("colgroup");
  for (const w of ["5.5rem", "7.5rem", "7rem", "8rem", "13rem", "", "9rem"]) {
    const c = el("col");
    if (w) c.style.width = w;
    cg.append(c);
  }
  const thead = el("thead");
  const tr = el("tr");
  for (const texte of ["Ticket", "Date", "État", "Type", "Automatisation", "Objet", "De"]) {
    const th = el("th", null, texte);
    th.scope = "col";
    tr.append(th);
  }
  thead.append(tr);
  const tb = el("tbody");
  const lignes = liste.map((r) => {
    const l = el("tr", "rt-l");
    l.tabIndex = 0;
    l.setAttribute("aria-label", `${r.objet}, ${(ETATS_RETOUR[r.etat] || ETATS_RETOUR.recu)[0]} : voir le détail`);
    const e = el("td");
    e.append(tagRetour(r.etat));
    const num = el("td", "mono");
    if (numeroTicket(r.id)) {
      const lien = bouton("lien rt-num", numeroTicket(r.id));
      lien.type = "button";
      lien.tabIndex = -1;
      lien.setAttribute("aria-label", `Ouvrir le ticket ${numeroTicket(r.id)}`);
      num.append(lien);
    }
    l.append(num, el("td", "mono gd-date", jourCourtRetour(r.date)), e, el("td", null, MOT_TYPE[r.type] || "À qualifier"),
             el("td", null, r.nom), el("td", "rt-o", r.objet), el("td", "discret", r.de || ""));
    l.addEventListener("click", (ev) => { ev.stopPropagation(); ouvrirDetail(r, l); });
    l.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrirDetail(r, l); } });
    tb.append(l);
    return [l, r];
  });
  table.append(cg, thead, tb);
  colonnesAuContenu(table, 6, true);
  repartirColonnes(table, "c");
  carte.append(table);
  const vide = el("p", "vide", "Aucun ticket ne correspond.");
  vide.hidden = true;

  function filtrer() {
    for (const b of barre.children) b.setAttribute("aria-pressed", String(b.dataset.v === filtres.g));
    const garde = (GROUPES.find((g) => g[0] === filtres.g) || GROUPES[0])[2];
    let total = 0;
    for (const [l, r] of lignes) {
      const texte = `${numeroTicket(r.id)} ${r.objet} ${r.demande} ${r.nom} ${r.de}`.toLowerCase();
      const ok = garde(r) && (!filtres.q || texte.includes(filtres.q));
      l.hidden = !ok;
      total += ok ? 1 : 0;
    }
    vide.hidden = total > 0;
    carte.hidden = total === 0;
  }
  filtrer();
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Tickets"), outils, avis);
  return [figerTete(tete), carte, vide];
}

function numeroTicket(ident) {
  const m = /^[A-Z]{3}_0*(\d+)$/.exec(String(ident || ""));
  return m ? m[1] : "";
}

const MOT_ETAPE = { recue: "Reçue", qualifiee: "Qualifiée", cadree: "Cadrée", chiffree: "Chiffrée", acceptee: "Acceptée",
                    en_construction: "En construction", livree: "Livrée, à vérifier", resolue: "Résolue",
                    en_attente_retour: "En attente de votre retour", bloquee: "Bloquée", refusee: "Refusée" };
const MOT_CANAL = { portail: "par le portail", email: "par email", reunion: "en réunion", antoine: "à Antoine" };
const quandCourt = (s) => {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  return m ? `${m[3]}/${m[2]}${m[4] ? ` ${m[4]}:${m[5]}` : ""}` : String(s || "");
};

const aParis = (iso) => {
  const p = /[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/.test(String(iso || "")) && parties(iso);
  return p ? `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}` : iso;
};

function filDe(r) {
  const fil = [];
  for (const h of r.historique || []) {
    fil.push([h.date, h.quoi === "publie" ? `Traité, dans la version ${h.version} de l'automatisation`
      : "Reçu par l'équipe qui suit l'automatisation"]);
  }
  for (const e of r.etapes || []) fil.push([e.le, `Étape : ${MOT_ETAPE[e.etape] || e.etape}`]);
  for (const m of r.emails || []) fil.push([aParis(m.le), `Email envoyé : ${m.objet}`]);
  for (const x of r.reponses || []) fil.push([x.le, `Réponse ${MOT_CANAL[x.canal] || ""} : ${x.texte}`.replace("  ", " ")]);
  const cle = (q) => String(q || "").replace("T", " ");
  return fil.sort((a, b) => cle(a[0]).localeCompare(cle(b[0])));
}

function ouvrirDetail(r, depuis) {
  const titre = el("h2", null, r.objet);
  titre.id = "panneau-titre";
  const tete = el("p", "rt-tete");
  tete.append(tagRetour(r.etat), " ", el("span", "tag", MOT_TYPE[r.type] || "À qualifier"));
  const dl = el("dl", "rt-dl");
  for (const [mot, valeur] of [["Ticket", numeroTicket(r.id) || "—"], ["Automatisation", r.nom], ["Date", r.date], ["De", r.de || "—"]]) {
    dl.append(el("dt", null, mot), el("dd", null, valeur));
  }
  const demande = el("section", "fi-s");
  demande.append(el("h3", null, "La demande"), el("p", null, r.demande || r.objet));
  const histo = el("section", "fi-s");
  const ol = el("ol", "rt-h");
  for (const [quand, quoi] of filDe(r)) {
    const li = el("li");
    li.append(el("span", "mono", quandCourt(quand)), " ", quoi);
    ol.append(li);
  }
  if (r.etat === "referme") ol.append(el("li", "discret", "L'équipe n'y donne pas suite."));
  histo.append(el("h3", null, "Historique"), ol);
  const blocs = [titre, tete, dl, demande, histo];
  if (r.repondre) {
    const rep = bouton("btn", "Répondre");
    rep.type = "button";
    rep.addEventListener("click", () => ouvrirNouveau([], rep, null, r));
    const pied = el("p", "rt-rep");
    pied.append(rep);
    blocs.push(pied);
  }
  ouvrirPanneau("retour", blocs, depuis);
}

function ouvrirNouveau(autos, depuis, choisi, ticket) {
  fermerDemande();
  const voile = el("div", "doc-voile");
  voile.setAttribute("role", "dialog");
  voile.setAttribute("aria-modal", "true");
  voile.setAttribute("aria-labelledby", "dm-titre");
  const fen = el("form", "doc-fen dm");
  fen.noValidate = true;
  const x = boutonCroix("doc-x", 18);
  x.setAttribute("aria-label", "Fermer");
  x.addEventListener("click", fermerDemande);
  const titre = el("h2", null, ticket ? `Répondre au ticket ${numeroTicket(ticket.id)}` : "Nouveau ticket");
  titre.id = "dm-titre";
  const labSur = el("label", "rt-sur");
  labSur.append(el("span", null, "Sélectionner le rapport"));
  const sur = el("select");
  const permises = autos.filter((a) => a.acces !== false);
  const lignes = [];
  for (const a of permises) {
    for (const r of (a.rapports || []).filter((x) => x.acces !== false && x.sujet)) {
      lignes.push({ id: a.id, rapport: String(r.sujet), texte: String(r.sujet) });
    }
  }
  for (const l of lignes.sort((p, q) => p.texte.localeCompare(q.texte, "fr"))) {
    const o = el("option", null, l.texte);
    o.value = l.id;
    o.dataset.rapport = l.rapport;
    sur.append(o);
  }
  const connue = Boolean(choisi) && lignes.some((l) => String(l.id) === choisi);
  if (connue) sur.value = choisi;
  labSur.append(sur);
  const choix = el("div", "dm-n");
  choix.setAttribute("role", "radiogroup");
  choix.setAttribute("aria-label", "Type");
  for (const [cle, mot] of TYPES_RETOUR) {
    const l = el("label");
    const r = el("input");
    r.type = "radio";
    r.name = "nature";
    r.value = cle;
    r.checked = cle === ((choisi && !connue) || !lignes.length ? "demande" : "anomalie");
    l.append(r, mot);
    choix.append(l);
  }
  const zone = el("textarea", "dm-t");
  zone.rows = 10;
  zone.setAttribute("aria-label", "Votre demande");
  const cleB = ticket ? "reponse|" + ticket.id : "ticket";
  const garde = BROUILLONS.get(cleB);
  const jointes = garde ? garde.jointes : [];
  const fichier = el("input");
  fichier.type = "file";
  fichier.multiple = true;
  fichier.accept = PIECES_ACCEPTEES;
  fichier.hidden = true;
  const ajouter = bouton("btn btn-s dm-pj-b", "Joindre un fichier");
  ajouter.type = "button";
  const listePieces = el("ul", "dm-pj-l");
  const aidePieces = el("p", "dm-pj-a", `Une capture d'écran se colle aussi ici (Ctrl+V). ${PIECES_MAX} pièces au plus, ${PIECE_MO} Mo chacune.`);
  const montrerPieces = () => {
    listePieces.replaceChildren(...jointes.map((f, i) => {
      const li = el("li", null, `${f.name} · ${Math.max(1, Math.round(f.size / 1024))} Ko `);
      const retirer = bouton("lien-r", "Retirer");
      retirer.type = "button";
      retirer.setAttribute("aria-label", `Retirer ${f.name}`);
      retirer.addEventListener("click", () => { jointes.splice(i, 1); montrerPieces(); });
      li.append(retirer);
      return li;
    }));
  };
  const joindre = (fichiers) => {
    for (const f of fichiers) {
      const total = jointes.reduce((t, x) => t + x.size, 0) + f.size;
      if (jointes.length >= PIECES_MAX || f.size > PIECE_MO * 1048576 || total > PIECES_MO * 1048576) {
        message.className = "message erreur";
        message.textContent = `Pièce refusée : ${PIECES_MAX} au plus, ${PIECE_MO} Mo chacune, ${PIECES_MO} Mo en tout.`;
        break;
      }
      jointes.push(f);
    }
    montrerPieces();
  };
  ajouter.addEventListener("click", () => {
    if (jointes.length >= PIECES_MAX) {
      message.className = "message erreur";
      message.textContent = `${PIECES_MAX} pièces au plus : retirez-en une pour en joindre une autre.`;
      return;
    }
    fichier.click();
  });
  fichier.addEventListener("change", () => { joindre([...fichier.files]); fichier.value = ""; });
  fen.addEventListener("paste", (e) => {
    const images = [...(e.clipboardData ? e.clipboardData.files : [])].filter((f) => f.type.startsWith("image/"));
    if (!images.length) return;
    e.preventDefault();
    const n = jointes.length;
    joindre(images.map((f, i) => new File([f], `capture-${n + i + 1}.${(f.type.split("/")[1] || "png").replace("jpeg", "jpg")}`, { type: f.type })));
  });
  const enBase64 = (f) => new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] || "");
    r.onerror = () => ko(r.error);
    r.readAsDataURL(f);
  });
  const blocPieces = el("div", "dm-pj");
  blocPieces.append(ajouter, fichier, listePieces, aidePieces);
  const pied = el("div", "dm-pied");
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Envoyer");
  envoyer.type = "submit";
  pied.append(message, envoyer);
  borner(zone, message);
  zone.id = "dm-zone";
  const labZone = el("label", "dm-lab", ticket ? "Votre réponse" : "Décrivez ici");
  labZone.htmlFor = "dm-zone";
  const natureChoisie = () => (fen.querySelector("input[name=nature]:checked") || {}).value || "demande";
  const accorder = () => {
    const n = natureChoisie();
    labSur.hidden = SANS_RAPPORT.includes(n);
    zone.placeholder = EXEMPLES[n];
  };
  if (ticket) {
    fen.append(x, titre, el("p", "dm-sujet", ticket.objet), labZone, zone, blocPieces, pied);
    zone.placeholder = "Votre réponse à l'équipe…";
  } else {
    fen.append(x, titre, el("p", "dm-lab", "Type"), choix, labSur, labZone, zone, blocPieces, pied);
    choix.addEventListener("change", accorder);
    if (garde && garde.nature) {
      for (const i of choix.querySelectorAll("input")) i.checked = i.value === garde.nature;
      if (!connue && garde.rapport !== undefined) {
        const o = [...sur.options].find((y) => y.value === garde.sur && y.dataset.rapport === garde.rapport);
        if (o) o.selected = true;
      }
    }
    accorder();
  }
  if (garde) zone.value = garde.texte;
  montrerPieces();
  const garder = () => {
    const o = sur.selectedOptions[0];
    BROUILLONS.set(cleB, { texte: zone.value, jointes, nature: ticket ? "" : natureChoisie(), sur: sur.value, rapport: o ? o.dataset.rapport : undefined });
  };
  fen.addEventListener("input", garder);
  fen.addEventListener("change", garder);
  fen.addEventListener("paste", garder);
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texte = zone.value.trim();
    if (!texte) {
      message.className = "message erreur";
      message.textContent = "Écrivez votre demande avant d'envoyer.";
      zone.focus();
      return;
    }
    envoyer.disabled = true;
    message.className = "message";
    message.textContent = "Envoi…";
    const nature = natureChoisie();
    let pieces;
    try {
      pieces = await Promise.all(jointes.map(async (f) => ({ nom: f.name, contenu: await enBase64(f) })));
    } catch (_) {
      envoyer.disabled = false;
      message.className = "message erreur";
      message.textContent = "Une pièce jointe n'a pas pu être lue. Retirez-la et réessayez.";
      return;
    }
    const r = await appeler("POST", "/api/demandes", ticket
      ? { id: ticket.automatisation, rapport: "", nature: "reponse", ticket: ticket.id, texte, pieces }
      : { id: SANS_RAPPORT.includes(nature) ? "GENERAL" : sur.value,
          rapport: SANS_RAPPORT.includes(nature) ? "" : ((sur.selectedOptions[0] || {}).dataset || {}).rapport || "", nature, texte, pieces },
                            "json", pieces.length ? DELAI_PIECES : undefined);
    if (r.statut === 200) {
      BROUILLONS.delete(cleB);
      fen.replaceChildren(x, titre, el("p", "dm-ok", ticket
        ? "Votre réponse est transmise à l'équipe. Elle apparaîtra dans l'historique du ticket à la prochaine mise à jour."
        : "Votre ticket est transmis. Il apparaîtra dans ce tableau, avec son état, à la prochaine mise à jour."));
      x.focus();
      return;
    }
    envoyer.disabled = false;
    message.className = "message erreur";
    message.textContent = r.statut === 401 ? "Votre session a expiré : reconnectez-vous."
      : (r.donnees && r.donnees.erreur) ? `Envoi impossible : ${r.donnees.erreur}.`
      : "Envoi impossible pour l'instant. Réessayez dans quelques minutes.";
  });
  voile.append(fen);
  voile.addEventListener("click", (e) => {
    e.stopPropagation();
  });
  document.body.append(voile);
  fenetreDemande = { voile, depuis };
  (ticket ? zone : sur).focus();
}

function ouvrirDepuisLien(autos) {
  const q = new URLSearchParams(location.search);
  const cible = q.get("nouveau");
  if (cible === null) return;
  q.delete("nouveau");
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
  ouvrirNouveau(autos, document.querySelector(".rt-n"), cible);
}

function ticketDuLien() {
  const q = new URLSearchParams(location.search);
  const n = q.get("ticket");
  if (n === null) return "";
  q.delete("ticket");
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
  return /^\d{1,6}$/.test(n) ? n : "";
}

demarrer(async () => {
  if (!moi.onglet_retours) {
    poser([el("h1", null, "Tickets"), vueVide("Les tickets arrivent bientôt",
      "Vous pourrez signaler ici une anomalie, proposer une amélioration ou faire une demande, et suivre son état.")], true);
    return;
  }
  const voulu = ticketDuLien();
  let ouvert = "";
  await suivre([SOURCE_RETOURS, SOURCES.autos], (d, premier) => {
    const ticket = voulu && d[0].retours.find((r) => numeroTicket(r.id) === voulu);
    if (voulu && !ticket && premier) filtres.q = voulu;
    if (ticket && filtres.q === voulu) filtres.q = "";
    const ouvrir = ticket && (ouvert !== ticket.id || panneauMode === "retour") && !fenetreDemande;
    poser(vueRetours(d), premier);
    if (premier) ouvrirDepuisLien(d[1].automatisations);
    if (ouvrir) { ouvrirDetail(ticket, null); ouvert = ticket.id; }
  });
});

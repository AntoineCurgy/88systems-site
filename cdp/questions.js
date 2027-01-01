"use strict";

const PIECES_MAX = 5;
const PIECE_MO = 5;
const PIECES_MO = 10;
const PIECES_ACCEPTEES = ".png,.jpg,.jpeg,.gif,.webp,.pdf,.xlsx,.xls,.docx,.doc,.pptx,.csv,.txt,.eml,.msg";
const DELAI_PIECES = 120000;
const VERROU = "Cette réponse est enregistrée et ne change plus. Pour changer d'avis, faites une nouvelle demande.";

const quandCourt = (s) => {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  return m ? `${m[3]}/${m[2]}${m[4] ? ` ${m[4]}:${m[5]}` : ""}` : String(s || "");
};

const aParis = (iso) => {
  const p = /[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/.test(String(iso || "")) && parties(iso);
  return p ? `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}` : iso;
};

function blocDesPieces(fen, jointes, message) {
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
  montrerPieces();
  return { bloc: blocPieces, lire: () => Promise.all(jointes.map(async (f) => ({ nom: f.name, contenu: await enBase64(f) }))) };
}

const AUTRE = "";
const texteReponse = (x) => [x.libelle || (x.commentaire ? "" : "autre réponse"), x.commentaire, x.pieces && x.pieces.length
  ? `${x.pieces.length} pièce${x.pieces.length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");
const fermee = (q) => q.etat === "close" || q.etat === "sans_objet";
const motFermee = (q) => (q.raison ? `Question fermée : ${q.raison}` : "Question fermée.");

function valeurFait(valeur) {
  if (!valeur.trim().startsWith("•")) return el("dd", null, valeur);
  const dd = el("dd"), ul = el("ul", "qn-l");
  ul.append(...valeur.split("•").map((x) => x.trim()).filter(Boolean).map((x) => el("li", null, x)));
  dd.append(ul);
  return dd;
}

function faitsQuestion(q) {
  const dl = el("dl", "rt-dl");
  for (const [mot, valeur] of q.faits) dl.append(el("dt", null, mot), valeurFait(valeur));
  return dl;
}

function gestesDe(q) {
  if (!q.gestes || !q.gestes.length) return [];
  const ol = el("ol", "qn-g");
  for (const g of q.gestes) ol.append(el("li", null, g));
  return [el("p", "qn-q qn-gt", q.gestes_titre), ol];
}

function dejaRepondu(q) {
  const x = q.reponses[q.reponses.length - 1];
  if (x && x.tue) return el("p", "qn-deja", "Une réponse est déjà arrivée.");
  return x ? el("p", "qn-deja", `${x.nom} a répondu le ${quandCourt(aParis(x.le))} : ${texteReponse(x)}`) : null;
}

function formulaireQuestion(fen, q, o) {
  const garde = o.garde, jointes = garde ? garde.jointes : [];
  let vu = q.reponses.length ? q.reponses[q.reponses.length - 1].rang : 0;
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Confirmer ma réponse");
  envoyer.type = "submit";
  const erreur = (texte) => { message.className = "message erreur"; message.textContent = texte; };

  const zone = el("textarea", "dm-t");
  zone.id = "dm-zone";
  zone.rows = 4;
  borner(zone, message);
  const labZone = el("label", "dm-lab");
  labZone.htmlFor = "dm-zone";
  const pj = blocDesPieces(fen, jointes, message);

  const choix = el("fieldset", "qn-c");
  choix.append(el("legend", "qn-q", q.question));
  const coche = () => (choix.querySelector("input:checked") || {}).value;
  const options = q.choix.length ? [...q.choix, { code: AUTRE, libelle: "Autre réponse" }] : [];
  for (const c of options) {
    const lab = el("label");
    const i = el("input");
    i.type = "radio";
    i.name = "choix";
    i.value = c.code;
    lab.append(i, el("span", null, c.libelle));
    choix.append(lab);
  }
  const voulu = garde && garde.choix !== undefined ? garde.choix : o.code;
  for (const i of choix.querySelectorAll("input")) i.checked = i.value === voulu;
  if (garde) zone.value = garde.texte;
  const libre = () => !q.choix.length || coche() === AUTRE;
  const accorder = () => { labZone.textContent = libre() ? "Votre réponse" : "Un commentaire, si besoin"; };
  accorder();
  if (o.garder) for (const ev of ["input", "change", "paste"]) fen.addEventListener(ev, () => o.garder({ texte: zone.value, jointes, choix: coche() }));
  choix.addEventListener("change", accorder);

  const deja = el("div", "qn-d");
  deja.setAttribute("aria-live", "polite");
  const montrerDeja = () => {
    const dit = dejaRepondu(q);
    deja.replaceChildren(...(fermee(q) ? [el("p", "discret", motFermee(q))] : []), ...(dit ? [dit, el("p", "discret", o.verrou || VERROU)] : []));
  };
  montrerDeja();

  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (envoyer.getAttribute("aria-disabled")) return;
    const c = coche(), texte = zone.value.trim();
    if (c === undefined && q.choix.length) {
      erreur("Choisissez une réponse, ou « Autre réponse ».");
      choix.querySelector("input").focus();
      return;
    }
    if (libre() && !texte && !jointes.length) {
      erreur("Écrivez votre réponse, ou joignez un fichier.");
      zone.focus();
      return;
    }
    envoyer.setAttribute("aria-disabled", "true");
    message.className = "message";
    message.textContent = "Envoi…";
    let pieces;
    try {
      pieces = await pj.lire();
    } catch (_) {
      envoyer.removeAttribute("aria-disabled");
      erreur("Une pièce jointe n'a pas pu être lue. Retirez-la et réessayez.");
      return;
    }
    const rep = await o.poster({ choix: c || "", commentaire: texte, vu, pieces }, pieces.length ? DELAI_PIECES : undefined);
    const recu = rep.donnees || {};
    if (rep.statut === 200 && recu.question) return o.fini(recu.question);
    envoyer.removeAttribute("aria-disabled");
    if (rep.statut === 409) {
      const d = recu.derniere || {};
      q = { ...q, reponses: d.rang ? [d] : [] };
      montrerDeja();
      if (d.rang) envoyer.setAttribute("aria-disabled", "true");
      erreur(d.rang ? "Une réponse est arrivée entre-temps : c'est elle qui compte." : "La question a changé entre-temps. Confirmez de nouveau.");
      deja.scrollIntoView({ block: "nearest" });
      return;
    }
    erreur(rep.statut === 401 ? o.perdu : recu.erreur ? `Envoi impossible : ${recu.erreur}.`
      : "Envoi impossible pour l'instant. Réessayez dans quelques minutes.");
  });
  return { faits: faitsQuestion(q), gestes: gestesDe(q), deja, pourquoi: el("p", "qn-p", q.pourquoi), risque: q.risque ? [el("p", "qn-r", q.risque)] : [],
           choix, labZone, zone, pieces: pj.bloc, message, envoyer,
           viser: () => (voulu === AUTRE ? zone : choix.querySelector("input:checked") || choix.querySelector("input") || zone).focus() };
}

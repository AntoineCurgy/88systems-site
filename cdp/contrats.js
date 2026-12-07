// L'onglet « Contrats » (DEC_02115 de PCP009, DEC_02119, DEC_02123, DEC_02126 de PCP049) : les pieces commerciales entre
// 88Systems et le client, lues par /api/contrats dans le registre des pieces (BRQ_00435) : devis, contrats, ordres de
// mission, avenants, proces-verbaux, factures et avoirs, en attente de signature, signes, emis. La forme est la maquette v4
// (+TEMP-CLAUDE/2026-12-07-onglet-commercial/v4/) : la liste et ses filtres dans la tete figee, la ligne des en-tetes figee,
// un panneau fige a droite, une ligne par champ (1A), le statut en pastille (2A) ; aucune phrase sous le titre, aucun
// bouton de lien a copier (DEC_02123). Les cas : +MEMOIRE-DE-TRAVAIL/CONCEPTION-CAS-ECRAN-CONTRATS.md.
"use strict";

const SOURCE_CONTRATS = { chemin: "/api/contrats", verifier: (d) => Array.isArray(d.pieces) };
const NATURES = { devis: "Devis", contrat: "Contrat", ordre: "Ordre de mission", avenant: "Avenant",
                  pv: "Procès-verbal de réception", facture: "Facture" };
const FILTRES_CONTRATS = [["devis", "Devis"], ["contrat", "Contrats"], ["ordre", "Ordres de mission"], ["avenant", "Avenants"],
                          ["pv", "Procès-verbaux"], ["facture", "Factures"]];
const VIDES = { devis: "Aucun devis", contrat: "Aucun contrat", ordre: "Aucun ordre de mission", avenant: "Aucun avenant",
                pv: "Aucun procès-verbal de réception", facture: "Aucune facture" };
const STATUTS_CONTRAT = { attente: ["En attente de signature", "t-bleu"], signe: ["Signé", "t-vert"], refuse: ["Refusé", "t-rouge"],
  expire: ["Expiré", "t-ferme"], recu: ["Reçu", "t-vert"], reserves: ["Reçu, réserves mineures", "t-ambre"],
  bloquante: ["Réserve bloquante", "t-rouge"], tacite: ["Réputé reçu", "t-vert"], a_payer: ["À payer", "t-bleu"],
  echue: ["Échue", "t-ambre"], payee: ["Payée", "t-vert"], partielle: ["Payée en partie", "t-ambre"],
  annulee: ["Annulée par avoir", "t-ferme"], avoir: ["Émis", "t-ferme"] };
// une piece close sans suite (refusee, expiree) reste visible comme les autres, a sa date (choix 1A d'Antoine a PCP049-1207-s)
const filtresContrats = { t: "", q: "" };
let choisieContrat = null;

const nature = (p) => p.lib || NATURES[p.type] || p.type;
const eurosContrat = (n) => (typeof n === "number" ? n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €" : "");
const jourContrat = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };

function statutContrat(p) {
  const [mot, classe] = STATUTS_CONTRAT[p.statut] || ["Cas non prévu", "t-rouge"];
  return el("span", "tag " + classe, mot);
}

function champsContrat(p) {
  const L = [["Nature", nature(p)], ["Objet", p.objet], ["Date", jourContrat(p.date)]];
  const mt = eurosContrat(p.montant_ttc);
  if (p.type === "devis") L.push(["Valable jusqu'au", jourContrat(p.valable)], ["Montant TTC", mt], ["Signé le", jourContrat(p.signe_le)],
                                 ["Refusé le", jourContrat(p.refuse_le)], ["Motif", p.motif || ""], ["Signataires", p.signataires || ""]);
  else if (p.type === "pv") L.push(["Signé le", jourContrat(p.signe_le)], ["Réputé reçu le", jourContrat(p.repute_le)],
                                   ["Réserve", p.reserve || ""], ["Motif", p.motif || ""], ["Signataires", p.signataires || ""]);
  else if (p.type === "facture") L.push(["Échéance", jourContrat(p.echeance)], ["Montant TTC", mt], ["Déjà payé", eurosContrat(p.paye)],
                                        ["Payée le", jourContrat(p.payee_le)]);
  else L.push(["Montant TTC", mt], ["Signé le", jourContrat(p.signe_le)], ["Signataires", p.signataires || ""]);
  L.push(["Pièces liées", (p.cite || []).join(", ") || "Aucune"]);
  const t = el("table", "ch");
  const b = el("tbody");
  for (const [mot, v] of L) {
    if (!v) continue;
    const r = el("tr");
    const h = el("th", null, mot);
    h.scope = "row";
    r.append(h, el("td", null, v));
    b.append(r);
  }
  t.append(b);
  return t;
}

function panneauContrat(pan, p) {
  const tete = el("div", "co-pt");
  tete.append(el("h2", null, p.numero), statutContrat(p));
  const noeuds = [tete, champsContrat(p)];
  if (p.pdf) {
    const act = el("div", "co-act");
    const a = el("a", "btn plein");
    // l'adresse du PDF est celle de l'API ; relative, elle partait vers la page publiee et tombait en 404 (Antoine, le 2026-12-07 a 19h21)
    a.href = API + p.pdf;
    a.target = "_blank";
    a.rel = "noopener";
    a.append(ico("telecharger", 15), "Télécharger le PDF");
    act.append(a);
    noeuds.push(act);
  }
  pan.replaceChildren(...noeuds);
}

function vueContrats(d) {
  const titre = el("h1", null, "Contrats");
  const pieces = d.pieces.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (!pieces.length) {
    return [titre, vueVide("Aucune pièce pour l'instant",
      "Une pièce paraît ici dès qu'elle est envoyée pour signature, signée, ou émise.")];
  }
  const barre = el("div", "gb-barre");
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "Nature");
  for (const [v, texte] of [["", "Toutes"], ...FILTRES_CONTRATS]) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, v ? pieces.filter((p) => p.type === v).length : pieces.length));
    b.dataset.v = v;
    b.addEventListener("click", () => { filtresContrats.t = v; rendre(); });
    barre.append(b);
  }
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher une pièce"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = filtresContrats.q;
  champ.addEventListener("input", () => { filtresContrats.q = champ.value.trim().toLowerCase(); rendre(); });
  lab.append(champ);
  const outils = el("div", "outils ligne rt-outils co-out");
  outils.append(barre, el("span", "rt-sp"), lab);
  const tete = el("div", "tete-fixe");
  tete.append(titre, outils);

  const deux = el("div", "co-deux");
  const carte = el("div", "carte gd-c co-tab");
  const pan = el("aside", "carte co-pan");
  pan.setAttribute("aria-live", "polite");
  deux.append(carte, pan);

  function rendre() {
    for (const b of barre.children) b.setAttribute("aria-pressed", String(b.dataset.v === filtresContrats.t));
    const vus = pieces.filter((p) => (!filtresContrats.t || p.type === filtresContrats.t)
      && (!filtresContrats.q || `${p.numero} ${p.objet} ${nature(p)}`.toLowerCase().includes(filtresContrats.q)));
    if (!vus.length) {
      const v = el("div", "co-vide");
      v.append(el("b", null, filtresContrats.q ? `Aucune pièce ne correspond à « ${champ.value.trim()} »` : VIDES[filtresContrats.t]),
        filtresContrats.q ? "" : "Une pièce paraît ici dès qu'elle est envoyée pour signature, signée, ou émise.");
      carte.replaceChildren(v);
      pan.hidden = true;
      return;
    }
    pan.hidden = false;
    const t = el("table", "gd");
    const th = el("thead");
    const tr = el("tr");
    for (const [mot, cl] of [["Pièce"], ["Objet"], ["Date"], ["Montant TTC", "mt"], ["Statut"]]) {
      const c = el("th", cl || null, mot);
      c.scope = "col";
      tr.append(c);
    }
    th.append(tr);
    const tb = el("tbody");
    if (!choisieContrat || !vus.some((p) => p.numero === choisieContrat)) choisieContrat = vus[0].numero;
    for (const p of vus) {
      const r = el("tr");
      r.tabIndex = 0;
      r.setAttribute("aria-selected", String(p.numero === choisieContrat));
      const a = el("td");
      a.append(el("span", "co-num", p.numero), el("span", "co-nat", nature(p)));
      const s = el("td");
      s.append(statutContrat(p));
      r.append(a, el("td", null, p.objet), el("td", null, jourContrat(p.date)), el("td", "mt", eurosContrat(p.montant_ttc)), s);
      const ouvrir = () => {
        choisieContrat = p.numero;
        for (const x of tb.children) x.setAttribute("aria-selected", String(x === r));
        panneauContrat(pan, p);
      };
      r.addEventListener("click", ouvrir);
      r.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(); } });
      tb.append(r);
    }
    t.append(th, tb);
    carte.replaceChildren(t);
    panneauContrat(pan, vus.find((p) => p.numero === choisieContrat));
  }
  rendre();
  return [figerTete(tete), deux];
}

demarrer(async () => {
  // DEC_02132 : hors des groupes que nomme la fiche du client, l'onglet n'existe pas : l'adresse ramene a l'accueil
  if (!moi.onglet_contrats) {
    location.replace("index.html");
    return;
  }
  await suivre([SOURCE_CONTRATS], (d, premier) => poser(vueContrats(d[0]), premier));
});

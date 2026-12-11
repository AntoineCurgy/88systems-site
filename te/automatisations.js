"use strict";

const filtres = { statut: "", q: "", origine: { g: null } };
let donneesAutos = null;
let lignesAutos = [];
let rafraichirFiltres = () => {};
const avisAutos = el("p", "avis");
avisAutos.setAttribute("aria-live", "polite");

function params() { return new URLSearchParams(location.search); }

function adresseAvec(changer) {
  const q = params();
  changer(q);
  const s = q.toString();
  return location.pathname + (s ? "?" + s : "");
}

function libelleGroupe(origine) {
  if (!origine) return "Origine non renseignée";
  return /^Tous/.test(origine) ? origine : "Depuis " + origine;
}

function vueAutomatisations([donnees, agD]) {
  donneesAutos = donnees;
  journalAutos = null;
  majBandeau(donnees.maj);
  const autos = donnees.automatisations;
  if (!autos.length) {
    return [el("h1", null, "Automatisations"), vueVide("Aucune automatisation déployée",
      "Une automatisation fait chaque jour, seule, un travail répétitif entre vos logiciels, et vous en rend compte ici.")];
  }
  const n = compter(autos);
  const f = filtres;

  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher une automatisation"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  const stAdresse = params().get("statut");
  if (stAdresse !== null) {
    if (["", "ok", "panne", "construction"].includes(stAdresse)) f.statut = stAdresse;
    history.replaceState(null, "", adresseAvec((q) => q.delete("statut")));
  }
  const sysAdresse = params().get("sys");
  if (sysAdresse) {
    f.q = sysAdresse.trim().toLowerCase();
    history.replaceState(null, "", adresseAvec((q) => q.delete("sys")));
  }
  champ.value = sysAdresse || f.q;
  champ.addEventListener("input", () => { f.q = champ.value.trim().toLowerCase(); rafraichirFiltres(); });
  lab.append(champ);

  const barre = el("div", "gb-barre");
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "État");
  for (const [v, texte, k] of [["", "Toutes", autos.length], ["ok", "Fonctionnelles", n.ok], ["panne", "Interrompues", n.panne], ["construction", "En construction", n.construction]]) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, k));
    b.dataset.v = v;
    b.addEventListener("click", () => { f.statut = v; rafraichirFiltres(); });
    barre.append(b);
  }
  barre.append(filtreAgentsIA(((agD && agD.agents) || []).filter((a) => a.etape > 0).length, false));
  const parOrigine = new Map();
  for (const a of autos) {
    const k = a.origine || "";
    if (!parOrigine.has(k)) parOrigine.set(k, []);
    parOrigine.get(k).push(a);
  }
  const lancees = (l) => l.filter((a) => statutDe(a) !== "construction").length;
  const origines = [...parOrigine.keys()].sort((a, b) => {
    const la = parOrigine.get(a), lb = parOrigine.get(b);
    return (lancees(lb) - lancees(la)) || (lb.length - la.length) || a.localeCompare(b, "fr");
  });
  const SANS = "\u0000sans";
  const origineDe = (a) => a.origine || SANS;
  const menu = menuGroupes(autos, origines.map((o) => [o || SANS, libelleGroupe(o)]), origineDe, f.origine,
                           { titre: "Systèmes de départ", tout: "Toutes les automatisations" }, () => rafraichirFiltres());
  lignesAutos = [];
  const sec = el("section", "carte grp-c sous-tete");
  for (const a of [...autos].sort((x, y) => ((statutDe(x) === "construction") - (statutDe(y) === "construction")) || parId(x, y))) {
    const b = ligneAuto(a);
    lignesAutos.push([b, a]);
    sec.append(b);
  }
  const enTete = el("div", "lb la-tete-l");
  enTete.setAttribute("aria-hidden", "true");
  const lt = el("span", "la la-tete");
  lt.append(el("span", null, "N°"), el("span"), el("span", null, "Automatisation"),
            el("span", "la-sys", "Systèmes"), el("span", null, "État"),
            el("span", "la-h", "Sept derniers passages"), el("span", "la-d", "Dernier passage"), el("span", "la-oh", "Documentation"));
  enTete.append(lt);
  const enTeteW = el("div", "la-tete-w");
  enTeteW.append(enTete);
  const vide = el("p", "vide", "Aucune automatisation ne correspond.");
  vide.hidden = true;

  rafraichirFiltres = () => {
    for (const b of barre.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.v === f.statut));
    let total = 0;
    const autres = (a) => (!f.statut || statutDe(a) === f.statut)
      && (!f.q || [a.id, a.court, a.nom, a.flux, a.objectif, ...(a.anciens || [])].join(" ").toLowerCase().includes(f.q));
    menu.poser(autres, Boolean(f.q));
    let premiere = true;
    for (const [b, a] of lignesAutos) {
      const ok = autres(a) && menu.dans(a);
      b.hidden = !ok;
      b.classList.toggle("premier", ok && premiere);
      if (ok) premiere = false;
      total += ok ? 1 : 0;
    }
    vide.hidden = total > 0;
    enTeteW.hidden = sec.hidden = total === 0;
  };
  rafraichirFiltres();
  const outils = el("div", "outils ligne");
  outils.append(barre, el("span", "rt-sp"), lab);
  avisAutos.textContent = "";
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Automatisations"), outils, avisAutos);
  return [figerTete(tete), avecMenu(menu, enTeteW, sec, vide)];
}

const etatAuto = (st) => { const c = el("span", "la-et"); c.append(el("span", "tag " + ({ ok: "t-vert", panne: "t-rouge", construction: "t-ferme" })[st], STATUTS[st])); return c; };
function ligneAuto(a) {
  const st = statutDe(a);
  const b = el("div", "tiroir-l lb");
  b.dataset.auto = String(a.id);
  b.dataset.ouvrePanneau = "1";
  const ouvrir = bouton("lb-o");
  ouvrir.setAttribute("aria-expanded", "false");
  ouvrir.append(el("strong", null, a.nom));
  const la = el("span", "la");
  const nom = el("span", "la-nom");
  nom.append(ouvrir);
  const histo = el("span", "la-h");
  const passages = Array.isArray(a.passages) ? a.passages.slice(-7) : [];
  if (passages.length) histo.append(carres(passages)); else histo.append(el("span", "discret", "aucun passage au journal"));
  const d = el("span", "la-d mono");
  if (a.fige) d.textContent = FIGE;
  else if (a.dernier) {
    d.textContent = `${jourCourt(a.dernier.date)} à ${heureCourte(a.dernier.heure)} · ${motPassage(a.dernier.resultat)}`
                    + (a.test && a.dernier.resultat !== TEST ? " · " + TEST : "") + (a.rodage ? " · " + RODAGE : "");
    if (a.dernier.resultat === "alerte") d.classList.add("alerte");
  } else d.append(el("span", "discret", "jamais lancée"));
  const outils = el("span", "la-o");
  const ferme = a.acces === false;
  if (ferme) {
    b.classList.add("restreint");
    histo.replaceChildren();
    d.replaceChildren();
    outils.append(boutonAcces({ id: a.id, nom: a.nom }, avisAutos));
  } else outils.append(boutonDocumentation(a));
  const action = colonneAction(ferme ? cadenas(14) : a.rafraichir ? boutonRafraichir(a, a.nom, "/api/automatisations/" + encodeURIComponent(a.id) + "/rafraichir",
                                                                d, avisAutos, relireAutosBientot, "Rafraîchir cette automatisation") : null);
  la.append(el("span", "la-id mono", a.court || String(a.id).slice(-2)), action, nom,
            el("span", "la-f la-sys", flux(a.flux)), ferme ? el("span", "la-et") : etatAuto(st), histo, d, outils);
  if (!ferme) montrerRafraichissement(a, a.nom, d, avisAutos, relireAutosBientot);
  b.append(la);
  ouvrir.addEventListener("click", async () => {
    const id = String(a.id);
    if (a.dernier && await ouvrirDernierPassage(a, ouvrir)) return;
    if (a.notice === "publiee") {
      window.open(API + "/api/automatisations/" + encodeURIComponent(id) + "/documentation/documentation", "_blank", "noopener");
      return;
    }
    if (params().get("id") !== id) history.pushState(null, "", adresseAvec((q) => q.set("id", id)));
    ouvrirFiche(id);
  });
  return b;
}

let journalAutos = null;
async function ouvrirDernierPassage(a, depuis) {
  if (journalAutos === null) {
    const { statut, donnees } = await appeler("GET", "/api/journaux");
    if (statut === 401) { sessionPerdue(); return true; }
    journalAutos = statut === 200 && donnees && Array.isArray(donnees.passages) ? donnees : false;
  }
  const p = journalAutos && journalAutos.passages.find((x) => x.id === String(a.id));
  if (!p) return false;
  ouvrirPassage(p, journalAutos, depuis);
  return true;
}

let relectureAutos = null;
function relireAutosBientot() {
  if (relectureAutos) return;
  relectureAutos = setTimeout(() => {
    relectureAutos = null;
    suivre([SOURCES.autos, SOURCES.agents], (dd, premier) => {
      const ouverte = panneauMode === "fiche";
      poser(vueAutomatisations(dd), premier);
      if (premier || ouverte) suivreAdresse();
    });
  }, 15000);
}

function section(titre, ...enfants) {
  const s = el("section", "fi-s");
  s.append(el("h3", null, titre), ...enfants);
  return s;
}

function ouvrirFiche(id) {
  if (!donneesAutos) return;
  const a = donneesAutos.automatisations.find((x) => String(x.id) === id || (x.anciens || []).includes(id));
  if (!a) return fermerPanneau(false);
  if (String(a.id) !== id) history.replaceState(null, "", adresseAvec((q) => q.set("id", String(a.id))));
  const st = statutDe(a);
  const ligne = lignesAutos.find(([, x]) => x === a);
  const rangee = ligne ? ligne[0] : null;
  const depuis = rangee ? rangee.querySelector(".lb-o") : null;
  for (const [r] of lignesAutos) {
    r.classList.toggle("ouverte", r === rangee);
    r.querySelector(".lb-o").setAttribute("aria-expanded", String(r === rangee));
  }

  const etiquette = el("p", "fi-st " + st);
  etiquette.append(pastille(st), STATUTS[st]);
  const nom = el("h2", "fi-nom", a.nom);
  nom.id = "panneau-titre";
  const fl = el("p", "fi-flux", flux(a.flux));
  fl.append(" ", el("span", "mono", a.id));

  const objectif = a.objectif ? el("p", null, a.objectif) : el("p", "discret", "Objectif à écrire dans la feuille des réglages.");
  const quand = el("p", null, [a.jours, a.heure].filter(Boolean).join(" à ") || "Non renseigné.");

  let dernier;
  if (a.fige) {
    dernier = [el("p", null, FIGE)];
  } else if (a.dernier) {
    const p = el("p");
    p.append(el("strong", null, `${jourCourt(a.dernier.date)} à ${heureCourte(a.dernier.heure)}`), " · " + motPassage(a.dernier.resultat));
    if (a.dernier.resultat === "alerte") p.classList.add("alerte");
    dernier = [p];
    if (a.dernier.detail) dernier.push(el("p", "fi-box mono", a.dernier.detail));
  } else {
    dernier = [el("p", "discret", "Jamais lancée : aucun passage au journal.")];
  }

  const passages = Array.isArray(a.passages) ? a.passages.slice(-7) : [];
  const huit = el("p");
  if (passages.length) huit.append(carres(passages)); else huit.append(el("span", "discret", "aucun passage au journal"));

  const raps = el("ul", "fi-r");
  const produits = Array.isArray(a.rapports) ? a.rapports : [];
  if (!produits.length) raps.append(el("li", "discret", "aucun rapport sur le portail"));
  for (const r of produits) {
    const li = el("li");
    const etatR = st === "construction" ? "construction" : (r.etat === "a_valider" ? "ok" : r.etat);
    const t = r.acces ? tag(etatR) : el("span", "tag t-ferme", "Accès restreint");
    li.append(el("span", null, r.sujet));
    if (t) li.append(t);
    raps.append(li);
  }

  ouvrirPanneau("fiche", [etiquette, nom, fl,
    section("Rôle", objectif),
    section("Planification", quand),
    section("Dernier passage", ...dernier),
    section("Huit derniers passages", huit),
    section("Rapports produits", raps),
    section("Une demande, un retour, une correction ?", boutonDemande({ id: a.id, nom: a.nom }, "btn dm-f", "Faire une demande"))], depuis);
  if (rangee) rangee.scrollIntoView({ block: "nearest" });
}

auFermer = (mode) => {
  if (mode !== "fiche") return;
  for (const [r] of lignesAutos) {
    r.classList.remove("ouverte");
    r.querySelector(".lb-o").setAttribute("aria-expanded", "false");
  }
  if (params().has("id")) history.replaceState(null, "", adresseAvec((q) => q.delete("id")));
};

function suivreAdresse() {
  rafraichirFiltres();
  const id = params().get("id");
  if (id) ouvrirFiche(id); else if (panneauMode === "fiche") fermerPanneau(false);
}

window.addEventListener("popstate", suivreAdresse);

demarrer(() => suivre([SOURCES.autos, SOURCES.agents], (d, premier) => {
  const ouverte = panneauMode === "fiche";
  poser(vueAutomatisations(d), premier);
  if (premier || ouverte) suivreAdresse();
}));

"use strict";

const filtres = { q: "", etat: { g: null } };
let elementsVus = [];
let lignesAutos = [];
let rafraichirFiltres = () => {};

function params() { return new URLSearchParams(location.search); }

const ETAPES_LISTE = [[3, "En service", "En service"], [2, "En recette", "En recette"], [1, "En essai", "En essai"], [4, "Arrêtés", "Arrêté"]];
const rangAgent = (x) => ETAPES_LISTE.findIndex(([e]) => e === x.etape);
const VUES = {
  automatisations: {
    lire: (d) => d.automatisations,
    colonne: "Automatisation", cherche: "Rechercher une automatisation", tout: "Toutes les automatisations", aucune: "Aucune automatisation ne correspond.",
    vide: () => ["Aucune automatisation déployée", "Une automatisation fait chaque jour, seule, un travail répétitif entre vos logiciels, et vous en rend compte ici."],
  },
  applications: {
    lire: (d) => d.automatisations.filter((a) => a.ecran).map((a) => ({ ...a, nom: a.ecran.nom || a.nom })),
    colonne: "Application", cherche: "Rechercher une application", tout: "Toutes les applications", aucune: "Aucune application ne correspond.",
    vide: () => ["Aucune application pour l'instant", "Vos applications seront ici dès qu'elles sont mises en service."],
  },
  agents: {
    lire: (d, agD) => agD.agents.filter((a) => a.etape > 0).map((a) => ({ ...a, objectif: a.phrase, agent: a })),
    colonne: "Agent", cherche: "Rechercher un agent", tout: "Tous les agents", aucune: "Aucun agent ne correspond.",
    vide: (agD) => [agD.source === "absente" ? "Aucun agent IA publié" : agD.source === "illisible" ? "Liste des agents illisible" : "Aucun agent IA en essai",
      "Un agent IA s'appuie sur vos automatisations pour traiter une tâche de bout en bout. Ceux en essai apparaîtront ici."],
  },
};
const VUE = document.body.dataset.vue || (params().get("vue") === "applications" ? "applications" : "automatisations");

function adresseAvec(changer) {
  const q = params();
  changer(q);
  const s = q.toString();
  return location.pathname + (s ? "?" + s : "");
}

function vueAutomatisations([donnees, agD]) {
  const vue = VUES[VUE], autos = elementsVus = vue.lire(donnees, agD);
  autosParId = new Map(donnees.automatisations.map((x) => [String(x.id), x]));
  majBandeau(donnees.maj);
  if (!autos.length) return [el("h1", null, "Documentation"), ongletsDocumentation(VUE), vueVide(...vue.vide(agD))];
  const f = filtres;

  const lab = el("label", "cherche");
  lab.append(el("span", "sr", vue.cherche));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  const sysAdresse = params().get("sys");
  if (sysAdresse) {
    f.q = sysAdresse.trim().toLowerCase();
    history.replaceState(null, "", adresseAvec((q) => q.delete("sys")));
  }
  champ.value = sysAdresse || f.q;
  champ.addEventListener("input", () => { f.q = champ.value.trim().toLowerCase(); rafraichirFiltres(); });
  lab.append(champ);

  const menu = VUE === "agents"
    ? menuGroupes(autos, ETAPES_LISTE.map(([e, mot]) => ["e" + e, mot, (x) => x.etape === e]), null, f.etat, { titre: "États", tout: vue.tout }, () => rafraichirFiltres())
    : menuStatuts(autos, (a) => a, { ok: "Fonctionnelles", panne: "Interrompues", construction: "En construction" }, vue.tout, f.etat, () => rafraichirFiltres());
  lignesAutos = [];
  const sec = el("section", "carte grp-c sous-tete");
  const ordre = VUE === "agents" ? (x, y) => rangAgent(x) - rangAgent(y) || parId(x, y)
    : (x, y) => ((statutDe(x) === "construction") - (statutDe(y) === "construction")) || parId(x, y);
  for (const a of [...autos].sort(ordre)) {
    const b = ligneAuto(a);
    lignesAutos.push([b, a]);
    sec.append(b);
  }
  const enTete = el("div", "lb la-tete-l");
  enTete.setAttribute("aria-hidden", "true");
  const lt = el("span", "la la-tete");
  lt.append(el("span", null, vue.colonne),
            el("span", "la-sys", "Systèmes"), el("span", "la-et", "État"),
            el("span", "la-h", "Sept dernières exécutions"), el("span", "la-d", "Dernière exécution"), el("span", "la-oh", "Documentation"));
  enTete.append(lt);
  const enTeteW = el("div", "la-tete-w");
  enTeteW.append(enTete);
  const vide = el("p", "vide", vue.aucune);
  vide.hidden = true;

  rafraichirFiltres = () => {
    let total = 0;
    const autres = (a) => (!f.q || [a.id, a.court, a.nom, a.flux, a.objectif, ...(a.anciens || [])].join(" ").toLowerCase().includes(f.q));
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
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Documentation"), ongletsDocumentation(VUE));
  return [figerTete(tete), avecMenu(colonneGauche(lab, menu), enTeteW, sec, vide)];
}

const tagAgent = (x) => el("span", "tag " + ({ 3: "t-vert", 2: "t-ambre" }[x.etape] || "t-ferme"), ETAPES_LISTE[rangAgent(x)][2]);
const etatAuto = (a) => { const c = el("span", "la-et"); c.append(a.agent ? tagAgent(a) : tagStatut(a, STATUTS)); return c; };
function ligneAuto(a) {
  const b = el("div", "tiroir-l lb");
  b.dataset[a.agent ? "agent" : "auto"] = String(a.id);
  b.dataset.ouvrePanneau = "1";
  const ouvrir = bouton("lb-o");
  ouvrir.setAttribute("aria-expanded", "false");
  ouvrir.append(el("strong", null, a.nom));
  const la = el("span", "la");
  const nom = el("span", "la-nom");
  nom.append(ouvrir);
  const histo = el("span", "la-h");
  const passages = Array.isArray(a.passages) ? a.passages.slice(-7) : [];
  if (passages.length) histo.append(carres(passages)); else histo.append(el("span", "discret", "aucune exécution au journal"));
  const d = el("span", "la-d mono");
  if (a.agent && !a.dernier) d.append(el("span", "discret", "—")); else ecrireExecution(d, a);
  const outils = el("span", "la-o");
  outils.append(boutonDocumentation(a));
  la.append(nom, el("span", "la-f la-sys", flux(a.flux)), etatAuto(a), histo, d, outils);
  b.append(la);
  ouvrir.addEventListener("click", () => {
    const id = String(a.id);
    if (params().get("id") !== id) history.pushState(null, "", adresseAvec((q) => q.set("id", id)));
    ouvrirFiche(id);
  });
  return b;
}

function afficherAutos(d, premier) {
  const ouverte = panneauMode === "fiche";
  poser(vueAutomatisations(d), premier);
  if (premier || ouverte) suivreAdresse();
}

function ouvrirFiche(id) {
  const a = elementsVus.find((x) => String(x.id) === id || (x.anciens || []).includes(id));
  if (!a) return fermerPanneau(false);
  if (String(a.id) !== id) history.replaceState(null, "", adresseAvec((q) => q.set("id", String(a.id))));
  const ligne = lignesAutos.find(([, x]) => x === a);
  const rangee = ligne ? ligne[0] : null;
  const depuis = rangee ? rangee.querySelector(".lb-o") : null;
  for (const [r] of lignesAutos) {
    r.classList.toggle("ouverte", r === rangee);
    r.querySelector(".lb-o").setAttribute("aria-expanded", String(r === rangee));
  }

  if (a.agent) ouvrirPanneau("fiche", ficheAgent(a.agent), depuis); else ouvrirAutomatisation(a, depuis);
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

demarrer(() => suivre([SOURCES.autos, SOURCES.agents], afficherAutos));

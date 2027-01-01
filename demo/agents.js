"use strict";

let agentsVus = [];
const GROUPES_AG = { 1: "Agents en essai", 2: "Agents en recette", 3: "Agents en service", 4: "Agents arrêtés" };

function params() { return new URLSearchParams(location.search); }

function enTete() {
  const w = el("div", "la-tete-w");
  const l = el("div", "lb la-tete-l");
  const g = el("span", "ag1 la-tete");
  for (const t of ["", "N°", "Agent", "Date de parution", "Statut", "Banc d'essai", "Garde"]) g.append(el("span", null, t));
  l.append(g, el("span", "la-tete-ch"));
  w.append(l);
  return w;
}

function ligneAgent(a) {
  const b = el("div", "tiroir-l lb");
  b.dataset.ouvrePanneau = "1";
  b.dataset.agent = a.id;
  const ouvrir = bouton("lb-o");
  ouvrir.setAttribute("aria-expanded", "false");
  ouvrir.append(el("strong", null, a.nom));
  const g = el("span", "ag1");
  const nom = el("span", "la-nom");
  nom.append(ouvrir, el("span", "la-f", a.sert));
  const banc = el("span", "ag1-b");
  banc.append(el("span", "mono", bancAg(a)), jaugeBanc(a));
  const garde = el("span", "ag1-g");
  garde.append(cadenas(13), a.garde_court);
  const pt = pastille(statutAg(a));
  pt.removeAttribute("aria-hidden");
  pt.setAttribute("role", "img");
  pt.setAttribute("aria-label", etapeAg(a));
  g.append(pt, el("span", "la-id mono", a.court), nom, el("span", "ag1-p", a.depuis ? dateLongue(a.depuis) : "—"), tagEtape(a), banc, garde);
  b.append(g, ico("chevron", 16));
  ouvrir.addEventListener("click", () => {
    if (params().get("id") !== a.id) history.pushState(null, "", location.pathname + "?" + new URLSearchParams({ id: a.id }));
    ouvrirFiche(a.id);
  });
  return b;
}

function ouvrirFiche(id) {
  const a = agentsVus.find((x) => x.id === id);
  if (!a) return fermerPanneau(false);
  const depuis = document.querySelector(`[data-agent="${id}"] .lb-o`);
  for (const b of document.querySelectorAll("[data-agent] .lb-o")) {
    b.setAttribute("aria-expanded", String(b === depuis));
    b.closest("[data-agent]").classList.toggle("ouverte", b === depuis);
  }
  ouvrirPanneau("fiche", ficheAgent(a), depuis);
}

function vueAgents([autosD, agD]) {
  majBandeau(agD.maj || autosD.maj);
  autosParId = new Map(autosD.automatisations.map((x) => [String(x.id), x]));
  agentsVus = agD.agents.filter((a) => a.etape > 0);
  if (!agentsVus.length) {
    return [el("h1", null, "Documentation"), ongletsDocumentation("agents"), vueVide(agD.source === "absente" ? "Aucun agent IA publié" : agD.source === "illisible" ? "Liste des agents illisible" : "Aucun agent IA en essai",
      "Un agent IA s'appuie sur vos automatisations pour traiter une tâche de bout en bout. Ceux en essai apparaîtront ici.")];
  }
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Documentation"), ongletsDocumentation("agents"));
  const groupes = [];
  for (const e of [3, 2, 1, 4]) {
    const liste = agentsVus.filter((a) => a.etape === e);
    if (!liste.length) continue;
    const sec = el("section", "carte grp-c");
    const h2 = el("h2", "grp", GROUPES_AG[e]);
    h2.append(" ", el("span", "g-cpt", liste.length));
    const lignes = liste.map(ligneAgent);
    lignes[0].classList.add("premier");
    sec.append(h2, ...lignes);
    groupes.push(sec);
  }
  if (groupes[0]) groupes[0].classList.add("sous-tete");
  const corps = el("div", "ag1-corps");
  corps.append(enTete(), ...groupes);
  return [figerTete(tete), corps];
}

auFermer = (mode) => {
  if (mode !== "fiche") return;
  for (const b of document.querySelectorAll("[data-agent] .lb-o")) {
    b.setAttribute("aria-expanded", "false");
    b.closest("[data-agent]").classList.remove("ouverte");
  }
  if (params().has("id")) history.replaceState(null, "", location.pathname);
};

function suivreAdresse() {
  const id = params().get("id");
  if (id) ouvrirFiche(id); else if (panneauMode === "fiche") fermerPanneau(false);
}

window.addEventListener("popstate", suivreAdresse);

demarrer(() => suivre([SOURCES.autos, SOURCES.agents], (d, premier) => {
  const ouverte = panneauMode === "fiche";
  poser(vueAgents(d), premier);
  if (premier || ouverte) suivreAdresse();
}));

"use strict";

const HOTE = location.hostname;
const API = (HOTE === "localhost" || HOTE === "127.0.0.1" || HOTE === "")
  ? "http://localhost:8790"
  : "https://api-portail-terres-et-eaux.88systems.io";
const DELAI = 15000;
const CONTACT = "antoine.curgy@88systems.io";
const ETATS = { ok: ["Fonctionnel", "t-vert"], interrompu: ["Interrompu", "t-rouge"], construction: ["En construction", "t-ferme"],
                illisible: ["Illisible", "t-rouge"] };
const STATUTS = { ok: "Fonctionnelle", panne: "Interrompue", construction: "En construction" };
const PAS_ENCORE = "À venir";
const premierPassage = (a) => "premier passage le " + jourCourt(a.premier_passage);
const FIGE = "Historique figé";
const TEST_DIT = "base test";
const TEST = "base de test";
const RODAGE = "en rodage";
const PANNE_SERVICE = "Le service ne répond pas pour l'instant. Réessayez dans quelques minutes.";

const ICONES = {
  "a-traiter": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>",
  "accueil": "<rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/>",
  "agents": "<rect x=\"4\" y=\"7\" width=\"16\" height=\"12\" rx=\"3\"/><line x1=\"12\" y1=\"3\" x2=\"12\" y2=\"7\"/><circle cx=\"9\" cy=\"13\" r=\"1\"/><circle cx=\"15\" cy=\"13\" r=\"1\"/>",
  "aide": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><line x1=\"12\" y1=\"17\" x2=\"12.01\" y2=\"17\"/>",
  "arreter": "<rect x=\"6\" y=\"6\" width=\"12\" height=\"12\" rx=\"1\" fill=\"currentColor\"/>",
  "attention": "<path d=\"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z\"/><line x1=\"12\" y1=\"9\" x2=\"12\" y2=\"13\"/><line x1=\"12\" y1=\"17\" x2=\"12.01\" y2=\"17\"/>",
  "bulle": "<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/>",
  "cadenas": "<rect x=\"3\" y=\"11\" width=\"18\" height=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/>",
  "calendrier": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\" ry=\"2\"/><line x1=\"16\" y1=\"2\" x2=\"16\" y2=\"6\"/><line x1=\"8\" y1=\"2\" x2=\"8\" y2=\"6\"/><line x1=\"3\" y1=\"10\" x2=\"21\" y2=\"10\"/>",
  "carte": "<polygon points=\"1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6\"/><line x1=\"8\" y1=\"2\" x2=\"8\" y2=\"18\"/><line x1=\"16\" y1=\"6\" x2=\"16\" y2=\"22\"/>",
  "chevron": "<g class=\"net\" stroke-width=\"1.5\"><polyline points=\"9 18 15 12 9 6\"/></g>",
  "deconnexion": "<path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><polyline points=\"16 17 21 12 16 7\"/><line x1=\"21\" y1=\"12\" x2=\"9\" y2=\"12\"/>",
  "defaut": "<path d=\"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z\"/><line x1=\"4\" y1=\"22\" x2=\"4\" y2=\"15\"/>",
  "deposer": "<line x1=\"12\" y1=\"5\" x2=\"12\" y2=\"19\"/><line x1=\"5\" y1=\"12\" x2=\"19\" y2=\"12\"/>",
  "doutes": "<path d=\"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z\"/><path d=\"M9.6 7.6a2.5 2.5 0 0 1 4.8 1c0 1.6-2.4 2.2-2.4 2.2\"/><line x1=\"12\" y1=\"14\" x2=\"12.01\" y2=\"14\"/>",
  "envois": "<path d=\"M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z\"/><polyline points=\"22 6 12 13 2 6\"/>",
  "erreur": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"15\" y1=\"9\" x2=\"9\" y2=\"15\"/><line x1=\"9\" y1=\"9\" x2=\"15\" y2=\"15\"/>",
  "externe": "<path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/><polyline points=\"15 3 21 3 21 9\"/><line x1=\"10\" y1=\"14\" x2=\"21\" y2=\"3\"/>",
  "fermer": "<line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"/><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"/>",
  "journaux": "<polyline points=\"22 12 18 12 15 21 9 3 6 12 2 12\"/>",
  "livre": "<path d=\"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z\"/><path d=\"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z\"/>",
  "machine": "<rect x=\"2\" y=\"2\" width=\"20\" height=\"8\" rx=\"2\" ry=\"2\"/><rect x=\"2\" y=\"14\" width=\"20\" height=\"8\" rx=\"2\" ry=\"2\"/><line x1=\"6\" y1=\"6\" x2=\"6.01\" y2=\"6\"/><line x1=\"6\" y1=\"18\" x2=\"6.01\" y2=\"18\"/>",
  "menu": "<line x1=\"3\" y1=\"6\" x2=\"21\" y2=\"6\"/><line x1=\"3\" y1=\"12\" x2=\"21\" y2=\"12\"/><line x1=\"3\" y1=\"18\" x2=\"21\" y2=\"18\"/>",
  "micro": "<rect x=\"9\" y=\"2\" width=\"6\" height=\"12\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8\"/>",
  "oeil": "<path d=\"M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
  "parametres": "<line x1=\"4\" y1=\"21\" x2=\"4\" y2=\"14\"/><line x1=\"4\" y1=\"10\" x2=\"4\" y2=\"3\"/><line x1=\"12\" y1=\"21\" x2=\"12\" y2=\"12\"/><line x1=\"12\" y1=\"8\" x2=\"12\" y2=\"3\"/><line x1=\"20\" y1=\"21\" x2=\"20\" y2=\"16\"/><line x1=\"20\" y1=\"12\" x2=\"20\" y2=\"3\"/><line x1=\"1\" y1=\"14\" x2=\"7\" y2=\"14\"/><line x1=\"9\" y1=\"8\" x2=\"15\" y2=\"8\"/><line x1=\"17\" y1=\"16\" x2=\"23\" y2=\"16\"/>",
  "piece-jointe": "<path d=\"M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48\"/>",
  "points": "<circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/>",
  "prospection": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/>",
  "rafraichir": "<g class=\"net\" stroke-width=\"1.5\"><polyline points=\"23 4 23 10 17 10\"/><polyline points=\"1 20 1 14 7 14\"/><path d=\"M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15\"/></g>",
  "rapports": "<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><polyline points=\"14 2 14 8 20 8\"/><line x1=\"16\" y1=\"13\" x2=\"8\" y2=\"13\"/><line x1=\"16\" y1=\"17\" x2=\"8\" y2=\"17\"/>",
  "regles": "<polyline points=\"9 11 12 14 22 4\"/><path d=\"M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11\"/>",
  "sessions": "<polyline points=\"4 17 10 11 4 5\"/><line x1=\"12\" y1=\"19\" x2=\"20\" y2=\"19\"/>",
  "succes": "<path d=\"M22 11.08V12a10 10 0 1 1-5.93-9.14\"/><polyline points=\"22 4 12 14.01 9 11.01\"/>",
  "tableau-de-bord": "<path d=\"M5 20v-6M12 20V4M19 20v-10\"/>",
  "telecharger": "<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><polyline points=\"7 10 12 15 17 10\"/><line x1=\"12\" y1=\"15\" x2=\"12\" y2=\"3\"/>",
};

const $ = (id) => document.getElementById(id);

function colonnesAuContenu(table, reste, tronquer) {
  table.classList.add("cc", "cc-r" + reste);
  if (tronquer) table.classList.add("cc-tronque");
}

const REPARTITION = {
  FIXE: { "Demande": 88, "Date": 96, "Heure": 80, "État": 120, "Résultat": 104, "Type": 144, "Automatisation": 192, "Sujet": 192, "De": 176,
    "À qui": 160, "Objet": 224, "Résumé": 224, "Systèmes": 128, "Documentation": 152, "Télécharger": 152 },
  TEXTE: { "Rapport": 1, "Email": 1, "Objet": 1, "Résumé": 1 },
  PLAFOND: 240,
};

function repartirColonnes(table, mode) {
  table.dataset.repartition = mode;
  table.dataset.ccClasses = [...table.classList].filter((c) => c === "cc" || c.startsWith("cc-")).join(" ");
  surveillerColonnes();
}

function largeurNaturelle(c) {
  const r = document.createRange();
  r.selectNodeContents(c);
  let w = r.getBoundingClientRect().width;
  const gauche = c.getBoundingClientRect().left + parseFloat(getComputedStyle(c).paddingLeft);
  c.querySelectorAll("button, a, svg, .tag, .pt, .niv").forEach((k) => { w = Math.max(w, k.getBoundingClientRect().right - gauche); });
  const s = getComputedStyle(c);
  return Math.ceil(w + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight));
}

function centile(v, q) {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0;
}

function equilibrerColonnes(table) {
  const th = [...table.querySelectorAll("thead th")];
  const cols = [...table.querySelectorAll("colgroup col")];
  const toutes = [...table.querySelectorAll("tbody tr")].filter((r) => r.children.length === th.length && !r.classList.contains("gd-b"));
  if (!toutes.length || cols.length !== th.length) return;
  table.classList.remove("eq");
  table.style.tableLayout = "";
  for (const c of (table.dataset.ccClasses || "").split(" ").filter(Boolean)) table.classList.add(c);
  cols.forEach((c) => { c.style.width = ""; });
  const lignes = toutes.slice(0, 400);
  const titres = th.map((h) => h.textContent.trim());
  const reste = titres.findIndex((t) => REPARTITION.TEXTE[t]);
  const tete = th.map(largeurNaturelle);
  const masquees = lignes.filter((r) => r.hidden);
  for (const r of masquees) r.hidden = false;
  const mesures = th.map((_, i) => lignes.map((r) => largeurNaturelle(r.children[i])));
  for (const r of masquees) r.hidden = true;
  let largeurs;
  if (table.dataset.repartition === "b") {
    const veut = th.map((_, i) => Math.max(tete[i], centile(mesures[i], 0.90)));
    const somme = veut.reduce((a, b) => a + b, 0);
    const total = table.getBoundingClientRect().width;
    largeurs = veut.map((v, i) => (i === reste ? "" : Math.max(v, Math.round(total * v / somme)) + "px"));
  } else {
    let propre = {};
    try { propre = JSON.parse(table.dataset.fixe || "{}"); } catch (e) { propre = {}; }
    largeurs = titres.map((t, i) => (i === reste ? "" :
      (propre[t] || REPARTITION.FIXE[t] || Math.max(tete[i], Math.min(centile(mesures[i], 0.95), REPARTITION.PLAFOND))) + "px"));
  }
  for (const c of (table.dataset.ccClasses || "").split(" ").filter(Boolean)) table.classList.remove(c);
  table.classList.add("eq");
  table.style.tableLayout = "fixed";
  cols.forEach((c, i) => { c.style.width = largeurs[i]; });
  table.querySelectorAll("tbody td, tbody th").forEach((c) => {
    const t = c.querySelector(".nom-t") || c;
    if (t.scrollWidth > t.clientWidth + 1 && !c.title) c.title = c.textContent.trim();
  });
  table.dataset.eqLignes = String(toutes.length) + ":" + (toutes[0].textContent || "").slice(0, 40) + ":" + innerWidth;
}

let colonnesSurveillees = false;
function surveillerColonnes() {
  const passer = () => {
    for (const t of document.querySelectorAll("table[data-repartition]")) {
      if (!t.isConnected || !t.offsetParent) continue;
      const lignes = [...t.querySelectorAll("tbody tr")].filter((r) => !r.classList.contains("gd-b"));
      if (!lignes.length) continue;
      const signe = String(lignes.length) + ":" + (lignes[0].textContent || "").slice(0, 40) + ":" + innerWidth;
      if (t.dataset.eqLignes !== signe) equilibrerColonnes(t);
    }
  };
  requestAnimationFrame(passer);
  if (colonnesSurveillees) return;
  colonnesSurveillees = true;
  let prevu = false;
  const plusTard = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; passer(); }); } };
  new MutationObserver(plusTard).observe(document.body, { childList: true, subtree: true });
  addEventListener("resize", plusTard);
}

function el(tag, classe, texte) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texte !== undefined && texte !== null) e.textContent = String(texte);
  return e;
}

function ico(nom, taille) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [k, v] of Object.entries({ class: "ico", width: taille, height: taille, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) {
    s.setAttribute(k, String(v));
  }
  s.innerHTML = ICONES[nom];
  return s;
}

function colonneAction(contenu) {
  const s = el("span", "rf-col");
  if (contenu) s.append(contenu);
  return s;
}

function cadenas(taille) {
  const c = el("span", "cad");
  c.append(ico("cadenas", taille));
  return c;
}

function pastille(statut) {
  const p = el("span", "pt " + statut);
  p.setAttribute("aria-hidden", "true");
  return p;
}

function etatAffiche(r) { return r.construction ? "construction" : r.etat; }

function rapportMontre(r) { return !r.acces || !(r.livrable === "interface" || r.construction); }

function motPassage(resultat) {
  if (resultat === TEST) return TEST_DIT;
  return resultat === "échec" || resultat === "écarts" || resultat === "alerte" ? resultat : "abouti";
}

function heureDe(iso) {
  const p = parties(iso);
  return p ? `${p.hour}:${p.minute}` : "";
}

function tag(etat) {
  const e = ETATS[etat];
  if (!e) return etat ? el("span", "tag t-ferme", etat) : null;
  return el("span", "tag " + e[1], e[0]);
}

function bouton(classe, texte) {
  const b = el("button", classe, texte);
  b.type = "button";
  return b;
}

function boutonCroix(classe, taille) {
  const b = bouton(classe);
  b.append(ico("fermer", taille));
  return b;
}

function pluriel(n, un, plusieurs) { return n + " " + (n > 1 ? plusieurs : un); }

function flux(f) { return (f || "").replace(/<>/g, "↔").replace(/>/g, "→"); }

function menuGroupes(items, groupes, groupeDe, choix, libelles, quandChoisi) {
  const menu = el("nav", "carte mg");
  menu.setAttribute("aria-label", libelles.titre);
  if (choix.g === null || (choix.g && !groupes.some(([g]) => g === choix.g))) choix.g = "";
  const boutons = [["", libelles.tout], ...groupes].map(([g, texte]) => {
    const b = bouton("mg-o");
    const n = el("span", "mg-n");
    b.append(el("span", "mg-t", texte), n);
    b.addEventListener("click", () => { choix.g = g; quandChoisi(); });
    menu.append(b);
    return [b, g, n];
  });
  menu.poser = (autres, cherche) => {
    const restants = items.filter(autres);
    if (choix.g && (cherche || !restants.some((x) => groupeDe(x) === choix.g))) choix.g = "";
    for (const [b, g, n] of boutons) {
      const k = g ? restants.filter((x) => groupeDe(x) === g).length : restants.length;
      b.setAttribute("aria-pressed", String(g === choix.g));
      b.disabled = Boolean(g) && k === 0;
      n.textContent = String(k);
    }
  };
  menu.dans = (x) => !choix.g || groupeDe(x) === choix.g;
  return menu;
}

function avecMenu(menu, ...liste) {
  const w = el("div", "mg-w"), droite = el("div", "mg-l");
  droite.append(...liste);
  w.append(menu, droite);
  return w;
}

function jourCourt(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
  return m ? m[3] + "/" + m[2] : (iso || "");
}

function heureCourte(h) { return (h || "").slice(0, 5); }

const FORMAT_PARIS = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit",
  day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function parties(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return null;
  const p = {};
  for (const x of FORMAT_PARIS.formatToParts(d)) p[x.type] = x.value;
  return p;
}

function majLisible(iso) {
  const p = parties(iso);
  return p ? `${p.day}/${p.month} à ${p.hour}:${p.minute}` : (iso || "");
}

function jourDe(iso) {
  const p = parties(iso);
  return p ? `${p.year}-${p.month}-${p.day}` : "";
}

class SessionPerdue extends Error {}

async function appeler(methode, chemin, corps, format = "json", delai = DELAI, entetes = {}) {
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), delai);
  try {
    const r = await fetch(API + chemin, {
      method: methode, credentials: "include", signal: controle.signal,
      headers: corps ? { "Content-Type": "application/json", ...entetes } : entetes,
      body: corps ? JSON.stringify(corps) : undefined,
    });
    let donnees = null;
    try { donnees = format === "texte" ? await r.text() : await r.json(); } catch (_) { donnees = null; }
    return { statut: r.status, donnees };
  } catch (_) {
    return { statut: 0, donnees: null };
  } finally {
    clearTimeout(minuteur);
  }
}

async function lire(source) {
  const { statut, donnees } = await appeler("GET", source.chemin);
  if (statut === 401) throw new SessionPerdue();
  if (statut !== 200 || !donnees || !source.verifier(donnees)) {
    throw new Error(statut === 503 ? "Une source du portail est momentanément indisponible. Réessayez dans quelques minutes." : PANNE_SERVICE);
  }
  return source.normaliser ? source.normaliser(donnees) : donnees;
}

const SOURCES = {
  moi: { chemin: "/api/moi", verifier: (d) => typeof d.adresse === "string" && d.adresse !== "" },
  autos: { chemin: "/api/automatisations", verifier: (d) => Array.isArray(d.automatisations) },
  rapports: { chemin: "/api/rapports", verifier: (d) => Array.isArray(d.rapports),
              normaliser: (d) => { for (const r of d.rapports) if (r && r.etat === "a_valider") r.etat = "ok"; return d; } },
  parametres: { chemin: "/api/parametres", verifier: (d) => Array.isArray(d.lignes) },
  cartographie: { chemin: "/api/cartographie", verifier: (d) => typeof d.publiee === "boolean" },
  agents: { chemin: "/api/agents", verifier: (d) => Array.isArray(d.agents) && typeof d.source === "string" },
};

const ETAPES_AG = ["Imaginé", "Essai", "Recette", "En service", "Arrêté"];
function etapeAg(a) { return ETAPES_AG[a.etape] || ETAPES_AG[0]; }
function bancAg(a) { return `${a.banc.reussis} sur ${a.banc.cas}`; }
function pctBanc(a) { return a.banc.cas ? Math.round(a.banc.reussis / a.banc.cas * 100) : 0; }
function statutAg(a) { return a.etape === 3 ? "ok" : "construction"; }
function tagEtape(a) { return el("span", "tag " + (a.etape === 3 ? "t-vert" : "t-ferme"), etapeAg(a)); }
function jaugeBanc(a) {
  const j = el("span", "agb");
  j.setAttribute("aria-hidden", "true");
  const p = el("span");
  p.style.setProperty("--p", String(pctBanc(a)));
  j.append(p);
  return j;
}

const PREFIXE = "portail:terres-et-eaux:";

function relire(cle) {
  try { return JSON.parse(localStorage.getItem(PREFIXE + cle) || "null"); } catch (_) { return null; }
}

function stocker(cle, valeur) {
  try { localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur)); } catch (_) { /* stockage plein ou refuse */ }
}

function oublier(cle) {
  try { localStorage.removeItem(PREFIXE + cle); } catch (_) { /* stockage refuse */ }
}

function viderCache() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(PREFIXE)) localStorage.removeItem(k);
  } catch (_) { /* stockage refuse */ }
}

let moi = null;

function cleDe(source) { return (moi ? moi.adresse : "?") + ":" + (source.cle || source.chemin); }

async function suivre(sources, rendre) {
  const caches = sources.map((s) => relire(cleDe(s)));
  let complet = caches.every((c) => c !== null);
  if (complet) {
    try { rendre(caches, true); }
    catch (_) { complet = false; }
  }
  let frais;
  try {
    frais = await Promise.all(sources.map(lire));
  } catch (err) {
    if (err instanceof SessionPerdue) return sessionPerdue();
    if (!complet) throw err;
    horsLigne();
    return;
  }
  sources.forEach((s, i) => stocker(cleDe(s), frais[i]));
  if (!complet || JSON.stringify(frais) !== JSON.stringify(caches)) rendre(frais, !complet);
}

async function relireEnPlace(sources, affiche, rendre, plusTard) {
  let frais;
  try {
    frais = await Promise.all(sources.map(lire));
  } catch (err) {
    if (err instanceof SessionPerdue) return sessionPerdue();
    horsLigne();
    return plusTard();
  }
  sources.forEach((s, i) => stocker(cleDe(s), frais[i]));
  if (JSON.stringify(frais) === JSON.stringify(affiche) && !estHorsLigne()) return plusTard();
  rendre(frais);
}

function estHorsLigne() {
  const m = $("maj");
  return Boolean(m && m.textContent.includes("hors ligne"));
}

function horsLigne() {
  const m = $("maj");
  if (m && !m.textContent.includes("hors ligne")) m.textContent += " · hors ligne";
}

const PAGES = ["index.html", "rapports.html", "contrats.html", "applications.html", "automatisations.html", "agents.html", "cartographie.html", "parametres.html", "retours.html", "envois.html", "journaux.html", "aide.html"];

function nomDeChemin() {
  return decodeURIComponent(location.pathname.split("/").pop() || "");
}

function adressePropre(nom, requete) {
  history.replaceState(history.state, "", (nom === "index" ? "./" : nom) + (requete === undefined ? location.search : requete) + location.hash);
}

(function () {
  const n = nomDeChemin();
  if (/^[a-z0-9-]+\.html$/.test(n)) adressePropre(n.slice(0, -5));
})();

function pageCourante() {
  let p = nomDeChemin() || "index.html";
  if (!p.endsWith(".html")) p += ".html";
  if (PAGES.includes(p)) return p;
  return document.querySelector('script[src^="applications.js"]') ? "applications.html" : "index.html";
}

function versConnexion(motif) {
  const p = pageCourante(), n = nomDeChemin().replace(/\.html$/, "");
  const ecran = p === "applications.html" && n && n !== "applications" && !location.search ? "?" + new URLSearchParams({ ecran: n }) : "";
  const reservee = document.querySelector('script[src^="reservee.js"]');
  const a = /^#[A-Za-z0-9_-]{1,40}$/.test(location.hash) ? "&ancre=" + location.hash.slice(1) : "";
  const q = new URLSearchParams({ retour: reservee ? "page?nom=" + n + a : p + (location.search || ecran) });
  if (motif) q.set("motif", motif);
  location.replace("connexion.html?" + q.toString());
}

function sessionPerdue() {
  viderCache();
  versConnexion("perdue");
}

function majBandeau(iso) {
  if (iso) $("maj").textContent = "Mis à jour " + majLisible(iso);
}

function poserMoi() {
  const adresse = String(moi.adresse);
  const initiales = moi.initiales ? String(moi.initiales) : adresse.slice(0, 2).toUpperCase();
  const avatar = $("avatar");
  avatar.textContent = initiales;
  avatar.title = moi.nom ? moi.nom + " · " + adresse : adresse;
  avatar.setAttribute("aria-label", "Connecté : " + (moi.nom || adresse));
  if (!$("maj").textContent) majBandeau(moi.maj);
  poserComme();
  ongletsDuRail(moi);
  document.body.classList.toggle("avec-retours", Boolean(moi.onglet_retours));
}

function poserComme() {
  const av = $("avatar");
  if (moi.voir_comme && av && !av.dataset.comme) {
    av.dataset.comme = "1";
    av.setAttribute("role", "button");
    av.tabIndex = 0;
    av.classList.add("avatar-b");
    av.title = "Voir le portail comme un utilisateur";
    av.setAttribute("aria-label", "Voir le portail comme un utilisateur");
    av.addEventListener("click", ouvrirComme);
    av.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrirComme(); } });
    if (!moi.comme) {
      const o = bouton("comme-o", "Voir comme…");
      o.addEventListener("click", ouvrirComme);
      const outils = $("plus-outils");
      if (outils) { o.prepend(ico("oeil", 16)); outils.append(o); } else av.before(o);
    }
  }
  let b = $("bandeau-comme");
  if (!moi.comme) { if (b) b.remove(); return; }
  if (!b) {
    b = el("div", "comme-b");
    b.id = "bandeau-comme";
    b.setAttribute("role", "status");
    const haut = document.querySelector(".haut");
    if (haut) haut.after(b);
  }
  const retour = bouton("btn btn-s", "Revenir à moi");
  retour.type = "button";
  retour.addEventListener("click", () => regarder(""));
  const qui = moi.comme.nom ? `${moi.comme.nom} (${moi.comme.adresse})` : moi.comme.adresse;
  b.replaceChildren(el("span", null, `Vous voyez le portail comme ${qui}, en lecture seule.`), retour);
}

async function regarder(adresse) {
  const r = await appeler("POST", "/api/voir-comme", { adresse });
  if (r.statut !== 200) return false;
  viderCache();
  location.reload();
  return true;
}

function ouvrirComme() {
  if (document.querySelector(".comme-voile")) return;
  const voile = el("div", "doc-voile comme-voile");
  voile.setAttribute("role", "dialog");
  voile.setAttribute("aria-modal", "true");
  voile.setAttribute("aria-labelledby", "comme-titre");
  const fen = el("div", "doc-fen comme-fen");
  const x = boutonCroix("doc-x", 18);
  x.setAttribute("aria-label", "Fermer");
  const titre = el("h2", null, "Voir le portail comme…");
  titre.id = "comme-titre";
  const lab = el("label", "cherche comme-q");
  lab.append(el("span", "sr", "Chercher un utilisateur"));
  const cherche = el("input");
  cherche.type = "search";
  cherche.placeholder = "Chercher un utilisateur…";
  lab.append(cherche);
  const liste = el("ul", "comme-l");
  const message = el("p", "message", "Chargement…");
  message.setAttribute("aria-live", "polite");
  fen.append(x, titre, lab, message, liste);
  voile.append(fen);
  const fermer = () => { voile.remove(); document.removeEventListener("keydown", echap); $("avatar").focus(); };
  const echap = (e) => { if (e.key === "Escape") fermer(); };
  x.addEventListener("click", fermer);
  voile.addEventListener("click", (e) => { if (e.target === voile) fermer(); });
  document.addEventListener("keydown", echap);
  document.body.append(voile);
  cherche.focus();
  appeler("GET", "/api/utilisateurs").then(({ statut, donnees }) => {
    if (statut !== 200 || !donnees || !Array.isArray(donnees.utilisateurs)) {
      message.className = "message erreur";
      message.textContent = "La liste des utilisateurs n'a pas pu être lue. Réessayez dans un instant.";
      return;
    }
    message.textContent = "";
    message.hidden = true;
    const lignes = donnees.utilisateurs.map((u) => {
      const li = el("li");
      const b = bouton("comme-u", "");
      b.type = "button";
      b.append(el("span", "comme-n", u.nom || u.adresse), el("span", "comme-a", u.adresse));
      if (u.adresse === donnees.comme) b.setAttribute("aria-current", "true");
      b.addEventListener("click", async () => {
        if (!(await regarder(u.adresse))) {
          message.hidden = false;
          message.className = "message erreur";
          message.textContent = "Impossible de voir le portail comme cet utilisateur.";
        }
      });
      li.append(b);
      liste.append(li);
      return [li, `${u.nom} ${u.adresse}`.toLowerCase()];
    });
    cherche.addEventListener("input", () => {
      const q = cherche.value.trim().toLowerCase();
      for (const [li, texte] of lignes) li.hidden = Boolean(q) && !texte.includes(q);
    });
  });
}

function menuPlus() {
  const b = $("r-plus"), p = $("plus");
  if (!b || !p || b.dataset.pret) return;
  b.dataset.pret = "1";
  const fermer = () => { p.hidden = true; b.setAttribute("aria-expanded", "false"); };
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!p.hidden) { fermer(); return; }
    p.hidden = false;
    const r = b.getBoundingClientRect();
    p.style.left = Math.round(r.right + 8) + "px";
    p.style.top = Math.round(Math.max(8, Math.min(r.top, innerHeight - p.offsetHeight - 8))) + "px";
    b.setAttribute("aria-expanded", "true");
  });
  p.addEventListener("click", (e) => { if (e.target.closest("button")) fermer(); });
  document.addEventListener("click", (e) => { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) fermer(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !p.hidden) { fermer(); b.focus(); } });
}
menuPlus();

function ongletsDuRail(m) {
  const c = document.documentElement.classList;
  c.toggle("sans-retours", !m.onglet_retours);
  c.toggle("sans-envois", !m.onglet_envois);
  c.toggle("sans-journaux", !m.onglet_journaux);
  c.toggle("sans-contrats", !m.onglet_contrats);
  pagesDuRail(m.pages || []);
}

function pagesDuRail(pages) {
  const nav = document.querySelector(".rail nav");
  if (!nav) return;
  nav.querySelectorAll("a[data-reservee]").forEach((a) => a.remove());
  const avant = nav.querySelector('a[data-page="parametres"]'), ici = nomDeChemin().replace(/\.html$/, "");
  for (const p of pages) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(p.court))) continue;
    const a = el("a");
    a.href = p.court;
    a.dataset.page = p.court;
    a.dataset.reservee = "";
    a.append(ico("prospection", 18), el("span", null, String(p.titre)));
    if (ici === p.court) a.setAttribute("aria-current", "page");
    nav.insertBefore(a, avant);
  }
}

function ongletsDocumentation(ici) {
  const n = el("nav", "od");
  n.setAttribute("aria-label", "Documentation");
  for (const [page, titre, icone] of [["automatisations", "Automatisations", "livre"], ["cartographie", "Cartographie", "carte"]]) {
    const a = el("a");
    a.href = page + ".html";
    a.append(ico(icone, 18), el("span", null, titre));
    if (page === ici) a.setAttribute("aria-current", "page");
    n.append(a);
  }
  return n;
}

function vueVide(titre, texte) {
  const c = el("div", "carte ca");
  c.append(el("p", "ca-t", titre), el("p", "discret", texte));
  const l = el("a", "lien-c", CONTACT);
  l.href = "mailto:" + CONTACT;
  const p = el("p", "discret", "Pour en savoir plus : ");
  p.append(l);
  c.append(p);
  return c;
}

async function session() {
  const garde = relire("moi");
  const enReseau = lire(SOURCES.moi).then((d) => {
    if (garde && garde.adresse !== d.adresse) { viderCache(); location.reload(); return null; }
    stocker("moi", d);
    moi = d;
    poserMoi();
    return d;
  });
  if (garde && garde.adresse) {
    moi = garde;
    poserMoi();
    enReseau.catch((err) => { if (err instanceof SessionPerdue) sessionPerdue(); });
    return true;
  }
  try {
    return (await enReseau) !== null;
  } catch (err) {
    if (err instanceof SessionPerdue) { versConnexion(""); return false; }
    throw err;
  }
}

if ($("deconnexion")) {
  $("deconnexion").addEventListener("click", async () => {
    viderCache();
    await appeler("POST", "/api/deconnexion", {});
    location.replace("connexion.html?motif=fin");
  });
}

let observeTete = null;
function figerTete(tete) {
  if (observeTete) observeTete.disconnect();
  titreAuBandeau();
  const poserHauteur = () => document.documentElement.style.setProperty("--tete", tete.getBoundingClientRect().height + "px");
  if (typeof ResizeObserver === "function") { observeTete = new ResizeObserver(poserHauteur); observeTete.observe(tete); }
  requestAnimationFrame(poserHauteur);
  demanderCoupes();
  const barres = tete.querySelectorAll(".outils");
  if (barres.length) barres[barres.length - 1].dataset.filtres = "";
  requestAnimationFrame(() => {
    const zone = tete.parentElement;
    if (!zone || zone.querySelector("[data-liste]")) return;
    const haut = [...zone.querySelectorAll("thead th, .la-tete-w")].find((x) => !tete.contains(x));
    if (haut) haut.dataset.liste = "";
  });
  return tete;
}

var coupeEnAttente = false;
function poserCoupes() {
  coupeEnAttente = false;
  const cartes = [...document.querySelectorAll(".carte.gd-c, .carte.grp-c")];
  if (!cartes.length) return;
  const tete = document.querySelector(".tete-fixe");
  const bas = tete ? tete.getBoundingClientRect().bottom : 0;
  const mesures = cartes.map((c) => [c.getBoundingClientRect().top, getComputedStyle(c).borderTopWidth]);
  cartes.forEach((c, i) => {
    c.style.setProperty("--coupe", Math.max(0, bas - mesures[i][0]) + "px");
    c.style.setProperty("--coupe-bordure", mesures[i][1]);
  });
}
function demanderCoupes() { if (!coupeEnAttente) { coupeEnAttente = true; requestAnimationFrame(poserCoupes); } }
addEventListener("scroll", demanderCoupes, { passive: true });
addEventListener("resize", demanderCoupes);
var observeContenu = null;
function suivreCoupes(zone) {
  if (!observeContenu && typeof ResizeObserver === "function") { observeContenu = new ResizeObserver(demanderCoupes); observeContenu.observe(zone); }
  demanderCoupes();
}

function titreAuBandeau() {
  const h1 = document.querySelector("#contenu > h1, #contenu > .tete-fixe > h1, .tete-aide > h1");
  const bin = document.querySelector(".haut .b-in");
  if (!bin) return;
  let t = bin.querySelector(".b-titre");
  if (!h1) { if (t) t.remove(); return; }
  if (!t) { t = el("span", "b-titre"); t.setAttribute("aria-hidden", "true"); t.append(el("span")); const t2 = bin.querySelector(".b-t2"); if (t2) t2.after(t); else bin.append(t); }
  t.firstChild.textContent = h1.textContent.trim();
  h1.classList.add("au-bandeau");
}

function poser(noeuds, premier) {
  const zone = $("contenu");
  const a = premier ? null : document.activeElement;
  const tape = a && zone.contains(a) && a.matches(".cherche input") ? [a.value, a.selectionStart, a.selectionEnd] : null;
  zone.replaceChildren(...noeuds);
  titreAuBandeau();
  suivreCoupes(zone);
  const champ = tape && zone.querySelector(".cherche input");
  if (champ) {
    champ.value = tape[0];
    champ.focus({ preventScroll: true });
    champ.setSelectionRange(tape[1], tape[2]);
  }
  if (premier) {
    const h1 = zone.querySelector("h1");
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  }
}

function montrerErreur(err) {
  const p = el("p", "erreur", (err && err.message) || PANNE_SERVICE);
  p.setAttribute("role", "alert");
  $("contenu").replaceChildren(el("h1", null, document.title.split(" · ")[0]), p);
  titreAuBandeau();
}

async function demarrer(charger) {
  try {
    if (!(await session())) return;
    if (charger) await charger();
  } catch (err) {
    if (err instanceof SessionPerdue) return sessionPerdue();
    montrerErreur(err);
  }
}

let panneauMode = null;
let declencheur = null;
let auFermer = null;

function ouvrirPanneau(mode, enfants, depuis) {
  const p = $("panneau");
  panneauMode = mode;
  declencheur = depuis || document.activeElement;
  p.classList.toggle("fen-mail", mode === "envoi");
  const titre = enfants.find((x) => x && x.id === "panneau-titre");
  const actions = enfants.filter((x) => x && x.classList && x.classList.contains("r-act"));
  $("panneau-tete").replaceChildren(...(titre ? [titre] : []));
  $("panneau-corps").replaceChildren(...enfants.filter((x) => x !== titre && !actions.includes(x)));
  $("panneau-pied").replaceChildren(...actions, $("panneau-fermer-bas"));
  $("panneau-corps").scrollTop = 0;
  p.hidden = false;
  document.body.classList.add("fen-ouverte");
  $("panneau-fermer").focus();
}

function fermerPanneau(rendreFocus = true) {
  const p = $("panneau");
  if (!p || p.hidden) return;
  p.hidden = true;
  document.body.classList.remove("fen-ouverte");
  $("panneau-tete").replaceChildren();
  $("panneau-corps").replaceChildren();
  $("panneau-pied").replaceChildren($("panneau-fermer-bas"));
  const mode = panneauMode;
  panneauMode = null;
  if (auFermer) auFermer(mode);
  if (rendreFocus && declencheur && document.contains(declencheur)) declencheur.focus();
  declencheur = null;
}

if ($("panneau")) {
  $("panneau-fermer").addEventListener("click", () => fermerPanneau());
  $("panneau-fermer-bas").addEventListener("click", () => fermerPanneau());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fermerPanneau(); });
  document.addEventListener("click", (e) => {
    const p = $("panneau");
    if (p.hidden || !e.target.isConnected || $("panneau-fen").contains(e.target)) return;
    if (e.target.closest && e.target.closest("[data-ouvre-panneau]")) return;
    fermerPanneau(false);
  });
}

function boutonDocumentation(a) {
  const d = a.documentation || {};
  const pieces = d.pieces || {};
  if (pieces.documentation || a.notice === "publiee") {
    const l = el("a", "btn b-l");
    l.append(ico("externe", 15), "Documentation");
    l.href = API + "/api/automatisations/" + encodeURIComponent(a.id) + "/documentation/documentation";
    l.target = "_blank";
    l.rel = "noopener";
    l.setAttribute("aria-label", "Documentation de " + a.nom + " (nouvel onglet)");
    l.addEventListener("click", (e) => e.stopPropagation());
    return l;
  }
  const b = bouton("btn b-l eteint");
  b.append(ico("externe", 15), "Documentation");
  b.setAttribute("aria-disabled", "true");
  b.title = "Pas encore disponible";
  b.addEventListener("click", (e) => e.stopPropagation());
  return b;
}

function sectionFiche(titre, ...enfants) {
  const s = el("section", "fi-s");
  s.append(el("h3", null, titre), ...enfants);
  return s;
}

function ficheAutomatisation(a) {
  const st = statutDe(a);
  const nom = el("h2", "fi-nom", a.nom);
  nom.id = "panneau-titre";
  const statut = el("p", "fi-st " + st);
  statut.append(pastille(a.premier_passage ? "construction" : st), a.premier_passage ? PAS_ENCORE : STATUTS[st]);
  const objectif = a.objectif ? el("p", null, a.objectif) : el("p", "discret", "Objectif à écrire dans la feuille des réglages.");
  const sys = Array.isArray(a.systemes) && a.systemes.length ? a.systemes.join(", ") : flux(a.flux);
  const quand = el("p", null, [a.jours, a.heure].filter(Boolean).join(" à ") || "Non renseigné.");
  const dernier = a.fige ? el("p", null, FIGE)
    : a.dernier ? el("p", null, `${jourCourt(a.dernier.date)} à ${heureCourte(a.dernier.heure)}`)
    : el("p", "discret", a.premier_passage ? "Premier passage le " + jourCourt(a.premier_passage) + "." : "Jamais exécutée.");
  const doc = a.documentation || {};
  const ens = doc.en_service;
  const version = ens && ens.version ? el("p", null, `Version ${ens.version}` + (ens.date ? ` · modifiée le ${dateLongue(ens.date)}` : ""))
    : el("p", "discret", "Pas encore publiée.");
  const parution = doc.parution ? el("p", null, dateLongue(doc.parution)) : el("p", "discret", "Pas encore publiée.");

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

  const actions = el("div", "r-act");
  actions.append(boutonDocumentation(a));
  return [nom,
    sectionFiche("Statut", statut),
    sectionFiche("Rôle", objectif),
    sectionFiche("Systèmes connectés", el("p", null, sys || "—")),
    sectionFiche("Planification", quand),
    sectionFiche("Dernière exécution", dernier),
    sectionFiche("Rapports produits", raps),
    sectionFiche("Version", version),
    sectionFiche("Date de parution", parution),
    sectionFiche("Une demande, un retour, une correction ?", boutonDemande({ id: a.id, nom: a.nom }, "btn dm-f", "Faire une demande")),
    ...(actions.childElementCount ? [actions] : [])];
}

function journalAutomatisation(id, d) {
  const hist = (d.passages || []).filter((x) => x.id === id);
  const inc = (d.incidents || []).filter((i) => i.id === id);
  const sec = el("section", "jx-b jx-premier");
  if (!hist.length) { sec.append(el("p", "discret", "Aucune exécution ces sept derniers jours.")); return sec; }
  if (inc.length) sec.append(el("p", "jx-depuis", `Incident ouvert depuis le ${depuisLeJ(inc[0])} : ${inc[0].passages} exécutions au même résultat.`));
  const ol = el("ol", "jx-ch");
  hist.forEach((x, n) => {
    const li = el("li");
    li.style.setProperty("--c", COULEUR_FICHE[x.resultat] || "var(--pale)");
    li.append(el("span", "jx-q", `${jourLisibleJ(x.date)} à ${heureJ(x)}`), " · ", tagPassage(x.resultat), " · ",
              el("span", "jx-m", duree(x.duree)), el("br"),
              el("span", "jx-m", n > 0 && x.detail === hist[n - 1].detail ? "même description que la veille" : (x.detail || "—")));
    ol.append(li);
  });
  sec.append(ol, el("p", "jx-code", `Code ${hist[0].version || "—"}`));
  return sec;
}

let journalPortail = null;
let ongletAuto = "fiche";
async function journalSiPermis() {
  if (!(moi && moi.onglet_journaux)) return false;
  if (journalPortail === null) {
    const { statut, donnees } = await appeler("GET", "/api/journaux");
    if (statut === 401) { sessionPerdue(); return false; }
    journalPortail = statut === 200 && donnees && Array.isArray(donnees.passages) ? donnees : false;
  }
  return journalPortail;
}

function ouvrirAutomatisation(a, onglet, d, depuis) {
  const enfants = ficheAutomatisation(a);
  for (const x of enfants) if (x.classList && x.classList.contains("fi-s")) x.classList.add("fi-2c");
  if (!d) { ouvrirPanneau("fiche", enfants, depuis); return; }
  const actions = enfants.filter((x) => x.classList && x.classList.contains("r-act"));
  const journal = sectionFiche("Journal des sept derniers jours", journalAutomatisation(String(a.id), d));
  journal.classList.add("fi-journal");
  const corps = $("panneau-corps");
  const relue = panneauMode === "fiche" && autoOuverte === String(a.id) ? corps.scrollTop : null;
  ouvrirPanneau("fiche", [...enfants.filter((x) => !actions.includes(x)), journal, ...actions], depuis);
  autoOuverte = String(a.id);
  ongletAuto = onglet === "journal" ? "journal" : "fiche";
  corps.scrollTop = relue !== null ? relue : ongletAuto === "journal"
    ? Math.max(0, journal.getBoundingClientRect().top - corps.getBoundingClientRect().top + corps.scrollTop) : 0;
}
let autoOuverte = null;

function surPlace(lien, ouvrir) {
  lien.dataset.ouvrePanneau = "1";
  lien.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    ouvrir();
  });
}
function ouvrirFicheSurPlace(lien, a) {
  surPlace(lien, () => journalSiPermis().then((d) => ouvrirAutomatisation(a, "fiche", d, lien)));
}

let autosParId = new Map();

function puceAuto(id) {
  const auto = autosParId.get(id);
  const st = auto ? statutDe(auto) : "construction";
  const p = el("a", "o-p");
  p.href = "automatisations.html?" + new URLSearchParams({ id });
  p.title = auto ? `${auto.nom} · ${flux(auto.flux)} · ${STATUTS[st].toLowerCase()}` : id;
  p.append(pastille(st), `${auto ? auto.court || id.slice(-4) : id} ${auto ? auto.nom : ""}`);
  if (auto) ouvrirFicheSurPlace(p, auto);
  return p;
}

function ficheAgent(a) {
  const nom = el("h2", "fi-nom", a.nom);
  nom.id = "panneau-titre";
  const st = el("p", "fi-st " + statutAg(a));
  st.append(pastille(statutAg(a)), a.etape === 3 ? "En service" : a.etape === 4 ? "Arrêté" : `En construction · ${etapeAg(a)}`);
  const frise = el("ol", "frise");
  ETAPES_AG.slice(0, 4).forEach((e, i) => frise.append(el("li", i <= a.etape && a.etape < 4 ? "fait" : "", e)));
  const avancement = el("div", "ag-av");
  avancement.append(a.etape === 4 ? el("p", null, "Arrêté : il ne passe pas au réel.") : frise);
  if (a.prochaine) avancement.append(el("p", "discret ag-suite", a.prochaine));
  const banc = el("p", "ag-bl");
  banc.append(el("strong", null, bancAg(a)), jaugeBanc(a),
    el("span", "discret", [a.banc.quand, a.banc.seuil ? "seuil " + a.banc.seuil : ""].filter(Boolean).join(" · ")));
  const bancB = el("div");
  bancB.append(banc);
  if (a.corriges) bancB.append(el("p", "discret", a.corriges));
  const garde = el("p", "ag-garde");
  garde.append(cadenas(14), el("span", null, a.garde));
  const blocs = [["Statut", st], ["Rôle", el("p", null, a.phrase)]];
  if (a.sert) blocs.push(["Pour qui", el("p", null, a.sert)]);
  if ((a.lit || []).length) blocs.push(["Systèmes connectés", el("p", null, a.lit.join(", "))]);
  if (a.quand) blocs.push(["Planification", el("p", null, a.quand)]);
  blocs.push(["Avancement", avancement], ["Banc d'essai", bancB], ["Garde", garde]);
  if ((a.appuie || []).length) {
    const outils = el("p", "o-l");
    outils.append(...a.appuie.map(puceAuto));
    blocs.push(["Automatisations utilisées", outils]);
  }
  if (a.ouvert) blocs.push(["Point ouvert", el("p", null, a.ouvert)]);
  if (a.depuis) blocs.push(["Date de parution", el("p", null, dateLongue(a.depuis))]);
  return [nom, ...blocs.map(([t, x]) => { const s = sectionFiche(t, x); s.classList.add("fi-2c"); return s; })];
}

function ouvrirAgentSurPlace(lien, a) { surPlace(lien, () => ouvrirPanneau("fiche", ficheAgent(a), lien)); }

function filtreAgentsIA(n, actif) {
  const a = el("a", "gb-o ia");
  a.href = actif ? "automatisations.html" : "agents.html";
  a.setAttribute("aria-pressed", String(Boolean(actif)));
  a.append("Agents IA ", el("span", null, n));
  return a;
}

function compter(autos) {
  const n = { ok: 0, panne: 0, construction: 0 };
  for (const a of autos) n[a.statut in n ? a.statut : "panne"] += 1;
  return n;
}

function statutDe(a) { return a.statut in STATUTS ? a.statut : "panne"; }

function statutSysteme(autos) {
  if (autos.some((a) => statutDe(a) === "panne")) return "panne";
  if (autos.some((a) => statutDe(a) === "ok")) return "ok";
  return "construction";
}

function parId(a, b) { return String(a.id).localeCompare(String(b.id), "fr", { numeric: true }); }

function carres(passages) {
  const h = el("span", "histo");
  for (const p of passages) {
    const classe = p.resultat === "échec" || p.resultat === "alerte" ? "panne" : "ok";
    const c = el("span", "h " + classe);
    const mot = motPassage(p.resultat);
    c.title = `${jourCourt(p.date)} · ${mot}`;
    c.append(el("span", "sr", `${jourCourt(p.date)} : ${mot}`));
    h.append(c);
  }
  return h;
}

(function anciennesAncres() {
  if (pageCourante() !== "index.html" || !/^#(accueil|rapports|automatisations|parametres|aide)\b/.test(location.hash)) return;
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch (_) { /* prise telle quelle */ }
  const [chemin, requete = ""] = h.split("?");
  const [page, sous = ""] = chemin.split("/");
  const q = new URLSearchParams(requete);
  if (page === "automatisations" && sous) q.set("id", sous);
  const cible = page === "accueil" ? "index.html" : page + ".html";
  const suite = q.toString() ? "?" + q.toString() : "";
  location.replace(cible + suite + (page === "aide" && sous ? "#" + sous : ""));
})();

const EN_COURS_RAF = ["en_file", "en_cours"];

function actualiseParEmail(cible) { return !!(cible && cible.rafraichir_par_email); }
function envoiEnAttente(cible) {
  const r = cible && cible.rafraichir;
  return actualiseParEmail(cible) && !!r && r.etat === "fait" && !r.arrete && r.envoi === "en_attente";
}
function rafraichissementOccupe(cible) {
  const r = cible.rafraichir;
  const tourne = EN_COURS_RAF.includes(r && r.etat);
  return (tourne && (!recalculParEmail(cible) || (actualiseParEmail(cible) && !r.arrete))) || envoiEnAttente(cible);
}

function montrerRafraichissement(cible, nom, date, avis, relire) {
  const e = cible.rafraichir && cible.rafraichir.etat;
  const parEmail = !!e && actualiseParEmail(cible) && !cible.rafraichir.arrete;
  if (recalculParEmail(cible) && !parEmail) return;
  const envoi = cible.rafraichir && cible.rafraichir.envoi;
  const textes = parEmail
    ? { en_file: "Actualisation et envoi en cours…", en_cours: "Actualisation et envoi en cours…",
        refuse: "Non actualisé", echec: "Actualisation en échec" }
    : { en_file: "Rafraîchissement demandé…", en_cours: "Rafraîchissement en cours…",
        refuse: "Non rafraîchi", echec: "Rafraîchissement en échec" };
  if (parEmail && e === "fait") {
    if (envoi === "en_attente") { date.append(el("span", "rf-e", textes.en_cours)); relire(); }
    else if (envoi && !["envoye", "aucun", "deja-la"].includes(envoi)) date.append(el("span", "rf-e rf-k", "Actualisé, mais l'email n'est pas parti"));
    return;
  }
  if (!textes[e]) return;
  const au = cible.rafraichir.arrete ? " (au " + dateLongue(cible.rafraichir.arrete) + ")" : "";
  const p = el("span", "rf-e" + (EN_COURS_RAF.includes(e) ? "" : " rf-k"), textes[e] + au);
  if (cible.rafraichir.motif && e === "refuse") p.append(" : " + cible.rafraichir.motif);
  else if (cible.rafraichir.motif && !EN_COURS_RAF.includes(e)) {
    const v = bouton("lien-r rf-v", "voir pourquoi");
    v.setAttribute("aria-label", "Pourquoi « " + nom + " » n'a pas été rafraîchi");
    v.addEventListener("click", (ev) => { ev.stopPropagation(); avis.textContent = `« ${nom} » : ${cible.rafraichir.motif}`; });
    p.append(" · ", v);
  }
  date.append(p);
  if (EN_COURS_RAF.includes(e)) relire();
}

function boutonRafraichir(cible, nom, chemin, date, avis, relire, titre) {
  const b = bouton("dm-b rf-b");
  const email = actualiseParEmail(cible);
  b.prepend(ico("rafraichir", 11));
  b.title = email ? "Actualiser et recevoir par email" : titre;
  b.setAttribute("aria-label", (email ? "Actualiser et recevoir par email " : "Rafraîchir ") + nom);
  const occupe = () => rafraichissementOccupe(cible);
  if (occupe()) b.setAttribute("aria-disabled", "true");
  b.addEventListener("click", async (e) => {
    e.stopPropagation();
    if (occupe()) {
      avis.textContent = "";
      return;
    }
    b.setAttribute("aria-disabled", "true");
    const { statut, donnees } = await appeler("POST", chemin);
    if (statut === 401) return sessionPerdue();
    if (statut !== 200 || !donnees) {
      b.removeAttribute("aria-disabled");
      avis.textContent = `« ${nom} » ne peut pas être rafraîchi : ${(donnees && donnees.erreur) || "service indisponible"}.`;
      return;
    }
    cible.rafraichir = donnees;
    for (const s of date.querySelectorAll(".rf-e")) s.remove();
    montrerRafraichissement(cible, nom, date, avis, relire);
    avis.textContent = !(email && !donnees.arrete) && recalculParEmail(cible)
      ? `« ${nom} » est en cours de calcul à une autre date ; réessayez dans quelques minutes.` : "";
  });
  return b;
}

const MOIS_LONGS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre",
                    "novembre", "décembre"];

function dateLongue(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return String(iso || "");
  const j = Number(m[3]);
  return (j === 1 ? "1er" : j) + " " + MOIS_LONGS[Number(m[2]) - 1] + " " + m[1];
}

function aujourdhuiParis() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
}

function borneArrete(cible) {
  const borne = cible && (cible.arrete_max || (cible.arrete_au_choix && cible.arrete_au_choix.arrete_max));
  if (borne !== "veille") return aujourdhuiParis();
  const [a, m, j] = aujourdhuiParis().split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, j - 1)).toISOString().slice(0, 10);
}

function recalculParEmail(cible) {
  return !!(cible && (cible.arrete_par_email || (cible.arrete_au_choix && cible.arrete_au_choix.par_email)));
}

function boutonArrete(cible, nom, chemin, date, avis, relire) {
  const b = bouton("dm-b rf-b");
  b.prepend(ico("calendrier", 15));
  const email = recalculParEmail(cible);
  b.title = email ? "Recevoir ce rapport à une autre date, par email" : "Recalculer à une date";
  b.setAttribute("aria-label", (email ? "Recevoir « " + nom + " » à une autre date" : "Recalculer « " + nom + " » à une date"));
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (EN_COURS_RAF.includes(cible.rafraichir && cible.rafraichir.etat)) {
      avis.textContent = email ? `« ${nom} » est déjà en cours de calcul ; réessayez dans quelques minutes.`
        : `« ${nom} » est déjà en cours de rafraîchissement.`;
      return;
    }
    (email ? ouvrirArreteEmail : ouvrirArrete)(cible, nom, chemin, date, avis, relire, b);
  });
  return b;
}

const DELAI_RECALCUL = "Délai de traitement : entre 1 et 10 minutes.";

function ouvrirArreteEmail(cible, nom, chemin, date, avis, relire, depuis) {
  fermerDemande();
  const voile = el("div", "doc-voile");
  voile.setAttribute("role", "dialog");
  voile.setAttribute("aria-modal", "true");
  voile.setAttribute("aria-labelledby", "ar-titre");
  const fen = el("form", "doc-fen dm");
  fen.noValidate = true;
  const x = boutonCroix("doc-x", 18);
  x.setAttribute("aria-label", "Fermer");
  x.addEventListener("click", fermerDemande);
  const titre = el("h2", null, "Recevoir à une autre date");
  titre.id = "ar-titre";
  const sur = el("p", "dm-sur ar-nom", nom);
  const champ = el("input", "champ");
  champ.type = "date";
  champ.id = "ar-date";
  champ.min = "2020-01-01";
  champ.max = borneArrete(cible);
  champ.required = true;
  const lab = el("label", "dm-lab", "Date d'arrêté");
  lab.htmlFor = "ar-date";
  const delai = el("p", "ar-delai");
  delai.append(ico("envois", 14), DELAI_RECALCUL);
  const pied = el("div", "dm-pied");
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Recevoir par email");
  envoyer.type = "submit";
  pied.append(message, envoyer);
  fen.append(x, titre, sur, lab, champ, delai, pied);
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    const jour = champ.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) {
      message.className = "message erreur";
      message.textContent = "Choisissez une date d'arrêté.";
      champ.focus();
      return;
    }
    if (jour > champ.max || jour < champ.min) {
      message.className = "message erreur";
      message.textContent = "Choisissez une date entre le 1er janvier 2020 et aujourd'hui.";
      champ.focus();
      return;
    }
    envoyer.disabled = true;
    message.className = "message";
    message.textContent = "Envoi…";
    const r = await appeler("POST", chemin, { arrete: jour });
    if (r.statut === 401) return sessionPerdue();
    if (r.statut !== 200 || !r.donnees) {
      envoyer.disabled = false;
      message.className = "message erreur";
      message.textContent = (r.donnees && r.donnees.erreur) ? `Demande impossible : ${r.donnees.erreur}.`
        : "Demande impossible pour l'instant. Réessayez dans quelques minutes.";
      return;
    }
    cible.rafraichir = r.donnees;
    const fait = el("p", "dm-ok ar-fait");
    fait.append(ico("succes", 18), `Le classeur au ${dateLongue(jour)} vous arrive par email dans quelques minutes.`);
    const fin = el("div", "dm-pied");
    const fermer = bouton("btn btn-s", "Fermer");
    fermer.type = "button";
    fermer.addEventListener("click", fermerDemande);
    fin.append(el("p", "message"), fermer);
    fen.replaceChildren(x, titre, sur, fait, fin);
    fermer.focus();
  });
  voile.append(fen);
  voile.addEventListener("click", (e) => {
    e.stopPropagation();
  });
  document.body.append(voile);
  fenetreDemande = { voile, depuis };
  champ.focus();
}

function ouvrirArrete(cible, nom, chemin, date, avis, relire, depuis) {
  fermerDemande();
  const voile = el("div", "doc-voile");
  voile.setAttribute("role", "dialog");
  voile.setAttribute("aria-modal", "true");
  voile.setAttribute("aria-labelledby", "ar-titre");
  const fen = el("form", "doc-fen dm");
  fen.noValidate = true;
  const x = boutonCroix("doc-x", 18);
  x.setAttribute("aria-label", "Fermer");
  x.addEventListener("click", fermerDemande);
  const titre = el("h2", null, "Recalculer à une date");
  titre.id = "ar-titre";
  const sur = el("p", "dm-sur", `Rapport « ${nom} »`);
  const explication = el("p", "dm-sur", "Le rapport du matin ne change pas. Un second classeur, « " + nom
    + " à date choisie », est recalculé à la date d'arrêté que vous choisissez ; il remplace celui demandé plus tôt dans la journée.");
  const champ = el("input", "champ");
  champ.type = "date";
  champ.id = "ar-date";
  champ.min = "2020-01-01";
  champ.max = borneArrete(cible);
  champ.required = true;
  const lab = el("label", "dm-lab", "Date d'arrêté");
  lab.htmlFor = "ar-date";
  const pied = el("div", "dm-pied");
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Recalculer");
  envoyer.type = "submit";
  pied.append(message, envoyer);
  fen.append(x, titre, sur, explication, lab, champ, pied);
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    const jour = champ.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(jour)) {
      message.className = "message erreur";
      message.textContent = "Choisissez une date d'arrêté.";
      champ.focus();
      return;
    }
    if (jour > champ.max || jour < champ.min) {
      message.className = "message erreur";
      message.textContent = "Choisissez une date entre le 1er janvier 2020 et aujourd'hui.";
      champ.focus();
      return;
    }
    envoyer.disabled = true;
    message.className = "message";
    message.textContent = "Envoi…";
    const r = await appeler("POST", chemin, { arrete: jour });
    if (r.statut === 401) return sessionPerdue();
    if (r.statut !== 200 || !r.donnees) {
      envoyer.disabled = false;
      message.className = "message erreur";
      message.textContent = (r.donnees && r.donnees.erreur) ? `Recalcul impossible : ${r.donnees.erreur}.`
        : "Recalcul impossible pour l'instant. Réessayez dans quelques minutes.";
      return;
    }
    cible.rafraichir = r.donnees;
    for (const s of date.querySelectorAll(".rf-e")) s.remove();
    montrerRafraichissement(cible, nom, date, avis, relire);
    fen.replaceChildren(x, titre, sur, el("p", "dm-ok", `Le recalcul au ${dateLongue(jour)} est demandé. `
      + `Le classeur « ${nom} à date choisie » apparaît dans la liste dans quelques minutes.`));
    x.focus();
  });
  voile.append(fen);
  voile.addEventListener("click", (e) => {
    e.stopPropagation();
  });
  document.body.append(voile);
  fenetreDemande = { voile, depuis };
  champ.focus();
}

const NATURES_DEMANDE = [["demande", "Une demande"], ["retour", "Un retour"], ["correction", "Une correction"]];
const TEXTE_DEMANDE_MAX = 4000;

function borner(zone, message) {
  zone.maxLength = TEXTE_DEMANDE_MAX;
  zone.addEventListener("input", () => {
    if (zone.value.length >= TEXTE_DEMANDE_MAX) {
      message.className = "message erreur";
      message.textContent = `Votre message atteint ${TEXTE_DEMANDE_MAX.toLocaleString("fr-FR")} caractères, le maximum : ce qui dépasse n'est pas gardé.`;
      message.dataset.borne = "1";
    } else if (message.dataset.borne) {
      delete message.dataset.borne;
      message.className = "message";
      message.textContent = "";
    }
  });
}
let fenetreDemande = null;
const BROUILLONS = new Map();

function fermerDemande() {
  if (!fenetreDemande) return;
  const { voile, depuis } = fenetreDemande;
  fenetreDemande = null;
  voile.remove();
  if (depuis && document.contains(depuis)) depuis.focus();
}

function boutonAcces(cible, avis) {
  const quoi = cible.rapport ? `au rapport « ${cible.rapport} »`
    : cible.application ? `à l'application « ${cible.application} »` : `à l'automatisation « ${cible.nom} »`;
  const b = bouton("btn btn-s acces-b");
  b.append(ico("cadenas", 14), "Demander l'accès");
  b.setAttribute("aria-label", "Demander l'accès " + quoi);
  b.addEventListener("click", async (e) => {
    e.stopPropagation();
    b.disabled = true;
    const r = await appeler("POST", "/api/demandes", { id: cible.id, rapport: cible.rapport || "", nature: "demande",
                                                         depuis: "acces", texte: `Demande d'accès ${quoi}.` });
    if (r.statut === 200) {
      b.replaceWith(el("span", "acces-ok", "Demande envoyée"));
      if (avis) avis.textContent = `Demande d'accès ${quoi} envoyée : l'équipe 88Systems la traite.`;
      return;
    }
    b.disabled = false;
    if (r.statut === 401) { sessionPerdue(); return; }
    const lecture = r.statut === 403 && moi && moi.comme;
    const texte = lecture ? "Lecture seule : vous voyez le portail comme un autre utilisateur ; revenez à vous pour demander un accès."
                          : "Demande impossible pour l'instant. Réessayez dans quelques minutes.";
    if (avis) avis.textContent = texte; else b.title = texte;
  });
  return b;
}

function boutonDemande(cible, classe, texte) {
  const b = bouton(classe, texte);
  b.prepend(ico("bulle", 15));
  b.setAttribute("aria-label", "Faire une demande sur " + (cible.rapport || cible.nom));
  b.title = "Faire une demande";
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    ouvrirDemande(cible, b);
  });
  return b;
}

function avisDemande(titre, donnees) {
  titre.textContent = "Merci, votre demande est enregistrée";
  const numero = donnees && donnees.numero;
  const pas = el("ol", "dm-pas");
  for (const [mot, etat] of [["Enregistrée", "pas-fait"], ["Analyse", "pas-ici"], ["Réponse par email", null]]) pas.append(el("li", etat, mot));
  return [el("p", "dm-ok dm-num", numero ? `Demande n°\u00a0${numero}` : "Votre demande est transmise."), pas,
          el("p", "dm-txt", "L’équipe 88Systems est en train d’analyser votre demande et vous fera un retour sous peu.")];
}

function ouvrirDemande(cible, depuis) {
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
  const titre = el("h2", null, "Faire une demande");
  titre.id = "dm-titre";
  const sur = el("p", "dm-sur", cible.rapport ? `Rapport « ${cible.rapport} »` : `Automatisation « ${cible.nom} »`);
  const choix = el("div", "dm-n");
  choix.setAttribute("role", "radiogroup");
  choix.setAttribute("aria-label", "Nature");
  for (const [cle, mot] of NATURES_DEMANDE) {
    const l = el("label");
    const r = el("input");
    r.type = "radio";
    r.name = "nature";
    r.value = cle;
    r.checked = cle === "demande";
    l.append(r, mot);
    choix.append(l);
  }
  const zone = el("textarea", "dm-t");
  zone.rows = 6;
  zone.placeholder = "Décrivez votre demande : ce que vous voyez, ce que vous attendez.";
  zone.setAttribute("aria-label", "Votre message");
  const pied = el("div", "dm-pied");
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Envoyer");
  envoyer.type = "submit";
  pied.append(message, envoyer);
  borner(zone, message);
  zone.id = "dm-zone";
  const cleB = "demande|" + cible.id + "|" + (cible.rapport || "");
  const garde = BROUILLONS.get(cleB);
  if (garde) {
    zone.value = garde.texte;
    for (const i of choix.querySelectorAll("input")) i.checked = i.value === garde.nature;
  }
  fen.addEventListener("input", () => BROUILLONS.set(cleB, { texte: zone.value,
    nature: (fen.querySelector("input[name=nature]:checked") || {}).value || "demande" }));
  const labZone = el("label", "dm-lab", "Votre message");
  labZone.htmlFor = "dm-zone";
  fen.append(x, titre, sur, el("p", "dm-lab", "Nature"), choix, labZone, zone, pied);
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texte = zone.value.trim();
    if (!texte) {
      message.className = "message erreur";
      message.textContent = "Écrivez votre message avant d'envoyer.";
      zone.focus();
      return;
    }
    envoyer.disabled = true;
    message.className = "message";
    message.textContent = "Envoi…";
    const nature = (fen.querySelector("input[name=nature]:checked") || {}).value || "demande";
    const r = await appeler("POST", "/api/demandes", { id: cible.id, rapport: cible.rapport || "", nature, texte });
    if (r.statut === 200) {
      BROUILLONS.delete(cleB);
      fen.replaceChildren(x, titre, sur, ...avisDemande(titre, r.donnees));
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
  zone.focus();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && fenetreDemande && !fenetreDemande.voile.querySelector(".dd-p:not([hidden])")) {
    e.stopImmediatePropagation();
    fermerDemande();
  }
}, true);

const RESULTAT = { ok: ["Réussi", "t-vert"], "écarts": ["Écarts trouvés", "t-ferme"], alerte: ["Alerte", "t-ambre"],
                   "à voir": ["À voir", "t-ambre"], "échec": ["Échec", "t-rouge"],
                   "base de test": ["Base test", "t-ferme"] };

const tagPassage = (r) => { const [mot, c] = RESULTAT[r] || [r, "t-ferme"]; return el("span", "tag " + c, mot); };
function jourLisibleJ(iso) {
  const d = new Date(iso + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const t = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const duree = (s) => {
  if (s === "" || s == null || Number.isNaN(Number(s))) return "—";
  const n = Math.round(Number(s));
  return n < 60 ? `${n} s` : `${Math.floor(n / 60)} min ${String(n % 60).padStart(2, "0")}`;
};

const COULEUR_FICHE = { "échec": "var(--rouge)", alerte: "var(--ambre)", "à voir": "var(--ambre)", ok: "var(--vert)" };
let faitsAutos = null;
async function faitsDe(id) {
  if (!faitsAutos) {
    const { statut, donnees } = await appeler("GET", "/api/automatisations");
    if (statut === 401) { sessionPerdue(); return {}; }
    faitsAutos = (statut === 200 && donnees && Array.isArray(donnees.automatisations)) ? donnees.automatisations : null;
  }
  return (faitsAutos || []).find((a) => a.id === id) || {};
}
const heureJ = (p) => (p.heure || "").slice(0, 5);
function depuisLeJ(i) {
  const [j, h] = String(i.ouvert || "").split(" ");
  return `${jourLisibleJ(j).toLowerCase()} à ${(h || "").slice(0, 5)}`;
}

async function ouvrirPassage(p, d, depuis) {
  const a = await faitsDe(p.id);
  ouvrirAutomatisation(a.id ? a : { id: p.id, nom: p.nom, statut: "ok" }, "journal", d, depuis);
}

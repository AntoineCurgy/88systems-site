"use strict";

const deplie = { autos: false, agents: false };
const motDepli = (cle) => deplie[cle] ? "Cliquer pour replier" : "Cliquer pour plus de détails";

function montrer(cle) {
  for (const k of Object.keys(deplie)) {
    deplie[k] = k === cle;
    const b = document.getElementById("ac-c-" + k), d = document.getElementById("ac-d-" + k);
    if (b) { b.setAttribute("aria-expanded", String(deplie[k])); b.querySelector(".ac-plus").textContent = motDepli(k); }
    if (d) d.hidden = !deplie[k];
  }
}
document.addEventListener("click", (e) => { if (!e.target.closest(".ac-j, .ac-d, .fen-voile")) montrer(null); }, true);
document.addEventListener("keydown", (e) => {
  const ouvert = Object.keys(deplie).find((k) => deplie[k]);
  if (e.key !== "Escape" || !ouvert || !document.getElementById("panneau").hidden) return;
  montrer(null);
  document.getElementById("ac-c-" + ouvert).focus();
}, true);

function jumeau(cle, anneau, sur, titre, sous) {
  const c = bouton("ke ac-j");
  c.setAttribute("aria-expanded", String(deplie[cle]));
  c.setAttribute("aria-controls", "ac-d-" + cle);
  const t = el("span", "ke-t");
  t.append(el("span", "ac-sur", sur), el("span", "ke-titre", titre), el("span", "ke-s", sous), el("span", "ac-plus", motDepli(cle)));
  c.append(anneau, t);
  c.id = "ac-c-" + cle;
  c.addEventListener("click", () => montrer(deplie[cle] ? null : cle));
  return c;
}

function depli(cle, titre, legende, grille) {
  const s = el("section", "carte ac-d");
  s.id = "ac-d-" + cle;
  s.hidden = !deplie[cle];
  s.setAttribute("aria-label", titre);
  const ch = el("div", "c-h");
  ch.append(el("h2", null, titre), ...(legende ? [legende] : []));
  s.append(ch, grille);
  return s;
}

function etapes(agents) {
  const k = (e) => agents.filter((a) => a.etape === e).length;
  return [[3, "en service"], [2, "en recette"], [1, "en essai"], [4, "arrêté"]]
    .map(([e, m]) => [k(e), e === 4 && k(e) > 1 ? "arrêtés" : m, e]).filter((x) => x[0]);
}

function carteAutos(autos) {
  const n = compter(autos), s = n.ok + n.panne, t = autos.length || 1;
  const a = el("div", "ke-anneau trois"); a.setAttribute("aria-hidden", "true");
  a.style.setProperty("--o", String(n.ok / t * 100)); a.style.setProperty("--q", String(s / t * 100));
  const c = el("span"); c.append(el("strong", null, s)); a.append(c);
  return jumeau("autos", a, "Automatisations", "En service",
    [n.panne ? "dont " + pluriel(n.panne, "interrompue", "interrompues") : "", n.construction ? n.construction + " en construction" : ""].filter(Boolean).join(" · "));
}

function carteAgents(agents) {
  const b = el("div", "ag-barre"); b.setAttribute("aria-hidden", "true");
  for (const [k, , e] of etapes(agents)) { const x = el("span", "e" + e); x.style.flexGrow = String(k); b.append(x); }
  if (!agents.length) return jumeau("agents", b, "Agents IA", "Aucun agent IA publié", "");
  return jumeau("agents", b, "Agents IA", pluriel(agents.length, "agent publié", "agents publiés"), etapes(agents).map(([k, m]) => k + " " + m).join(" · "));
}

function caseAuto(a) {
  const st = statutDe(a);
  const li = el("li");
  const lien = el("a", "case " + st);
  lien.href = "automatisations.html?" + new URLSearchParams({ id: String(a.id) });
  const quand = a.fige ? ` · ${FIGE}` : a.dernier ? ` · ${jourCourt(a.dernier.date)} à ${heureCourte(a.dernier.heure)}` : "";
  lien.title = `${flux(a.flux)} · ${a.nom} · ${STATUTS[st]}${quand}`;
  const pt = el("span", "pt");
  pt.setAttribute("aria-hidden", "true");
  const num = el("span", null, a.court || String(a.id).slice(-2));
  num.setAttribute("aria-hidden", "true");
  lien.append(pt, num, el("span", "sr", `${a.court || a.id} · ${a.nom} · ${flux(a.flux)} : ${STATUTS[st]}`));
  ouvrirFicheSurPlace(lien, a);
  li.append(lien);
  return li;
}

function etatAgent(a) {
  if (a.etape === 4) return "arrete";
  if (a.etape !== 2 && a.etape !== 3) return "construction";
  const propres = [autosParId.get(String(a.id))].filter(Boolean);
  const vus = (propres.length ? propres : (a.appuie || []).map((x) => autosParId.get(String(x.id || x))).filter(Boolean)).map(statutDe);
  return vus.includes("panne") ? "panne" : "ok";
}
const LEGENDE_AGENTS = [["ok", "fonctionnel"], ["panne", "interrompu"], ["construction", "en construction"], ["arrete", "arrêté"]];
function caseAgent(a) {
  const st = etatAgent(a);
  const li = el("li");
  const lien = el("a", "case " + st + " ag-case" + (a.etape === 4 ? " ia-arrete" : ""));
  lien.href = "agents.html?" + new URLSearchParams({ id: a.id });
  lien.title = `Agent IA · ${a.nom} · ${etapeAg(a)} · banc ${bancAg(a)}`;
  const pt = el("span", "pt");
  pt.setAttribute("aria-hidden", "true");
  const num = el("span", null, "IA" + a.court);
  num.setAttribute("aria-hidden", "true");
  lien.append(pt, num, el("span", "sr", `Agent IA ${a.court} · ${a.nom} : ${etapeAg(a)}`));
  ouvrirAgentSurPlace(lien, a);
  li.append(lien);
  return li;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const CF_L = 960, CF_H = 420;
const CF_COUL = { ok: "var(--vert)", partiel: "var(--ambre)", panne: "var(--rouge)", construction: "var(--pale)" };
const CF_ACCES = /illisible|injoignable|indisponible|unavailable|ne r[ée]pond pas|timed? ?out|d[ée]lai d[ée]pass[ée]|connexion|connection|refus[ée]? d'acc[eè]s|http error|http \d{3}/i;
let VUE_CARTE = 0;
const sansAccents = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function injoignable(a, nom) {
  const d = (a.dernier && a.dernier.detail) || "";
  if (statutDe(a) !== "panne" || !CF_ACCES.test(d)) return false;
  const n = sansAccents(nom).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^a-z0-9])" + n + "([^a-z0-9]|$)").test(sansAccents(d));
}
function statutNoeud(autos, nom) {
  if (autos.some((a) => injoignable(a, nom))) return "panne";
  return autos.some((a) => statutDe(a) !== "construction") ? "ok" : "construction";
}
const CARTE_FLUX = {"masquer": ["Outlook", "Google Sheets"], "centre": "Yardi", "noms": {"Courriel": "Emails", "Classeurs des directeurs de travaux": "Classeurs DT", "Annuaire de l'État": "Annuaire État", "Banque Palatine": "Palatine"}, "outils": true};
const CF_MASQUES = new Set(CARTE_FLUX.masquer || []);
const cfNom = (s) => (CARTE_FLUX.noms && CARTE_FLUX.noms[s]) || s;

function sv(tag, attrs, parent) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, String(v));
  if (parent) parent.append(e);
  return e;
}

function grapheFlux(autosD) {
  const noeuds = new Map(), liens = new Map(), globaux = [];
  const noeud = (s) => { if (!noeuds.has(s)) noeuds.set(s, { nom: s, autos: [], voisins: new Set() }); return noeuds.get(s); };
  for (const s of autosD.systemes || []) if (!CF_MASQUES.has(s)) noeud(s);
  for (const a of autosD.automatisations) {
    const f = a.flux || "";
    if (f.toLowerCase().startsWith("tous")) { globaux.push(a); continue; }
    const tousSys = Array.isArray(a.systemes) ? a.systemes : [];
    const sys = tousSys.filter((s) => !CF_MASQUES.has(s));
    sys.forEach((s) => noeud(s).autos.push(a));
    if (sys.length < 2 || sys.length < tousSys.length) continue;
    const [x, y] = sys;
    const cle = [x, y].sort().join("|");
    if (!liens.has(cle)) liens.set(cle, { a: x, b: y, autos: [], dirige: new Set(), controle: false });
    const l = liens.get(cle);
    l.autos.push(a);
    if (f.includes("<>")) l.controle = true; else l.dirige.add(x + ">" + y);
    noeud(x).voisins.add(y); noeud(y).voisins.add(x);
  }
  for (const l of liens.values()) l.statut = statutSysteme(l.autos);
  for (const n of noeuds.values()) n.statut = n.autos.length ? statutNoeud(n.autos, n.nom) : "construction";
  return { noeuds: [...noeuds.values()], liens: [...liens.values()], globaux };
}

const cfLargeur = (n) => Math.round(cfNom(n.nom).length * (n.grand ? 8.6 : 7.8) + (n.grand ? 44 : 38));
const cfHauteur = (n) => n.grand ? 38 : 30;

function cfBord(n, vx, vy) {
  const dx = vx - n.x, dy = vy - n.y, w = cfLargeur(n) / 2 + 3, h = cfHauteur(n) / 2 + 3;
  const k = Math.min(dx ? w / Math.abs(dx) : Infinity, dy ? h / Math.abs(dy) : Infinity, 1);
  return { x: n.x + dx * k, y: n.y + dy * k };
}

function cfOrdre(noeuds) {
  const reste = [...noeuds].sort((p, q) => q.voisins.size - p.voisins.size || p.nom.localeCompare(q.nom));
  const ordre = reste.length ? [reste.shift()] : [];
  while (reste.length) {
    const i = Math.max(0, reste.findIndex((n) => ordre[ordre.length - 1].voisins.has(n.nom)));
    ordre.push(reste.splice(i, 1)[0]);
  }
  return ordre;
}

function cfPlacer(g) {
  const centre = g.noeuds.find((n) => n.nom === CARTE_FLUX.centre)
    || [...g.noeuds].sort((p, q) => q.voisins.size - p.voisins.size || p.nom.localeCompare(q.nom))[0];
  const autres = cfOrdre(g.noeuds.filter((n) => n !== centre));
  if (centre) Object.assign(centre, { x: CF_L / 2, y: CF_H / 2, grand: true });
  autres.forEach((n, i) => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / autres.length;
    Object.assign(n, { x: CF_L / 2 + 390 * Math.cos(t), y: CF_H / 2 + 165 * Math.sin(t), grand: false });
  });
  return centre;
}

function cfChemin(A, B, droit) {
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const c = droit ? null : { x: mx + (CF_L / 2 - mx) * 0.55, y: my + (CF_H / 2 - my) * 0.55 };
  const a = cfBord(A, (c || B).x, (c || B).y), b = cfBord(B, (c || A).x, (c || A).y);
  return c ? `M${a.x},${a.y} C${c.x},${c.y} ${c.x},${c.y} ${b.x},${b.y}` : `M${a.x},${a.y} L${b.x},${b.y}`;
}

function cfDetail(titre, autos, cible, agents = [], lienListe = "") {
  const ul = el("ul", "cf-dl");
  for (const a of agents) {
    const lien = el("a", "cf-ia");
    lien.href = "agents.html?" + new URLSearchParams({ id: String(a.id) });
    const pt = el("span", "pt");
    pt.setAttribute("aria-hidden", "true");
    lien.append(pt, el("span", "cf-num", "IA" + a.court), el("span", null, a.nom), el("span", "cf-fl", etapeAg(a)));
    ouvrirAgentSurPlace(lien, a);
    const li = el("li");
    li.append(lien);
    ul.append(li);
  }
  for (const a of [...autos].sort(parId)) {
    const lien = el("a");
    lien.href = "automatisations.html?" + new URLSearchParams({ id: String(a.id) });
    lien.append(pastille(statutDe(a)), el("span", "cf-num", a.court || a.id), el("span", null, a.nom), el("span", "cf-fl", flux(a.flux)));
    ouvrirFicheSurPlace(lien, a);
    const li = el("li");
    li.append(lien);
    ul.append(li);
  }
  cible.replaceChildren(el("p", "cf-dt", titre), ul);
  if (lienListe) {
    const tout = el("a", "cf-tout", "Voir dans Documentation");
    tout.href = lienListe;
    cible.append(tout);
  }
}

const CF_AIDE = "Cliquez sur un élément de la carte pour voir ses automatisations et agents IA.";

function iaPlace(a) {
  const p = a && a.place;
  if (!p || typeof p !== "object" || a.etape === 4) return null;
  if (p.type === "systeme" && typeof p.systeme === "string") return { type: "systeme", sys: p.systeme };
  if (p.type === "toutes") return { type: "toutes" };
  return null;
}

function iaTitre(a) { return `Agent IA ${a.court} · ${a.nom} · ${etapeAg(a)}`; }

function iaPilule(g, x, y, texte, titre) {
  const w = 8 + texte.length * 6.2, s = sv("g", {}, g);
  sv("rect", { x: x - w / 2, y: y - 8, width: w, height: 16, rx: 8, class: "ia-pil" }, s);
  sv("text", { x, y: y + 3.4, class: "ia-pil-t" }, s).textContent = texte;
  sv("title", {}, s).textContent = titre;
}

function iaDessin(svg, parNom, agents, choisir) {
  const fond = sv("g", { class: "ia-fond" }), haut = sv("g", { class: "ia-agents" }), parSys = new Map();
  for (const a of agents) {
    const p = iaPlace(a);
    if (!p) continue;
    if (p.type === "systeme" && parNom.has(p.sys)) {
      if (!parSys.has(p.sys)) parSys.set(p.sys, []);
      parSys.get(p.sys).push(a);
    }
  }
  for (const [s, liste] of parSys) {
    const n = parNom.get(s), w = cfLargeur(n), h = cfHauteur(n);
    sv("rect", { x: n.x - w / 2 - 9, y: n.y - h / 2 - 9, width: w + 18, height: h + 18, rx: h / 2 + 9, class: "ia-lueur" }, fond);
    iaPilule(haut, n.x, n.y + h / 2 + 15, liste.map((a) => "IA" + a.court).join(" · "), liste.map(iaTitre).join("\n"));
    if (choisir) choisir(haut.lastElementChild, n.montrer);
  }
  svg.insertBefore(fond, svg.children[1]);
  svg.append(haut);
}

function cfDessin(g, detail, agents) {
  const centre = cfPlacer(g);
  const svg = sv("svg", { viewBox: `0 0 ${CF_L} ${CF_H}`, role: "img", "aria-label": "Les systèmes et leurs échanges, avec leur statut" });
  const defs = sv("defs", {}, svg);
  for (const [s, c] of Object.entries(CF_COUL)) {
    const m = sv("marker", { id: "cf-" + s, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    sv("path", { d: "M0,1 L9,5 L0,9 z", style: `fill:${c}` }, m);
  }
  const parNom = new Map(g.noeuds.map((n) => [n.nom, n]));
  const couchL = sv("g", {}, svg), couchN = sv("g", {}, svg);
  const focus = (els) => {
    svg.classList.toggle("focus", Boolean(els));
    svg.querySelectorAll(".on").forEach((e) => e.classList.remove("on"));
    (els || []).forEach((e) => e.classList.add("on"));
  };
  const annuler = () => { focus(null); detail.replaceChildren(el("p", "cf-aide", CF_AIDE)); };
  const choisir = (cible, f) => {
    cible.setAttribute("tabindex", "0");
    cible.setAttribute("role", "button");
    cible.addEventListener("click", (e) => { e.stopPropagation(); f(); });
    cible.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } });
  };
  svg.addEventListener("click", annuler);
  sortirDehors(svg, annuler);
  svg.addEventListener("keydown", (e) => { if (e.key === "Escape") annuler(); });
  const agentsDe = (nom) => (agents || []).filter((x) => { const p = iaPlace(x); return p && p.type === "systeme" && p.sys === nom; });
  for (const l of g.liens) {
    const A = parNom.get(l.a), B = parNom.get(l.b);
    const dir = l.dirige.size === 1 && !l.controle ? [...l.dirige][0] : null;
    const [D, F] = dir && dir.startsWith(l.b + ">") ? [B, A] : [A, B];
    const seul = l.controle && !l.dirige.size;
    const d = cfChemin(D, F, D === centre || F === centre);
    const p = sv("path", { d, class: "cf-e" + (seul ? " ctl" : ""), style: `stroke:${CF_COUL[l.statut]};stroke-width:${Math.min(1.6 + l.autos.length * 0.7, 7)}` }, couchL);
    if (dir) p.setAttribute("marker-end", `url(#cf-${l.statut})`);
    const zone = sv("path", { d, class: "cf-z" }, couchL);
    const titre = `${cfNom(D.nom)} ${seul ? "↔" : dir ? "→" : "⇄"} ${cfNom(F.nom)} · ${pluriel(l.autos.length, "automatisation", "automatisations")}`;
    sv("title", {}, zone).textContent = titre;
    l.el = p;
    choisir(zone, () => { focus([p, A.el, B.el]); cfDetail(titre, l.autos, detail); });
  }
  for (const n of g.noeuds) {
    const w = cfLargeur(n), h = cfHauteur(n);
    const a = sv("g", { class: "cf-n" }, couchN);
    sv("rect", { x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: h / 2, style: `stroke:${CF_COUL[n.statut]}` }, a);
    sv("circle", { cx: n.x - w / 2 + 14, cy: n.y, r: 4, style: `fill:${CF_COUL[n.statut]}` }, a);
    sv("text", { x: n.x + 8, y: n.y + 4.5, "text-anchor": "middle", class: n.grand ? "g" : "" }, a).textContent = cfNom(n.nom);
    sv("title", {}, a).textContent = `${cfNom(n.nom)} · ${pluriel(n.autos.length, "automatisation", "automatisations")}`;
    n.el = a;
    n.montrer = () => {
      const liens = g.liens.filter((l) => l.a === n.nom || l.b === n.nom);
      const ags = agentsDe(n.nom);
      focus([a, ...liens.map((l) => l.el), ...[...n.voisins].map((v) => parNom.get(v).el)]);
      cfDetail(`${cfNom(n.nom)} · ${pluriel(n.autos.length, "automatisation", "automatisations")}` +
        (ags.length ? ` · ${pluriel(ags.length, "agent IA", "agents IA")}` : ""), n.autos, detail, ags,
        "automatisations.html?" + new URLSearchParams({ sys: n.nom }));
    };
    choisir(a, n.montrer);
  }
  return svg;
}

function carteDesFlux(autosD, agents) {
  const g = grapheFlux(autosD);
  const sec = el("section", "carte cf");
  sec.setAttribute("aria-labelledby", "titre-cf");
  const ch = el("div", "c-h");
  const h2 = el("h2", null, "Carte des flux");
  h2.id = "titre-cf";
  const leg = el("p", "legende");
  for (const [s, texte] of [["ok", "fonctionnel"], ["panne", "injoignable ou en échec"], ["construction", "en construction"]]) {
    const x = el("span");
    x.append(pastille(s), texte);
    leg.append(x);
  }
  for (const [c, texte] of [["", "flux"], [" ctl", "contrôle"]]) {
    const x = el("span", "cf-lg");
    x.append(el("i", "cf-tr" + c), texte);
    leg.append(x);
  }
  ch.append(h2, leg);
  if (!g.noeuds.length) {
    sec.append(ch, el("p", "cf-sous", "Aucun système n'est encore relié par une automatisation."));
    return sec;
  }
  const detail = el("div", "cf-d");
  detail.append(el("p", "cf-aide", CF_AIDE));
  const corps = el("div", "cf-corps");
  corps.append(cfDessin(g, detail, agents), detail);
  sec.append(ch, corps);
  return sec;
}

let ECO_OUTILS = null;
function ecoDesFlux(autosD, agents) {
  const g = grapheFlux(autosD), centre = cfPlacer(g);
  if (!centre) return null;
  const outils = [centre.nom, ...cfOrdre(g.noeuds.filter((n) => n !== centre)).map((n) => n.nom)];
  const liaisons = g.liens.map((l) => ({ a: l.a, b: l.b, sens: l.controle ? "↔" : l.dirige.has(l.b + ">" + l.a) && !l.dirige.has(l.a + ">" + l.b) ? "←" : "→",
    existant: "", autos: l.autos.filter((a) => statutDe(a) !== "construction"),
    a_venir: l.autos.filter((a) => statutDe(a) === "construction").map((a) => ({ quoi: a.nom, automatisations: [a.id] })) }));
  const propres = new Map();
  for (const n of g.noeuds) {
    const relies = new Set(g.liens.filter((l) => l.a === n.nom || l.b === n.nom).flatMap((l) => l.autos.map((a) => a.id)));
    const as = n.autos.filter((a) => !relies.has(a.id) && statutDe(a) !== "construction");
    const ia = (agents || []).filter((a) => { const p = iaPlace(a); return p && p.type === "systeme" && p.sys === n.nom; });
    if (as.length || ia.length) propres.set(n.nom, { autos: as, agents: ia });
  }
  return { outils, liaisons, parFlux: true, propres };
}

function outilsOrdonnes(eco) {
  const c0 = [eco.centre, CARTE_FLUX.centre].find((c) => c && eco.outils.includes(c)) || eco.outils[0];
  const reste = eco.outils.filter((o) => o !== c0), ordre = (eco.ordre || []).filter((o) => reste.includes(o));
  return c0 === undefined ? [] : [c0, ...ordre, ...reste.filter((o) => !ordre.includes(o))];
}

function carteDesOutils(eco, autosD) {
  eco = { ...eco, outils: outilsOrdonnes(eco) };
  const nb = eco.outils.length - 1, grande = nb >= 15, tres = nb > 25;
  const RX = tres ? 430 : grande ? 440 : 390, RY = tres ? 330 : grande ? 255 : 165;
  const L = CF_L, H = tres ? 740 : grande ? 600 : CF_H, N = new Map(), norme = (x) => sansAccents(x).replace(/[^a-z0-9]/g, "");
  eco.outils.forEach((o, i) => {
    if (i === 0) { N.set(o, { nom: o, grand: true, x: L / 2, y: H / 2 }); return; }
    const t = -Math.PI / 2 + (2 * Math.PI * (i - 1)) / Math.max(1, nb), w = cfLargeur({ nom: o, grand: false });
    const x = Math.min(L - w / 2 - 4, Math.max(w / 2 + 4, L / 2 + RX * Math.cos(t)));
    N.set(o, { nom: o, grand: false, x, y: H / 2 + RY * Math.sin(t) });
  });
  const ns = [...N.values()], borne = (n) => { const w = cfLargeur(n) / 2 + 4, h = cfHauteur(n) / 2 + 4;
    n.x = Math.min(L - w, Math.max(w, n.x)); n.y = Math.min(H - h, Math.max(h, n.y)); };
  for (let passe = 0; passe < 80; passe++) {
    let bouge = false;
    for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) {
      const a = ns[i], b = ns[j], dx = b.x - a.x, dy = b.y - a.y;
      const ox = (cfLargeur(a) + cfLargeur(b)) / 2 + 8 - Math.abs(dx), oy = (cfHauteur(a) + cfHauteur(b)) / 2 + 6 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      bouge = true;
      const [ax, ay] = ox < oy ? [(dx < 0 ? -1 : 1) * ox, 0] : [0, (dy < 0 ? -1 : 1) * oy];
      const pa = a.grand ? 0 : b.grand ? 1 : 0.5, pb = 1 - pa;
      a.x -= ax * pa; a.y -= ay * pa; b.x += ax * pb; b.y += ay * pb; borne(a); borne(b);
    }
    if (!bouge) break;
  }
  const noms = [...eco.outils, ...(eco.outils_caches || [])];
  const paire = (a, b) => [a, b].sort().join("|"), trouver = (s) => noms.find((n) => norme(n) === norme(s));
  const portail = noms.find((n) => norme(n) === "portail") || noms.find((n) => norme(n).startsWith("portail"));
  const enService = new Set(autosD.automatisations.filter((a) => statutDe(a) !== "construction").map((a) => a.id));
  const P = new Map();
  for (const l of eco.liaisons) P.set(paire(l.a, l.b), { a: l.a, b: l.b, sens: l.sens, auj: l.existant || "", autos: l.autos || [], cache: Boolean(l.cache),
    avenir: (l.a_venir || []).filter((e) => !(e.automatisations || []).some((id) => enService.has(id))) });
  for (const a of eco.parFlux ? [] : autosD.automatisations) {
    if (statutDe(a) === "construction") continue;
    const s = (a.systemes || []).map(trouver).filter(Boolean);
    const q = s.length >= 2 ? s : s.length && portail ? [s[0], portail] : null;
    if (!q || q[0] === q[1]) continue;
    const k = paire(q[0], q[1]);
    if (!P.has(k)) P.set(k, { a: q[0], b: q[1], sens: "→", auj: "", avenir: [], autos: [], cache: false });
    P.get(k).autos.push(a);
  }
  const tout = [...P.values()], liens = tout.filter((l) => N.has(l.a) && N.has(l.b) && !l.cache);
  const autosMasques = new Set(eco.autos_masques || []);
  const sec = el("section", "carte cf eco f-b t-b"), ch = el("div", "c-h"), leg = el("p", "legende");
  const h2 = el("h2", null, "La carte de votre système d'information");
  h2.id = "titre-cf";
  sec.setAttribute("aria-labelledby", "titre-cf");
  ch.append(h2);
  const bs = el("span", "cf-bs");
  for (const p of (moi && moi.boutons) || []) {
    const a = el("a", "btn btn-s cf-oeil", p.texte);
    a.href = p.court + (p.ancre ? "#" + p.ancre : "");
    a.target = "_blank";
    a.rel = "noopener";
    bs.append(a);
  }
  if (outilsVisibles() && moi && moi.onglet_journaux) {
    const b = bouton("btn btn-s cf-oeil", "Configuration");
    b.addEventListener("click", () => ouvrirOeilCarte(b, autosD));
    const r = bouton("btn btn-s cf-oeil", "Ranger les systèmes");
    r.addEventListener("click", () => ouvrirRangement());
    bs.append(r, b);
    if (RANGEMENT.ouvert) setTimeout(() => remplirRangement(), 0);
  }
  if (bs.children.length) ch.append(bs);
  for (const [c, texte] of [["pt-v", "relié par nos automatisations"], ["pt-r", "interrompu"], ["pt-a", "échange existant"], ["pt-b", "à venir"]]) {
    const x = el("span", "cf-lg"); x.append(el("i", c), texte); leg.append(x);
  }
  leg.append(el("span", "cf-lg cf-ai", CF_AIDE));
  const svg = sv("svg", { viewBox: `0 0 ${L} ${H}`, role: "img", "aria-label": "Les outils et leurs connexions" });
  const g2 = sv("g", {}, svg), g3 = sv("g", {}, svg), detail = el("div", "cf-d");
  let vue = null, resume = () => {};
  const vu = (l) => l.el.dataset.e !== "rien";
  const liste = (as) => { const u = el("ul", "p-l"); for (const a of as) { const li = el("li"), x = el("a");
    x.href = "automatisations.html?" + new URLSearchParams({ id: String(a.id) }); x.append(pastille(statutDe(a)), el("span", null, a.nom));
    ouvrirFicheSurPlace(x, a); li.append(x); u.append(li); } return u; };
  const aVenir = (es, replie = false) => {
    const d = el("div", "p-av");
    const lance = (e) => (e.automatisations || []).length > 0 && e.pour !== "plan";
    for (const [titre, xs] of [["En construction", es.filter(lance)], ["Envisagé", es.filter((e) => !lance(e))]]) {
      if (!xs.length) continue;
      const h = el("p", "p-g"), u = el("ul", "p-l p-v");
      for (const x of xs) u.append(el("li", null, x.quoi));
      if (titre === "Envisagé") {
        const b = bouton("p-gd");
        b.setAttribute("aria-expanded", String(!replie));
        b.append(ico("chevron", 14), el("span", null, titre), ...([]));
        u.hidden = replie;
        b.addEventListener("click", () => { const ouvert = b.getAttribute("aria-expanded") !== "true"; b.setAttribute("aria-expanded", String(ouvert)); u.hidden = !ouvert; });
        h.append(b);
      } else {
        h.append(el("span", null, titre), ...([]));
      }
      d.append(h, u);
    }
    return d;
  };
  const enPhrase = (x) => x[0].toUpperCase() + x.slice(1) + (/[.…!?]$/.test(x) ? "" : ".");
  const un = (l) => {
    const as = l.autos.filter((a) => l.vis.has(a.id)), av = l.avenir;
    const T = el("p", "p-t"); T.append(el("span", null, l.a), el("span", "p-s", l.sens), el("span", null, l.b));
    const blocs = [];
    if (as.length) blocs.push(["vif", "En service", as.length, liste(as)]);
    if (l.auj) blocs.push(["auj", "Existant", 0, el("p", "p-x", enPhrase(l.auj))]);
    if (av.length) blocs.push(["venir", "À venir", av.length, aVenir(av)]);
    return onglets(T, blocs);
  };
  const onglets = (T, blocs) => {
    const bar = el("div", "p-o"), z = el("div", "p-z");
    blocs.forEach(([c, texte, k, corps], i) => {
      const b = bouton("p-ob " + c); b.append(el("span", "p-ot", texte), el("span", "p-on", ""));
      const ouvrir = () => { [...bar.children].forEach((y) => y.setAttribute("aria-pressed", String(y === b))); z.replaceChildren(corps); z.scrollTop = 0; };
      b.addEventListener("click", ouvrir); bar.append(b); if (!i) ouvrir();
    });
    const entete = el("div", "p-tete"); entete.append(T, bar);
    return [entete, z];
  };
  const allumer = (ls, ns) => {
    svg.classList.toggle("focus", Boolean(ls)); svg.querySelectorAll(".on").forEach((e) => e.classList.remove("on"));
    if (!ls) return;
    const noms = new Set(ns); for (const l of ls) { l.el.classList.add("on"); noms.add(l.a); noms.add(l.b); }
    for (const x of noms) N.get(x).el.classList.add("on");
  };
  for (const l of liens) {
    const A = N.get(l.a), B = N.get(l.b), d = cfChemin(A, B, A.grand || B.grand);
    l.el = sv("path", { d, class: "lien" }, g2); l.z = sv("path", { d, class: "cf-z" }, g2);
    l.z.addEventListener("click", (e) => { e.stopPropagation(); if (!vu(l)) return; allumer([l]); detail.replaceChildren(...un(l)); });
  }
  for (const n of N.values()) {
    const w = cfLargeur(n), h = cfHauteur(n);
    n.el = sv("g", { class: "n" + (n.grand ? " g" : "") }, g3);
    sv("rect", { x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: h / 2 }, n.el);
    sv("text", { x: n.x, y: n.y + 4.5 }, n.el).textContent = cfNom(n.nom);
    n.el.addEventListener("click", (e) => {
      e.stopPropagation();
      const t = liens.filter((l) => (l.a === n.nom || l.b === n.nom) && vu(l)); allumer(t, [n.nom]);
      const T = el("p", "p-t"), blocs = [], autre = (l) => l.a === n.nom ? l.b : l.a;
      T.append(el("span", null, cfNom(n.nom)));
      const ranger = (ls, corps) => { const d = el("div", "p-gr");
        for (const l of ls) { const b = bouton("p-gs"); b.append(el("span", "p-s", "⇄"), el("span", null, cfNom(autre(l))));
          b.addEventListener("click", (ev) => { ev.stopPropagation(); allumer([l]); detail.replaceChildren(...un(l)); }); d.append(b, corps(l)); }
        return d; };
      const servies = (l) => l.autos.filter((a) => l.vis.has(a.id));
      const sert = t.filter((l) => servies(l).length), existe = t.filter((l) => l.auj), vient = t.filter((l) => l.avenir.length);
      const pr = eco.propres && eco.propres.get(n.nom);
      if (sert.length || pr) {
        const d = ranger(sert, (l) => liste(servies(l)));
        if (pr) { const s = el("div"); cfDetail("Sur " + cfNom(n.nom) + " seul", pr.autos, s, pr.agents); d.append(s); }
        blocs.push(["vif", "En service", 0, d]);
      }
      if (existe.length) blocs.push(["auj", "Existant", 0, ranger(existe, (l) => el("p", "p-x", enPhrase(l.auj)))]);
      if (vient.length) blocs.push(["venir", "À venir", 0, ranger(vient, (l) => aVenir(l.avenir))]);
      if (blocs.length) { detail.replaceChildren(...onglets(T, blocs)); return; }
      const e0 = el("div", "p-tete"), z = el("div", "p-z"); e0.append(T); z.append(el("p", "p-x", "Aucun échange."));
      detail.replaceChildren(e0, z);
    });
  }
  svg.addEventListener("click", () => { allumer(null); resume(); });
  sortirDehors(svg, () => { allumer(null); resume(); });
  const poser = (v) => {
    vue = v; allumer(null);
    for (const l of liens) {
      l.vis = new Set(l.autos.filter(v.autos).map((a) => a.id));
      const vient = Boolean(v.avenir) && l.avenir.length > 0;
      l.el.dataset.e = l.vis.size ? "vif" : vient ? "venir" : l.auj ? "auj" : "rien";
      l.el.dataset.p = l.autos.some((a) => l.vis.has(a.id) && statutDe(a) === "panne") ? "panne" : "";
      l.z.style.pointerEvents = vu(l) ? "" : "none";
    }
    for (const l of liens) if (l.el.dataset.e === "vif") g2.append(l.el, l.z);
    for (const l of liens) if (l.el.dataset.p) g2.append(l.el, l.z);
    for (const n of N.values()) {
      const t = liens.filter((l) => (l.a === n.nom || l.b === n.nom) && vu(l));
      const vifs = t.filter((l) => l.el.dataset.e === "vif");
      n.el.dataset.p = vifs.length && vifs.every((l) => l.el.dataset.p) ? "panne" : "";
      n.el.classList.toggle("bleu", Boolean(v.avenir) && t.some((l) => l.el.dataset.e === "venir"));
      n.el.dataset.e = t.some((l) => l.el.dataset.e === "vif") ? "vif" : !t.length ? "seul" : t.every((l) => l.el.dataset.e === "venir") && !t.some((l) => l.auj) ? "venir" : "auj";
    }
    resume = () => {
      const vus = new Map();
      for (const l of tout) for (const a of l.autos) if (!autosMasques.has(a.id)) vus.set(a.id, a);
      const av = [...new Map(tout.flatMap((l) => l.avenir).map((e) => [e.quoi, e])).values()];
      const T = el("p", "p-t"); T.append(el("span", null, "Tout le SI"));
      const blocs = [];
      if (vus.size) blocs.push(["vif", "En service", vus.size, liste([...vus.values()])]);
      if (av.length) blocs.push(["venir", "À venir", av.length, aVenir(av, true)]);
      if (!blocs.length) { detail.replaceChildren(T); return; }
      const [e0, z] = onglets(T, blocs);
      detail.replaceChildren(e0, z);
    };
    resume();
  };
  const tous = () => true;
  const vues = [["Aujourd'hui", { titre: "Aujourd'hui", autos: tous }], ["Demain", { titre: "Demain", autos: tous, avenir: true }]];
  const barre = el("div", "gb-barre ch");
  vues.forEach(([texte, v], i) => { const x = bouton("gb-o", texte);
    x.addEventListener("click", () => { VUE_CARTE = i; [...barre.children].forEach((y) => y.setAttribute("aria-pressed", String(y === x))); poser(v); });
    x.setAttribute("aria-pressed", String(i === VUE_CARTE)); barre.append(x); });
  const corps = el("div", "cf-corps"), gauche = el("div", "cf-g");
  gauche.append(ch, barre, svg, leg); corps.append(gauche, detail); sec.append(corps); poser(vues[VUE_CARTE][1]);
  return sec;
}

function vueAccueil([autosD0, rapsD, agD]) {
  majBandeau(rapsD.maj || autosD0.maj);
  if (carteEnPanne) horsLigne();
  const autosD = { ...autosD0, automatisations: autosD0.automatisations.map((a) => a.publiee === false ? { ...a, statut: "construction" } : a) };
  const autos = autosD.automatisations;
  const agents = agD.agents.filter((a) => a.etape > 0);
  autosParId = new Map(autos.map((a) => [String(a.id), a]));

  const deux = el("div", "ac-deux");
  deux.append(carteAutos(autos), carteAgents(agents));

  const leg = el("p", "legende");
  for (const [s, texte] of [["ok", "fonctionnelle"], ["panne", "interrompue"], ["construction", "en construction"]]) {
    const x = el("span");
    x.append(pastille(s), texte);
    leg.append(x);
  }
  const grille = el("ul", "grille");
  grille.append(...[...autos].sort(parId).map(caseAuto));
  const gIA = el("ul", "grille grille-ia");
  gIA.append(...[...agents].sort((x, y) => Number(x.court) - Number(y.court)).map(caseAgent));
  const legAg = el("p", "legende");
  for (const [s, texte] of LEGENDE_AGENTS) {
    const x = el("span");
    x.append(pastille(s), texte);
    legAg.append(x);
  }

  deux.append(depli("autos", "Automatisations", leg, autos.length ? grille : el("p", "discret", "Aucune automatisation publiée.")),
    depli("agents", "Agents IA", legAg, agents.length ? gIA : el("p", "discret", "Aucun agent IA publié.")));
  return [el("h1", null, "Tableau de bord"), el("div", "ac-voile"), deux,
    carteDuSI(autosD, agents)];
}

let rafraichirCarte = () => {};
const outilsVisibles = () => CARTE_FLUX.outils === true || (CARTE_FLUX.outils === "admin" && Boolean(moi && moi.onglet_journaux));
async function ouvrirOeilCarte(depuis, autosD) {
  const { statut, donnees } = await appeler("GET", "/api/admin/carte");
  const titre = el("h2", "fi-nom", "Configuration");
  titre.id = "panneau-titre";
  if (statut !== 200 || !donnees || !Array.isArray(donnees.elements)) {
    ouvrirPanneau("carte", [titre, el("p", "discret", "La carte n'est pas disponible pour l'instant.")], depuis);
    return;
  }
  const norme = (x) => sansAccents(x).replace(/[^a-z0-9]/g, "");
  const nomsCarte = new Set([...((ECO_OUTILS && ECO_OUTILS.outils) || []), ...((ECO_OUTILS && ECO_OUTILS.outils_caches) || [])].map(norme));
  const autos = new Map(((autosD && autosD.automatisations) || []).map((a) => [String(a.id), a]));
  const surCarte = (a) => { const s = (a.systemes || []).filter((x) => nomsCarte.has(norme(x)));
    return s.length >= 2 || (s.length === 1 && [...nomsCarte].some((n) => n.startsWith("portail"))); };
  const tourne = new Set(((autosD && autosD.automatisations) || []).filter((a) => statutDe(a) !== "construction").map((a) => a.id));
  const deja = new Set(((ECO_OUTILS && ECO_OUTILS.liaisons) || []).flatMap((l) => (l.a_venir || [])
    .filter((e) => (e.automatisations || []).some((id) => tourne.has(id))).map((e) => `${[l.a, l.b].sort().join(" ⇄ ")} · ${e.quoi}`)));
  const onglets = [["systeme", "Systèmes", ""], ["lien", "Flux", ""],
    ["automatisation", "En service", ""],
    ["livrable", "À venir", ""]];
  const bar = el("div", "oc-o"), zone = el("div", "fi-s oc");
  const dessines = (ECO_OUTILS && ECO_OUTILS.outils) || [];
  const centreVu = [donnees.centre, CARTE_FLUX.centre].find((c) => c && dessines.includes(c)) || dessines[0];
  const portailNom = [...nomsCarte].find((n) => n === "portail") || [...nomsCarte].find((n) => n.startsWith("portail"));
  const connexions = new Map();
  const compter = (nom, k) => { const c = connexions.get(norme(nom)) || { service: 0, avenir: 0 }; c[k]++; connexions.set(norme(nom), c); };
  for (const a of (autosD && autosD.automatisations) || []) {
    if (!tourne.has(a.id) || !surCarte(a)) continue;
    const s = [...new Set((a.systemes || []).map(norme).filter((x) => nomsCarte.has(x)))];
    (s.length === 1 && portailNom && s[0] !== portailNom ? [...s, portailNom] : s).forEach((x) => compter(x, "service"));
  }
  for (const e of donnees.elements.filter((x) => x.sorte === "livrable" && !deja.has(x.cle))) e.parent.split(" ⇄ ").forEach((x) => compter(x, "avenir"));
  const parties = onglets.map(([sorte, nom, aide]) => {
    let els = donnees.elements.filter((e) => e.sorte === sorte && !deja.has(e.cle));
    if (sorte === "automatisation") els = els.filter((e) => { const a = autos.get(e.cle.split(" · ")[1]); return a && tourne.has(a.id) && surCarte(a); })
      .map((e) => { const a = autos.get(e.cle.split(" · ")[1]); const s = [...(a.systemes || [])].sort((x, y) => x.localeCompare(y, "fr"));
        return { ...e, libelle: a.nom || e.libelle, systemes: s.slice(0, 2).join(" · ") + (s.length > 2 ? ` · +${s.length - 2}` : "") }; });
    const tableau = sorte === "livrable" || sorte === "automatisation";
    if (sorte === "automatisation") els = els.map((e) => ({ ...e, parent: e.systemes }));
    if (tableau) els = [...els].sort((x, y) => x.parent.localeCompare(y.parent, "fr") || x.libelle.localeCompare(y.libelle, "fr"));
    const s = el("div");
    if (aide) s.append(el("p", "discret", aide));
    const u = el("ul", "oc-l" + (tableau ? " oc-t" : ""));
    let avant = null;
    for (const e of els) {
      const li = el("li"), lab = el("label"), c = document.createElement("input");
      c.type = "checkbox";
      c.checked = e.etat === "montre" || (e.etat === "nouveau" && donnees.nouveau_montre);
      lab.append(c, el("span", null, e.sorte === "systeme" || e.sorte === "lien" ? e.cle : e.libelle));
      let rl = null;
      if (sorte === "systeme") {
        const k = connexions.get(norme(e.cle)) || { service: 0, avenir: 0 }, total = k.service + k.avenir;
        const n = el("small", "oc-k" + (total ? "" : " oc-k0"), String(total));
        n.title = `${k.service} en service, ${k.avenir} à venir`;
        n.setAttribute("aria-label", `${total} connexions : ${n.title}`);
        lab.append(n);
        const r = document.createElement("input");
        rl = el("label", "oc-c");
        r.type = "radio"; r.name = "oc-centre"; r.checked = e.cle === centreVu;
        r.setAttribute("aria-label", `${e.cle} au centre de la carte`);
        rl.append(r, el("span", null, "centre"));
        r.addEventListener("change", async () => {
          const avant = [...u.querySelectorAll("input[name=oc-centre]")].find((x) => x !== r && x.dataset.coche === "1");
          r.disabled = true;
          const rep = await appeler("POST", "/api/admin/carte", { centre: e.cle });
          r.disabled = false;
          if (rep.statut !== 200) { r.checked = false; if (avant) avant.checked = true; return; }
          u.querySelectorAll("input[name=oc-centre]").forEach((x) => { x.dataset.coche = x === r ? "1" : ""; });
          rafraichirCarte();
        });
        r.dataset.coche = r.checked ? "1" : "";
        li.classList.add("oc-s");
      }

      if (tableau) { li.append(el("span", "oc-f", e.parent === avant ? "" : e.parent)); if (avant !== null && e.parent !== avant) li.classList.add("oc-n1"); avant = e.parent; }
      c.addEventListener("change", async () => {
        c.disabled = true;
        const r = await appeler("POST", "/api/admin/carte", { cle: e.cle, montre: c.checked });
        c.disabled = false;
        if (r.statut !== 200) { c.checked = !c.checked; return; }
        rafraichirCarte();
      });
      li.append(lab); if (rl) li.append(rl); u.append(li);
    }
    s.append(els.length ? u : el("p", "discret", "Aucun."));
    const b = bouton("oc-ob", "");
    b.append(el("span", null, nom), el("span", "oc-n", String(els.length)));
    b.addEventListener("click", () => { [...bar.children].forEach((y) => y.setAttribute("aria-pressed", String(y === b))); zone.replaceChildren(s); });
    bar.append(b);
    return b;
  });
  parties[0].click();
  ouvrirPanneau("carte", [titre, bar, zone], depuis);
}

function carteDuSI(autosD, agents) {
  const eco = (outilsVisibles() && ECO_OUTILS) || ecoDesFlux(autosD, agents);
  if (eco) return carteDesOutils(eco, autosD);
  const sec = el("section", "carte cf"), ch = el("div", "c-h"), h2 = el("h2", null, "La carte de votre système d'information");
  ch.append(h2); sec.append(ch, el("p", "cf-sous", carteEnPanne ? PANNE_SERVICE : "Aucun système n'est encore relié par une automatisation."));
  return sec;
}

let carteEnPanne = false;

demarrer(async () => {
  let dernier = null;
  if (CARTE_FLUX.outils) {
    const src = { chemin: "/api/cartographie/outils" };
    ECO_OUTILS = relire(cleDe(src));
    rafraichirCarte = () => appeler("GET", src.chemin).then(({ statut, donnees }) => {
      const neuf = statut === 200 && donnees && Array.isArray(donnees.outils) && Array.isArray(donnees.liaisons) ? donnees : null;
      if (statut === 401) return;
      const avant = carteEnPanne;
      carteEnPanne = !neuf && statut !== 404;
      if (neuf) stocker(cleDe(src), neuf); else if (!carteEnPanne) oublier(cleDe(src));
      const carte = carteEnPanne ? ECO_OUTILS : neuf;
      if (JSON.stringify(carte) === JSON.stringify(ECO_OUTILS) && avant === carteEnPanne) return;
      ECO_OUTILS = carte;
      if (dernier) poser(vueAccueil(dernier), false);
    }).catch(() => {});
    rafraichirCarte();
  }
  return suivre([SOURCES.autos, SOURCES.rapports, SOURCES.agents], (d, premier) => { dernier = d; poser(vueAccueil(d), premier); });
});

const PAS_VIDE = "a, button, input, select, textarea, label, summary, [role=button], [role=dialog], [tabindex='0'], .cf-d, .doc-voile, .rg";
function sortirDehors(svg, annuler) {
  const clic = (e) => {
    if (!svg.isConnected) { document.removeEventListener("click", clic); return; }
    if (!svg.classList.contains("focus") || svg.contains(e.target) || !(e.target instanceof Element) || !e.target.isConnected) return;
    if (e.target.closest(PAS_VIDE) || String(getSelection() || "")) return;
    annuler();
  };
  document.addEventListener("click", clic);
}

const RANGEMENT = { ouvert: false, x: null, y: null, fenetre: null };

function ouvrirRangement() {
  if (RANGEMENT.fenetre && RANGEMENT.fenetre.isConnected) { RANGEMENT.fenetre.querySelector("button").focus(); return; }
  const f = el("div", "rg");
  f.setAttribute("role", "dialog");
  f.setAttribute("aria-labelledby", "rg-titre");
  const tete = el("div", "rg-t"), titre = el("p", "rg-n", "Ranger les systèmes"), fermer = bouton("rg-x");
  fermer.append(ico("fermer", 16));
  titre.id = "rg-titre";
  fermer.setAttribute("aria-label", "Fermer");
  fermer.addEventListener("click", () => { RANGEMENT.ouvert = false; f.remove(); });
  tete.append(titre, fermer);
  f.append(tete, el("div", "rg-c"));
  tete.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    const r = f.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    tete.setPointerCapture(e.pointerId);
    const bouge = (m) => {
      RANGEMENT.x = Math.min(innerWidth - r.width, Math.max(0, m.clientX - dx));
      RANGEMENT.y = Math.min(innerHeight - 40, Math.max(0, m.clientY - dy));
      f.style.left = RANGEMENT.x + "px"; f.style.top = RANGEMENT.y + "px"; f.style.right = "auto";
    };
    tete.addEventListener("pointermove", bouge);
    tete.addEventListener("pointerup", () => tete.removeEventListener("pointermove", bouge), { once: true });
  });
  if (RANGEMENT.x !== null) { f.style.left = RANGEMENT.x + "px"; f.style.top = RANGEMENT.y + "px"; f.style.right = "auto"; }
  f.addEventListener("keydown", (e) => { if (e.key === "Escape") { RANGEMENT.ouvert = false; f.remove(); } });
  document.body.append(f);
  RANGEMENT.ouvert = true;
  RANGEMENT.fenetre = f;
  remplirRangement();
  fermer.focus();
}

function remplirRangement() {
  const f = RANGEMENT.fenetre;
  if (!f || !f.isConnected) return;
  const zone = f.querySelector(".rg-c");
  if (!ECO_OUTILS || !Array.isArray(ECO_OUTILS.outils) || !ECO_OUTILS.outils.length) {
    zone.replaceChildren(el("p", "discret", "La carte n'est pas disponible pour l'instant."));
    return;
  }
  const cercle = outilsOrdonnes(ECO_OUTILS).slice(1);
  const u = el("ol", "rg-l");
  let tire = null;
  const ranger = async (de, vers, nom) => {
    if (vers === de || vers === de + 1) return;
    const o = [...cercle];
    o.splice(vers > de ? vers - 1 : vers, 0, o.splice(de, 1)[0]);
    u.classList.add("rg-occupe");
    const rep = await appeler("POST", "/api/admin/carte", { ordre: o });
    if (rep.statut === 200) await rafraichirCarte();
    remplirRangement();
    const neuf = [...f.querySelectorAll(".rg-l li")].find((x) => x.dataset.nom === nom);
    if (neuf) neuf.focus();
  };
  const marque = (li, apres) => { u.querySelectorAll(".rg-av,.rg-ap").forEach((x) => x.classList.remove("rg-av", "rg-ap")); if (li) li.classList.add(apres ? "rg-ap" : "rg-av"); };
  cercle.forEach((nom, i) => {
    const li = el("li", null, nom);
    li.dataset.nom = nom;
    li.draggable = true;
    li.tabIndex = 0;
    li.setAttribute("aria-label", `${nom}, place ${i + 1} sur ${cercle.length} ; Alt et flèche haut ou bas pour le déplacer`);
    li.addEventListener("dragstart", (e) => { tire = i; li.classList.add("rg-tire"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", nom); });
    li.addEventListener("dragend", () => { li.classList.remove("rg-tire"); marque(null); tire = null; });
    li.addEventListener("dragover", (e) => { if (tire === null) return; e.preventDefault(); const r = li.getBoundingClientRect(); marque(li, e.clientY > r.top + r.height / 2); });
    li.addEventListener("drop", (e) => {
      if (tire === null) return;
      e.preventDefault();
      const r = li.getBoundingClientRect(), de = tire, vers = i + (e.clientY > r.top + r.height / 2 ? 1 : 0);
      marque(null);
      ranger(de, vers, cercle[de]);
    });
    li.addEventListener("keydown", (e) => {
      if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
      e.preventDefault();
      if (e.key === "ArrowUp" && i > 0) ranger(i, i - 1, nom);
      if (e.key === "ArrowDown" && i < cercle.length - 1) ranger(i, i + 2, nom);
    });
    u.append(li);
  });
  zone.replaceChildren(u);
}

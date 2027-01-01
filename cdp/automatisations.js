"use strict";

const filtres = { q: "", etat: { g: null } };
let donneesAutos = null;
let lignesAutos = [];
let rafraichirFiltres = () => {};

function params() { return new URLSearchParams(location.search); }

function adresseAvec(changer) {
  const q = params();
  changer(q);
  const s = q.toString();
  return location.pathname + (s ? "?" + s : "");
}

function vueAutomatisations([donnees, agD]) {
  donneesAutos = donnees;
  majBandeau(donnees.maj);
  const autos = donnees.automatisations;
  if (!autos.length) {
    return [el("h1", null, "Documentation"), ongletsDocumentation("automatisations"), vueVide("Aucune automatisation déployée",
      "Une automatisation fait chaque jour, seule, un travail répétitif entre vos logiciels, et vous en rend compte ici.")];
  }
  const n = compter(autos);
  const f = filtres;

  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher une automatisation"));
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

  const etat = (e) => (a) => statutDe(a) === e;
  const menu = menuGroupes(autos, [["ok", "Fonctionnelles", etat("ok")], ["panne", "Interrompues", etat("panne")],
                                   ...(n.construction ? [["construction", "En construction", etat("construction")]] : [])], null, f.etat,
                           { titre: "États", tout: "Toutes les automatisations" }, () => rafraichirFiltres());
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
  lt.append(el("span", null, "N°"), el("span", null, "Automatisation"),
            el("span", "la-sys", "Systèmes"), el("span", null, "État"),
            el("span", "la-h", "Sept derniers passages"), el("span", "la-d", "Dernier passage"), el("span", "la-oh", "Documentation"));
  enTete.append(lt);
  const enTeteW = el("div", "la-tete-w");
  enTeteW.append(enTete);
  const vide = el("p", "vide", "Aucune automatisation ne correspond.");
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
  tete.append(el("h1", null, "Documentation"), ongletsDocumentation("automatisations"));
  return [figerTete(tete), avecMenu(colonneGauche(lab, menu), enTeteW, sec, vide)];
}

const etatAuto = (st, attendu) => { const c = el("span", "la-et"); c.append(el("span", "tag " + (attendu ? "t-ferme" : ({ ok: "t-vert", panne: "t-rouge", construction: "t-ferme" })[st]), attendu ? PAS_ENCORE : STATUTS[st])); return c; };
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
                    + (a.test && a.dernier.resultat !== TEST ? " · " + TEST_DIT : "") + (a.rodage ? " · " + RODAGE : "");
    if (a.dernier.resultat === "alerte") d.classList.add("alerte");
  } else d.append(el("span", "discret", a.premier_passage ? premierPassage(a) : "jamais lancée"));
  const outils = el("span", "la-o");
  outils.append(boutonDocumentation(a));
  la.append(el("span", "la-id mono", a.court || String(a.id).slice(-2)), nom,
            el("span", "la-f la-sys", flux(a.flux)), etatAuto(st, a.premier_passage), histo, d, outils);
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
  if (!donneesAutos) return;
  const a = donneesAutos.automatisations.find((x) => String(x.id) === id || (x.anciens || []).includes(id));
  if (!a) return fermerPanneau(false);
  if (String(a.id) !== id) history.replaceState(null, "", adresseAvec((q) => q.set("id", String(a.id))));
  const ligne = lignesAutos.find(([, x]) => x === a);
  const rangee = ligne ? ligne[0] : null;
  const depuis = rangee ? rangee.querySelector(".lb-o") : null;
  for (const [r] of lignesAutos) {
    r.classList.toggle("ouverte", r === rangee);
    r.querySelector(".lb-o").setAttribute("aria-expanded", String(r === rangee));
  }

  ouvrirAutomatisation(a, depuis);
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

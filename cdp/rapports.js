"use strict";

const ORDRE_DOMAINES = ["Contrôles de cohérence", "Flux entre systèmes", "Lettrages", "Grands livres", "Référentiels"];
const filtres = { e: "", q: "", domaine: { g: null } };

function ordreDomaines(raps) {
  const vus = [...new Set(raps.map((r) => r.domaine || "Autres"))];
  return vus.sort((a, b) => {
    const ia = ORDRE_DOMAINES.indexOf(a), ib = ORDRE_DOMAINES.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b, "fr");
  });
}

function urlRapport(r) { return API + "/api/rapports/" + encodeURIComponent(r.id); }

function vueRapports([donnees, autos]) {
  const autosParId = new Map(((autos && autos.automatisations) || []).map((a) => [String(a.id), a]));
  majBandeau(donnees.maj);
  const raps = donnees.rapports.filter(rapportMontre).sort((a, b) => String(a.sujet).localeCompare(String(b.sujet), "fr"));
  if (!raps.length) {
    return [el("h1", null, "Rapports"), vueVide("Aucun rapport déployé",
      "Un rapport vous donne chaque jour, dans un classeur et par email, l'état d'un contrôle entre vos logiciels.")];
  }
  const f = filtres;
  const restreints = raps.filter((r) => !r.acces).length;
  const avis = el("p", "avis");
  avis.setAttribute("aria-live", "polite");

  const sous = restreints ? el("p", "sous-titre") : null;
  if (sous) sous.append(cadenas(14), `${restreints} en accès restreint`);

  const domaines = ordreDomaines(raps);

  const ligne = el("div", "outils ligne");
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher un rapport"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = f.q;
  champ.addEventListener("input", () => { f.q = champ.value.trim().toLowerCase(); filtrer(); });
  lab.append(champ);
  const pe = el("div", "gb-barre");
  pe.setAttribute("role", "group");
  pe.setAttribute("aria-label", "État");
  const dansFiltre = (r, v) => !v || (v === "acces" ? Boolean(r.acces) : etatAffiche(r) === v);
  const avecConstruction = raps.some((r) => dansFiltre(r, "construction"));
  for (const [v, texte] of [["", "Tous"], ["ok", "Fonctionnels"], ["interrompu", "Interrompus"],
                            ...(avecConstruction ? [["construction", "En construction"]] : []), ["acces", "Mes accès"]]) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, raps.filter((r) => dansFiltre(r, v)).length));
    b.dataset.v = v;
    b.addEventListener("click", () => { f.e = v; filtrer(); });
    pe.append(b);
  }
  ligne.append(pe, el("span", "rt-sp"), lab);
  const outils = ligne;
  const domaineDe = (r) => r.domaine || "Autres";
  const menu = menuGroupes(raps, domaines.map((g) => [g, g]), domaineDe, f.domaine,
                           { titre: "Domaines", tout: "Tous les rapports" }, () => filtrer());

  const carte = el("div", "carte gd-c");
  const table = el("table", "gd");
  const cg = el("colgroup");
  for (const w of ["", "8.5rem", "8rem", "8rem", "9.5rem"]) {
    const c = el("col");
    if (w) c.style.width = w;
    cg.append(c);
  }
  const thead = el("thead");
  const tr = el("tr");
  for (const [texte, classe] of [["Rapport"], ["Systèmes"], ["État"], ["Date"], ["Télécharger", "c"]]) {
    const th = el("th", classe);
    th.scope = "col";
    th.textContent = texte;
    tr.append(th);
  }
  thead.append(tr);
  table.append(cg, thead);
  colonnesAuContenu(table, 1, true);
  repartirColonnes(table, "b");
  const lignes = [];
  const tb = el("tbody");
  for (const r of raps) {
    const l = ligneRapport(r, avis, autosParId.get(String(r.automatisation)));
    lignes.push([l, r]);
    tb.append(l);
  }
  table.append(tb);
  carte.append(table);
  const vide = el("p", "vide", "Aucun rapport ne correspond.");
  vide.hidden = true;

  function filtrer() {
    for (const b of pe.children) b.setAttribute("aria-pressed", String(b.dataset.v === f.e));
    let total = 0;
    const autres = (r) => dansFiltre(r, f.e) && (!f.q || String(r.sujet).toLowerCase().includes(f.q));
    menu.poser(autres, Boolean(f.q));
    for (const [l, r] of lignes) {
      const ok = autres(r) && menu.dans(r);
      l.hidden = !ok;
      total += ok ? 1 : 0;
    }
    vide.hidden = total > 0;
    carte.hidden = total === 0;
    avis.textContent = "";
  }
  filtrer();
  const tete = el("div", "tete-fixe");
  tete.append(...[el("h1", null, "Rapports"), sous, outils, avis].filter(Boolean));
  return [figerTete(tete), avecMenu(menu, carte, vide)];
}

function pastilleTableau() {
  const p = el("span", "tdb");
  p.title = "Tableau de bord";
  p.setAttribute("role", "img");
  p.setAttribute("aria-label", p.title);
  p.append(ico("tableau-de-bord", 13));
  return p;
}

function ligneRapport(r, avis, auto) {
  const tr = el("tr");
  tr.dataset.r = "1";
  tr.dataset.aut = String(r.automatisation || "");
  const nom = el("th");
  nom.scope = "row";
  const f = el("td", "td-f", flux(r.flux));
  const etat = el("td");
  const date = el("td", "la-d mono gd-date");
  const action = el("td", "act");
  if (!r.acces) {
    tr.className = "restreint";
    nom.append(colonneAction(cadenas(14)), String(r.sujet));
    action.append(boutonAcces({ id: r.automatisation, nom: r.sujet, rapport: String(r.sujet) }, avis));
  } else {
    nom.append(colonneAction(null));
    const outilsL = el("span", "dm-g");
    outilsL.append(boutonDemande({ id: r.automatisation, nom: r.sujet, rapport: String(r.sujet) }, "dm-b"));
    if (r.arrete_au_choix) outilsL.append(boutonArrete(r, String(r.sujet), "/api/rapports/" + encodeURIComponent(r.id) + "/rafraichir",
                                                       date, avis, relireBientot));
    if (r.rafraichir) nom.firstChild.append(boutonRafraichir(r, r.sujet, "/api/rapports/" + encodeURIComponent(r.id) + "/rafraichir",
                                                             date, avis, relireBientot, "Rafraîchir ce rapport"));
    const ligneNom = el("span", "nom-l");
    ligneNom.append(...[el("span", "nom-t", String(r.sujet)), r.tableau ? pastilleTableau() : null, outilsL].filter(Boolean));
    nom.append(ligneNom);
    const t = tag(etatAffiche(r));
    if (t) etat.append(t);
    const h = heureDe(r.produit_le);
    date.textContent = (r.fige ? FIGE : jourCourt(r.jour) + (h ? " à " + h : "")) + (r.test ? " · " + TEST_DIT : "") + (r.rodage ? " · " + RODAGE : "");
    montrerRafraichissement(r, r.sujet, date, avis, relireBientot);
    if (r.livrable === "interface" || r.construction) {
    } else if (r.telechargeable) {
      const a = el("a", "btn b-l");
      a.append(ico("telecharger", 15), "Télécharger");
      a.href = urlRapport(r);
      a.setAttribute("aria-label", "Télécharger " + r.sujet);
      action.append(a);
    } else {
      const b = bouton("btn b-l eteint");
      b.append(ico("telecharger", 15), "Télécharger");
      b.setAttribute("aria-disabled", "true");
      b.setAttribute("aria-label", "Télécharger " + r.sujet + " (indisponible)");
      b.addEventListener("click", () => {
        avis.textContent = `« ${r.sujet} » : le dernier passage n'a pas abouti, il n'y a rien à télécharger. Le rapport reviendra au prochain passage réussi.`;
      });
      action.append(b);
    }
  }
  tr.append(nom, f, etat, date, action);
  return tr;
}

let affiches = null;
function afficherRapports(d, premier) { affiches = d; poser(vueRapports(d), premier); }

let relectureRaf = null;
function relireBientot() {
  if (relectureRaf) return;
  relectureRaf = setTimeout(() => {
    relectureRaf = null;
    relireEnPlace([SOURCES.rapports, SOURCES.autos], affiches, (d) => afficherRapports(d, false), relireBientot);
  }, 15000);
}

demarrer(() => suivre([SOURCES.rapports, SOURCES.autos], afficherRapports));

"use strict";

const filtres = { q: "", etat: { g: null } };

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
  const restreints = raps.filter((r) => !r.acces && !r.construction).length;
  const avis = el("p", "avis");
  avis.setAttribute("aria-live", "polite");

  const sous = restreints ? el("p", "sous-titre") : null;
  if (sous) sous.append(cadenas(14), `${restreints} en accès restreint`);

  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher un rapport"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = f.q;
  champ.addEventListener("input", () => { f.q = champ.value.trim().toLowerCase(); filtrer(); });
  lab.append(champ);
  const etat = (e) => (r) => etatAffiche(r) === e;
  const menu = menuGroupes(raps, [["ok", "Fonctionnels", etat("ok")], ["interrompu", "Interrompus", etat("interrompu")],
                                  ...(raps.some(etat("construction")) ? [["construction", "En construction", etat("construction")]] : []),
                                  ["acces", "Mes accès", (r) => Boolean(r.acces)]], null, f.etat,
                           { titre: "États", tout: "Tous les rapports" }, () => filtrer());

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
    let total = 0;
    const autres = (r) => (!f.q || String(r.sujet).toLowerCase().includes(f.q));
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
  tete.append(...[el("h1", null, "Rapports"), sous, avis].filter(Boolean));
  return [figerTete(tete), avecMenu(colonneGauche(lab, menu), carte, vide)];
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
  if (r.construction) {
    nom.append(colonneAction(null), String(r.sujet));
    etat.append(tag("construction"));
  } else if (!r.acces) {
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

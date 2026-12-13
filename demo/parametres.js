"use strict";

const JOURS = { lun: ["Lun.", "Lundi"], mar: ["Mar.", "Mardi"], mer: ["Mer.", "Mercredi"], jeu: ["Jeu.", "Jeudi"],
                ven: ["Ven.", "Vendredi"], sam: ["Sam.", "Samedi"], dim: ["Dim.", "Dimanche"] };
let suivies = [];

function etatLigne(s) {
  return JSON.stringify([s.inter.checked, Object.entries(s.casesJ).filter(([, c]) => c.checked).map(([j]) => j)]);
}

const modifiee = () => suivies.some((s) => etatLigne(s) !== s.origine);

function vueParametres([donnees]) {
  const jours = Array.isArray(donnees.jours) && donnees.jours.length ? donnees.jours : ["lun", "mar", "mer", "jeu", "ven"];
  const carte = el("div", "carte gd-c");
  const table = el("table", "pa");
  const thead = el("thead");
  const tr = el("tr");
  for (const [texte, classe] of [["Automatisation"], ["Par email"], ...jours.map((j) => [(JOURS[j] || [j])[0], "c"])]) {
    const th = el("th", classe, texte);
    th.scope = "col";
    tr.append(th);
  }
  thead.append(tr);
  const tbody = el("tbody");
  suivies = [];

  for (const l of donnees.lignes) {
    const ligne = el("tr");
    const th = el("th");
    th.scope = "row";
    const nom = el("span", "la-nom");
    nom.append(el("strong", null, l.nom), el("span", "la-f", flux(l.flux)));
    th.append(nom);
    ligne.append(th);
    if (!l.acces) {
      const td = el("td");
      const f = el("span", "ferme-p");
      f.append(ico("cadenas", 13), " Accès restreint");
      td.append(f);
      const vide = el("td");
      vide.colSpan = jours.length;
      ligne.append(td, vide);
      tbody.append(ligne);
      continue;
    }
    const tdSw = el("td");
    const sw = el("label", "sw");
    const inter = el("input");
    inter.type = "checkbox";
    inter.setAttribute("role", "switch");
    inter.checked = !!l.courriel;
    const rail = el("span", "sw-r");
    rail.setAttribute("aria-hidden", "true");
    sw.append(inter, rail, el("span", "sr", "Recevoir par email : " + l.nom));
    tdSw.append(sw);
    ligne.append(tdSw);
    const possibles = Array.isArray(l.jours_possibles) ? l.jours_possibles : jours;
    const casesJ = {};
    for (const j of jours) {
      const td = el("td", "c");
      const c = el("input");
      c.type = "checkbox";
      const possible = possibles.includes(j);
      c.checked = possible && inter.checked && Array.isArray(l.jours) && l.jours.includes(j);
      c.disabled = !possible || !inter.checked;
      if (!possible) c.setAttribute("aria-disabled", "true");
      c.setAttribute("aria-label", `${(JOURS[j] || [j, j])[1]} : ${l.nom}` + (possible ? "" : " (pas de passage ce jour-là)"));
      td.append(c);
      ligne.append(td);
      if (possible) casesJ[j] = c;
    }
    inter.addEventListener("change", () => {
      for (const c of Object.values(casesJ)) {
        c.disabled = !inter.checked;
        c.checked = inter.checked;
      }
    });
    const suivi = { l, inter, casesJ, origine: null };
    suivi.origine = etatLigne(suivi);
    suivies.push(suivi);
    tbody.append(ligne);
  }
  table.append(thead, tbody);
  carte.append(table);

  const enr = el("div", "enr");
  const b = bouton("btn", "Enregistrer");
  const m = el("span", "enr-m");
  m.setAttribute("aria-live", "polite");
  b.addEventListener("click", async () => {
    const modifiees = suivies.filter((s) => etatLigne(s) !== s.origine);
    if (!modifiees.length) { m.className = "enr-m"; m.textContent = "Aucune modification à enregistrer."; return; }
    const avant = new Map(modifiees.map((s) => [s, s.origine]));
    for (const s of modifiees) s.origine = etatLigne(s);
    m.className = "enr-m";
    m.textContent = `Enregistré : ${pluriel(modifiees.length, "ligne mise à jour", "lignes mises à jour")}.`;
    const lignes = modifiees.map((s) => ({ id: s.l.id, courriel: s.inter.checked, jours: Object.keys(s.casesJ).filter((j) => s.casesJ[j].checked) }));
    garderDansLeCache(lignes);
    const { statut, donnees: rep } = await appeler("POST", "/api/parametres", { lignes });
    if (statut === 401) return sessionPerdue();
    const refusees = new Set(statut === 200 && rep && rep.ok && Array.isArray(rep.refus) ? rep.refus.map((r) => r.id) : modifiees.map((s) => s.l.id));
    if (!refusees.size) return;
    const echecs = [];
    for (const s of modifiees) {
      if (!refusees.has(s.l.id)) continue;
      s.origine = avant.get(s);
      echecs.push(s.l.nom);
    }
    oublier(cleDe(SOURCES.parametres));
    m.className = "enr-m erreur";
    m.textContent = `Non enregistré pour : ${echecs.join(", ")}. Vos choix sont conservés : cliquez de nouveau sur Enregistrer dans un instant.`;
  });
  enr.append(b, m);
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Paramètres"),
    el("p", "sous-titre", "Définissez ici les jours où vous souhaitez recevoir les rapports par email."));
  return [figerTete(tete), carte, enr];
}

function garderDansLeCache(lignes) {
  const cle = cleDe(SOURCES.parametres);
  const d = relire(cle);
  if (!d || !Array.isArray(d.lignes)) return;
  for (const x of lignes) {
    const l = d.lignes.find((y) => y.id === x.id);
    if (l) { l.courriel = x.courriel && x.jours.length > 0; l.jours = x.jours; }
  }
  stocker(cle, d);
}

demarrer(() => suivre([SOURCES.parametres], (d, premier) => {
  if (!premier && modifiee()) return;
  poser(vueParametres(d), premier);
}));

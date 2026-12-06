// L'onglet « Journaux » (Antoine, 2026-11-11, DEC_00817 : « je préfère A, mais visible par tous, filtré par gouvernance
// par accès aux automatisations / rapports bien sur ») : la forme A de la planche du 2026-11-10, le fil des passages des
// sept derniers jours groupe par jour, sur le modele de l'onglet Emails ; la barre segmentee et la recherche, le detail
// dans la fenetre centree. L'API ne rend que les automatisations ou « Gouvernance » donne un droit a la personne.
"use strict";

const SOURCE_JOURNAUX = { chemin: "/api/journaux", verifier: (d) => Array.isArray(d.passages) };
// RESULTAT, la fenetre d'un passage et ce qu'elle lit vivent dans commun.js : l'onglet Automatisations l'ouvre aussi (DEC_02088, Antoine a PCP049-1206-l : « je comprends pas pourquoi on affiche pas exactement la meme fenetre popup que quand on clique sur une ligne dans le journal ? »)
const GROUPES_JOURNAUX = [["", "Tous", () => true], ["echec", "Échecs", (p) => p.resultat === "échec"],
                          ["alerte", "Alertes", (p) => p.resultat === "alerte"], ["ecarts", "Écarts", (p) => p.resultat === "écarts"]];
const filtresJournaux = { g: "", q: "" };


function vue(d) {
  const titre = el("h1", null, "Journal");
  const passages = d.passages;
  if (!passages.length) {
    const vide = el("div", "carte vide");
    vide.append(el("p", null, "Aucun passage de vos automatisations ces sept derniers jours."));
    const tete = el("div", "tete-fixe");
    tete.append(titre);
    return [figerTete(tete), vide];
  }
  const barre = el("div", "gb-barre");
  for (const [v, texte, garde] of GROUPES_JOURNAUX) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, passages.filter(garde).length));
    b.dataset.v = v;
    b.addEventListener("click", () => { filtresJournaux.g = v; filtrer(); });
    barre.append(b);
  }
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher dans les journaux"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = filtresJournaux.q;
  champ.addEventListener("input", () => { filtresJournaux.q = champ.value.trim().toLowerCase(); filtrer(); });
  lab.append(champ);
  const outils = el("div", "outils ligne rt-outils");
  outils.append(barre, el("span", "rt-sp"), lab);   // la recherche a droite, comme les onglets Retours et Emails

  const carte = el("div", "carte gd-c");
  const table = el("table", "gd ev");
  const cg = el("colgroup");
  for (const w of ["6rem", "17rem", "10rem", "6rem", ""]) { const c = el("col"); if (w) c.style.width = w; cg.append(c); }
  const thead = el("thead");
  const tr = el("tr");
  for (const t of ["Heure", "Automatisation", "Résultat", "Durée", "Description"]) tr.append(el("th", null, t));
  thead.append(tr);
  table.append(cg, thead);
  colonnesAuContenu(table, 5, true);   // la description prend la place qui reste (DEC_00853)
  const groupes = [];
  for (const jour of [...new Set(passages.map((p) => p.date))]) {
    const du = passages.filter((p) => p.date === jour);
    const tb = el("tbody");
    const bande = el("tr", "gd-b");
    const th = el("th", null, jourLisibleJ(jour));
    th.colSpan = 5;
    const cpt = el("span", "g-cpt", du.length);
    th.append(" ", cpt);
    bande.append(th);
    tb.append(bande);
    const lignes = du.map((p) => {
      const l = el("tr", "rt-l");
      const r = el("td");
      r.append(tagPassage(p.resultat));
      const a = el("td", "rt-o");
      a.append(el("span", "mono discret", p.id.replace("AUT_", "") + " "), p.nom);
      const det = el("td", "discret", p.detail);
      det.style.whiteSpace = "nowrap"; det.style.overflow = "hidden"; det.style.textOverflow = "ellipsis";
      l.append(el("td", "mono gd-date", (p.heure || "").slice(0, 5)), a, r, el("td", "mono", duree(p.duree)), det);
      l.tabIndex = 0;
      const ouvrir = (ev) => { ev.stopPropagation(); ouvrirPassage(p, d, l); };
      l.addEventListener("click", ouvrir);
      l.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrir(ev); } });
      tb.append(l);
      return [l, p];
    });
    table.append(tb);
    groupes.push([tb, cpt, lignes]);
  }
  carte.append(table);
  function filtrer() {
    for (const b of barre.children) b.setAttribute("aria-pressed", String(b.dataset.v === filtresJournaux.g));
    const garde = GROUPES_JOURNAUX.find((g) => g[0] === filtresJournaux.g)[2];
    for (const [tb, cpt, lignes] of groupes) {
      let n = 0;
      for (const [l, p] of lignes) {
        const ok = garde(p) && (!filtresJournaux.q || `${p.id} ${p.nom} ${p.detail}`.toLowerCase().includes(filtresJournaux.q));
        l.hidden = !ok; n += ok;
      }
      tb.hidden = !n; cpt.textContent = n;
    }
  }
  filtrer();
  // arrivee depuis une ligne d'Automatisations (journaux.html?auto=AUT_…) : la fiche de son dernier passage s'ouvre,
  // une fois ; l'adresse perd ?auto pour qu'une relecture ne la rouvre pas (Antoine, 2026-11-11)
  const auto = new URLSearchParams(location.search).get("auto");
  if (auto) {
    history.replaceState(null, "", location.pathname);
    const premiere = groupes.flatMap((g) => g[2]).find(([, p]) => p.id === auto);
    if (premiere) setTimeout(() => ouvrirPassage(premiere[1], d, premiere[0]), 0);
  }
  const tete = el("div", "tete-fixe");
  tete.append(titre, outils);
  return [figerTete(tete), carte];
}

// RGI_02020 (Antoine, depot du 2026-11-23 : « il faut masquer le journal pour tous sauf pour admin ») : l'onglet est a
// l'administrateur seul ; une autre adresse qui ouvre la page par son lien ne lit rien, l'API le lui refuse aussi.
demarrer(async () => {
  if (!moi.onglet_journaux) {
    poser([el("h1", null, "Journal"), vueVide("Journal réservé", "Le journal des automatisations est réservé à l'administrateur du portail.")], true);
    return;
  }
  await suivre([SOURCE_JOURNAUX], (d, premier) => poser(vue(d[0]), premier));
});

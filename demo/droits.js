"use strict";

const DROITS = (() => {
  const CLE_ADMIN = PREFIXE + "administrer";
  let M = null;
  let occupe = false;
  const vues = new Set();

  function charger(d) {
    const droits = {};
    for (const [k, v] of Object.entries(d.droits || {})) droits[k] = { groupes: new Set(v.groupes), personnes: new Set(v.personnes) };
    M = { groupes: (d.groupes || []).map((g) => ({ nom: g.nom, membres: g.membres.slice() })),
          personnes: (d.personnes || []).map((p) => Object.assign({}, p, { groupes: p.groupes.slice() })),
          droits, rapports: d.rapports || [], applications: d.applications || [], automatisations: d.automatisations || [], caches: new Set(d.caches_par_l_oeil || []),
          courriels: JSON.parse(JSON.stringify(d.courriels || {})), passages: d.passages || {},
          courrielsG: JSON.parse(JSON.stringify(d.courriels_groupes || {})), origines: JSON.parse(JSON.stringify(d.origines || {})) };
  }
  const dr = (aut) => M.droits[aut] || (M.droits[aut] = { groupes: new Set(), personnes: new Set() });
  const groupe = (nom) => M.groupes.find((g) => g.nom === nom);
  const personne = (ini) => M.personnes.find((p) => p.ini === ini);
  const parNom = (a, b) => a.nom.localeCompare(b.nom, "fr");
  function qui(aut) {
    const s = new Set(), x = dr(aut);
    for (const g of x.groupes) for (const i of (groupe(g) || { membres: [] }).membres) s.add(i);
    for (const i of x.personnes) s.add(i);
    return s;
  }
  function parQuoi(aut, ini) {
    const x = dr(aut), p = personne(ini), r = [];
    if (!p) return r;
    for (const g of p.groupes) if (x.groupes.has(g)) r.push(g);
    if (x.personnes.has(ini)) r.push("à titre personnel");
    return r;
  }
  const nbRapports = (ini) => M.rapports.filter((r) => parQuoi(r.automatisation, ini).length).length;

  let t0;
  function note(texte, defaire) {
    const n = $("dr-note") || document.body.appendChild(el("div", "dr-note"));
    n.id = "dr-note";
    n.setAttribute("role", "status");
    n.replaceChildren(texte);
    if (defaire) {
      const a = bouton("dr-annuler", "Annuler");
      a.addEventListener("click", () => { n.classList.remove("on"); defaire(); });
      n.append(" · ", a);
    }
    n.classList.add("on");
    clearTimeout(t0);
    t0 = setTimeout(() => n.classList.remove("on"), defaire ? 6000 : 3500);
  }
  async function ecrire(geste) {
    if (occupe) { note("Un réglage est en cours d'écriture : réessayez dans un instant."); return null; }
    occupe = true;
    document.body.classList.add("dr-occupe");
    try {
      const r = await appeler("POST", "/api/admin/droits", geste);
      if (r.statut === 401) { sessionPerdue(); return null; }
      if (r.statut !== 200 || !r.donnees || !r.donnees.resultat) {
        note("Non enregistré : " + ((r.donnees && r.donnees.erreur) || "service indisponible") + ".");
        return null;
      }
      return r.donnees.resultat;
    } finally {
      occupe = false;
      document.body.classList.remove("dr-occupe");
    }
  }
  function exporter() {
    const droits = {};
    for (const [k, v] of Object.entries(M.droits)) droits[k] = { groupes: Array.from(v.groupes), personnes: Array.from(v.personnes) };
    return { groupes: M.groupes, personnes: M.personnes, droits, rapports: M.rapports, applications: M.applications, automatisations: M.automatisations,
             caches_par_l_oeil: Array.from(M.caches), courriels: M.courriels, passages: M.passages,
             courriels_groupes: M.courrielsG, origines: M.origines };
  }
  const garder = () => { if (M && typeof moi !== "undefined" && moi) stocker(moi.adresse + ":/api/admin/droits", exporter()); };
  const chemin = (e) => {
    const p = [];
    for (let x = e; x && x.parentElement && !x.classList.contains("doc-voile"); x = x.parentElement)
      p.unshift(x.tagName + "." + x.className + ":" + Array.prototype.indexOf.call(x.parentElement.children, x));
    return p.join(">");
  };
  const defilees = () => [...document.querySelectorAll(".doc-voile *")].filter((e) => e.scrollTop > 0);
  const redessiner = () => {
    const pos = new Map(defilees().map((e) => [chemin(e), e.scrollTop]));
    garder();
    for (const f of vues) f();
    if (pos.size) for (const e of document.querySelectorAll(".doc-voile *")) { const t = pos.get(chemin(e)); if (t) e.scrollTop = t; }
  };
  const attente = [];
  const cleGeste = (g) => [g.geste, g.automatisation || "", g.colonne || g.groupe || "", g.initiales || ""].join("|");
  function poserLocal(g) {
    if (g.geste === "membre") {
      const p = personne(g.initiales), x = groupe(g.groupe);
      if (p && x) {
        p.groupes = p.groupes.filter((y) => y !== g.groupe).concat(g.dedans ? [g.groupe] : []);
        x.membres = x.membres.filter((y) => y !== g.initiales).concat(g.dedans ? [g.initiales] : []);
      }
    } else if (g.geste === "droit") {
      const x = dr(g.automatisation), cible = personne(g.colonne) ? x.personnes : x.groupes;
      if (g.donne) cible.add(g.colonne); else cible.delete(g.colonne);
    } else if (g.geste === "affichage") {
      if (g.affiche) M.caches.delete(g.automatisation); else M.caches.add(g.automatisation);
    } else if (g.geste === "courriel") poserCourriel(g);
  }
  let depart = null;
  function refaire() {
    charger(JSON.parse(depart));
    for (const g of attente) poserLocal(g);
    if (!attente.length) depart = null;
  }
  function poserEcrit(changer, suivre) {
    if (depart) {
      charger(JSON.parse(depart));
      changer();
      depart = JSON.stringify(exporter());
      if (suivre) attente.splice(0, attente.length, ...attente.map(suivre).filter(Boolean));
      refaire();
      barre();
    } else changer();
    redessiner();
  }
  const memesJours = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  function barre() {
    let b = $("dr-barre");
    if (!b) {
      b = document.body.appendChild(el("div", "dr-barre"));
      b.id = "dr-barre";
      const an = bouton("btn btn-s dr-tout-annuler", "Annuler les changements"), en = bouton("btn dr-enregistrer", "Enregistrer");
      an.addEventListener("click", annulerTout);
      en.addEventListener("click", enregistrer);
      b.append(an, en);
    }
    b.classList.toggle("on", attente.length > 0);
  }
  function mettre(g) {
    if (!attente.length) depart = JSON.stringify(exporter());
    const k = cleGeste(g), i = attente.findIndex((x) => cleGeste(x) === k);
    if (i >= 0) attente.splice(i, 1);
    if (g.geste === "courriel") {
      const d = JSON.parse(depart), avant = ((g.groupe ? d.courriels_groupes : d.courriels)[g.automatisation] || {})[g.groupe || g.initiales] || [];
      if (!memesJours(avant, g.jours)) attente.push(g);
    } else if (i < 0) attente.push(g);
    refaire();
    redessiner();
    barre();
  }
  function annulerTout() {
    attente.length = 0;
    if (depart) refaire();
    redessiner();
    barre();
    note("Changements annulés");
  }
  async function enregistrer() {
    if (!attente.length) return;
    const lot = attente.slice();
    const r = await ecrire({ geste: "lot", gestes: lot });
    if (!r) return;
    const refus = r.refus || [], rangs = new Set(refus.map((x) => x.rang));
    attente.splice(0, lot.length, ...lot.filter((g, i) => !rangs.has(i)));
    refaire();
    attente.length = 0; depart = null;
    redessiner();
    barre();
    note(refus.length ? "Enregistré, sauf : " + refus.map((x) => x.raison).join(" ; ") : "Enregistré");
  }
  window.addEventListener("beforeunload", (e) => { if (attente.length) { e.preventDefault(); e.returnValue = ""; } });
  function membre(ini, g, dedans) { mettre({ geste: "membre", initiales: ini, groupe: g, dedans }); }
  function droit(aut, colonne, donne) { mettre({ geste: "droit", automatisation: aut, colonne, donne }); }
  function affichage(aut, affiche) { mettre({ geste: "affichage", automatisation: aut, affiche }); }
  async function nouvellePersonne(nom, adresse, groupes) {
    const r = await ecrire({ geste: "personne", nom, adresse, groupes });
    if (!r) return null;
    const p = { ini: r.initiales, adresse: r.adresse, nom: r.nom, org: "", groupes: r.groupes.slice(), portail: true };
    poserEcrit(() => {
      M.personnes.push({ ...p, groupes: p.groupes.slice() });
      for (const g of p.groupes) { const x = groupe(g); if (x) x.membres.push(p.ini); }
    });
    note(p.nom + " ajouté" + (p.groupes.length ? " au groupe " + p.groupes.join(", ") : ""));
    return p;
  }
  async function corrigerPersonne(p, nom, adresse) {
    const g = { geste: "corriger", initiales: p.ini };
    if (nom !== p.nom) g.nom = nom;
    if (adresse.toLowerCase() !== p.adresse.toLowerCase()) g.adresse = adresse;
    const r = await ecrire(g);
    if (!r) return false;
    poserEcrit(() => { const x = personne(p.ini); if (x) { x.nom = r.nom; x.adresse = r.adresse; } });
    note(r.nom + " corrigé");
    return true;
  }
  async function retirerPersonne(p) {
    const r = await ecrire({ geste: "retirer", initiales: p.ini });
    if (!r) return false;
    poserEcrit(() => {
      M.personnes = M.personnes.filter((x) => x.ini !== p.ini);
      for (const g of M.groupes) g.membres = g.membres.filter((x) => x !== p.ini);
      for (const d of Object.values(M.droits)) d.personnes.delete(p.ini);
      for (const o of Object.values(M.courriels)) delete o[p.ini];
    }, (g) => g.initiales === p.ini || g.colonne === p.ini ? null : g);
    note(p.nom + " retiré du portail");
    return true;
  }
  async function nouveauGroupe(nom) {
    const r = await ecrire({ geste: "groupe", nom });
    if (!r) return null;
    poserEcrit(() => M.groupes.push({ nom: r.groupe, membres: [] }));
    note("Groupe " + r.groupe + " créé");
    return r.groupe;
  }
  async function changerGroupe(ancien, nouveau) {
    const r = await ecrire(nouveau ? { geste: "groupe", ancien, nouveau } : { geste: "groupe", nom: ancien, retirer: true });
    if (!r) return null;
    const bouger = (s) => { if (s.has(ancien)) { s.delete(ancien); if (nouveau) s.add(nouveau); } };
    poserEcrit(() => {
      for (const d of Object.values(M.droits)) bouger(d.groupes);
      for (const p of M.personnes) p.groupes = [...new Set(p.groupes.map((x) => x === ancien ? nouveau : x).filter(Boolean))];
      for (const o of Object.values(M.courrielsG)) if (ancien in o) { if (nouveau) o[nouveau] = o[ancien]; delete o[ancien]; }
      if (nouveau) groupe(ancien).nom = nouveau; else M.groupes = M.groupes.filter((g) => g.nom !== ancien);
    }, (g) => g.groupe !== ancien && g.colonne !== ancien ? g : !nouveau ? null
      : { ...g, ...(g.groupe === ancien ? { groupe: nouveau } : {}), ...(g.colonne === ancien ? { colonne: nouveau } : {}) });
    note(nouveau ? "Groupe " + ancien + " renommé " + nouveau : "Groupe " + ancien + " supprimé");
    return nouveau || "";
  }

  const SVG = {
    oeil: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    barre: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
    gens: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.4.2 4 1.9 4.5 4.4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  };
  function svg(n) { const s = el("span", "dr-ico"); s.innerHTML = SVG[n]; return s; }
  function oeil(aut, classe) {
    const b = bouton("dr-oeil" + (classe ? " " + classe : ""));
    const m = M.caches.has(aut);
    b.innerHTML = m ? SVG.barre : SVG.oeil;
    b.classList.toggle("off", m);
    b.title = m ? "Masqué pour tout le monde : cliquer pour l'afficher" : "Affiché pour tout le monde : cliquer pour le masquer";
    b.setAttribute("aria-label", b.title);
    b.setAttribute("aria-pressed", String(m));
    b.addEventListener("click", (e) => { e.stopPropagation(); affichage(aut, M.caches.has(aut)); });
    return b;
  }
  function cherche(texte, quand) {
    const l = el("label", "cherche"), i = el("input");
    i.type = "search";
    i.placeholder = texte;
    l.append(el("span", "sr", texte), i);
    i.addEventListener("input", () => quand(i.value.trim().toLowerCase()));
    return l;
  }
  const plat = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function chercheDroite(memoire) {
    const l = cherche("Rechercher", (v) => { memoire.q = v; filtrerDroite(l.parentElement, v); });
    l.classList.add("dr-cd");
    const i = l.querySelector("input");
    i.value = memoire.q || "";
    return l;
  }
  function filtrerDroite(droite, q) {
    if (!droite) return;
    const mots = plat(q).split(/\s+/).filter(Boolean);
    let vus = 0;
    for (const t of droite.querySelectorAll(".d-r")) {
      const ls = [...t.querySelectorAll(".d-rl, .dr-el")];
      if (!ls.length) continue;
      let n = 0;
      for (const l of ls) { const nom = plat((l.querySelector(".dr-en") || l.querySelector("span")).textContent), ok = mots.every((m) => nom.includes(m)); l.hidden = !ok; if (ok) n++; }
      t.hidden = !n; vus += n;
      const h = t.previousElementSibling;
      if (h && h.classList.contains("dr-h")) h.hidden = !n;
    }
    let rien = droite.querySelector(".dr-rien");
    if (!rien) { rien = el("p", "vide dr-rien", "Aucun résultat."); droite.querySelector(".dr-cd").after(rien); }
    rien.hidden = vus > 0 || !mots.length;
  }
  function filtres(defs, quand) {
    const fb = el("div", "gb-barre dr-fb");
    for (const [v, nom] of defs) {
      const b = bouton("gb-o", nom);
      b.setAttribute("aria-pressed", String(v === ""));
      b.addEventListener("click", () => { for (const y of fb.children) y.setAttribute("aria-pressed", String(y === b)); quand(v); });
      fb.append(b);
    }
    return fb;
  }
  function deuxVolets() { const c = el("div", "d-a"), g = el("div", "d-g"), d = el("div", "d-d"); c.append(g, d); return [c, g, d]; }
  function ligneListe(on, titre, sous, choisir) {
    const b = bouton("d-p" + (on ? " on" : ""));
    b.append(el("b", null, titre), el("span", null, sous));
    b.addEventListener("click", choisir);
    return b;
  }
  const stade = (aut) => M.rapports.some((r) => r.automatisation === aut && r.construction) ? "en construction · " : "";
  const trie = () => M.rapports.slice().sort((a, b) => a.sujet.localeCompare(b.sujet, "fr"));

  let fen = null;
  function fermer() {
    if (!fen) return;
    fen.voile.remove();
    document.removeEventListener("keydown", fen.echap);
    vues.delete(fen.rendre);
    fen = null;
  }
  function ouvrir(onglet, ini) {
    fermer();
    const voile = el("div", "doc-voile");
    voile.setAttribute("role", "dialog");
    voile.setAttribute("aria-modal", "true");
    voile.setAttribute("aria-labelledby", "dr-titre");
    const f = el("div", "doc-fen dr-fen");
    const x = boutonCroix("doc-x", 18);
    x.setAttribute("aria-label", "Fermer");
    x.addEventListener("click", fermer);
    const titre = el("h2", null, "Utilisateurs et groupes");
    titre.id = "dr-titre";
    const tete = el("div", "dr-t"), barre = el("div", "gb-barre"), zone = el("div", "dr-z");
    const action = bouton("btn btn-s dr-act");
    let courant = onglet || "u", rendre = null;
    for (const [v, nom] of [["u", "Utilisateurs"], ["g", "Groupes"], ["e", "Emails"]]) {
      const b = bouton("gb-o", nom);
      b.dataset.v = v;
      b.addEventListener("click", () => montrer(v));
      barre.append(b);
    }
    tete.append(barre, el("span", "dr-sp"), action);
    function montrer(v, i) {
      courant = v;
      for (const b of barre.querySelectorAll(".gb-o")) b.setAttribute("aria-pressed", String(b.dataset.v === v));
      const vue = { u: annuaire, g: groupes, e: emails }[v](i);
      zone.replaceChildren(vue.el);
      rendre = vue.rendre;
      fen.rendre = () => rendre && rendre();
      vues.add(fen.rendre);
      action.hidden = !vue.action;
      if (vue.action) { action.replaceChildren(svg("plus"), vue.action[0]); action.onclick = vue.action[1]; }
    }
    f.append(x, titre, tete, zone);
    voile.append(f);
    voile.addEventListener("click", (e) => { if (e.target === voile) fermer(); });
    const echap = (e) => { if (e.key === "Escape") fermer(); };
    document.addEventListener("keydown", echap);
    document.body.append(voile);
    fen = { voile, echap, rendre: null };
    montrer(courant, ini);
    x.focus();
  }

  function annuaire(ini) {
    const [cadre, gauche, droite] = deuxVolets();
    const ul = el("div", "d-l"), memoire = { q: "" };
    let q = "", filtre = "", choisi = ini || (M.personnes.slice().sort(parNom)[0] || {}).ini;
    gauche.append(cherche("Rechercher un utilisateur…", (v) => { q = v; liste(); }),
                  filtres([["", "Tous"], ["sans", "Sans groupe"], ["horsportail", "Sans accès"]], (v) => { filtre = v; liste(); }), ul);
    function liste() {
      ul.replaceChildren(...M.personnes.slice().sort(parNom).filter((p) => {
        if (filtre === "sans" && p.groupes.length) return false;
        if (filtre === "horsportail" && p.portail) return false;
        return !q || (p.nom + " " + p.adresse + " " + p.groupes.join(" ")).toLowerCase().includes(q);
      }).map((p) => ligneListe(p.ini === choisi, p.nom, (p.groupes.join(", ") || "sans groupe") + " · " + nbRapports(p.ini) + " rapports",
                                () => { choisi = p.ini; liste(); fiche(); })));
    }
    function fiche() {
      const p = personne(choisi);
      droite.replaceChildren();
      if (!p) return;
      const gestes = el("div", "dr-gg"), cor = bouton("btn btn-s", "Corriger"), ret = bouton("btn btn-s", "Retirer");
      gestes.append(cor, ret);
      cor.addEventListener("click", () => {
        const f = el("form", "dr-nv"), n = el("input"), a = el("input"), bas = el("div", "dr-gg");
        const ok = bouton("btn btn-s", "Enregistrer"), non = bouton("btn btn-s", "Annuler");
        n.value = p.nom; n.required = true; n.autocomplete = "off"; n.setAttribute("aria-label", "Nom et prénom");
        a.type = "email"; a.value = p.adresse; a.required = true; a.autocomplete = "off"; a.setAttribute("aria-label", "Adresse email");
        ok.type = "submit"; bas.append(ok, non); f.append(n, a, bas); gestes.replaceWith(f); n.focus(); n.select();
        non.addEventListener("click", (e) => { e.preventDefault(); fiche(); });
        f.addEventListener("submit", async (e) => {
          e.preventDefault();
          const nom = n.value.trim(), adresse = a.value.trim();
          if (!nom || (nom === p.nom && adresse === p.adresse)) return fiche();
          if (await corrigerPersonne(p, nom, adresse)) { liste(); fiche(); }
        });
      });
      ret.addEventListener("click", () => {
        const b = el("div", "dr-ng"), oui = bouton("btn btn-s", "Retirer du portail"), non = bouton("btn btn-s", "Annuler");
        b.append(el("p", "dr-c-s", "Retirer « " + p.nom + " » ? Cette personne perd ses groupes, ses droits et ses emails, et ne peut plus se connecter : une session ouverte se ferme."), oui, non);
        gestes.replaceWith(b); non.focus();
        non.addEventListener("click", () => fiche());
        oui.addEventListener("click", async () => { if (await retirerPersonne(p)) { choisi = (M.personnes.slice().sort(parNom)[0] || {}).ini; liste(); fiche(); } });
      });
      droite.append(el("h3", "d-t", p.nom), el("p", "dr-c-s", p.adresse + (p.portail ? "" : " · sans accès au portail")), gestes);
      droite.append(el("h3", "dr-h", "Groupes"));
      const gs = el("div", "dr-chips");
      for (const g of M.groupes) {
        const dedans = p.groupes.includes(g.nom), b = bouton("d-gc" + (dedans ? " on" : ""), g.nom);
        b.setAttribute("aria-pressed", String(dedans));
        b.addEventListener("click", () => membre(p.ini, g.nom, !dedans));
        gs.append(b);
      }
      droite.append(gs, chercheDroite(memoire));
      const ligneDroit = (aut, libelle) => {
        const raisons = parQuoi(aut, p.ini), x = dr(aut);
        const perso = x.personnes.has(p.ini), parGroupe = raisons.filter((y) => y !== "à titre personnel");
        const l = el("label", "d-rl" + (raisons.length ? "" : " non")), i = el("input");
        i.type = "checkbox";
        i.checked = raisons.length > 0;
        i.disabled = parGroupe.length > 0 && !perso;
        if (i.disabled) l.title = "Donné par " + parGroupe.join(", ") + " : retirez-le du groupe pour le lui retirer";
        i.addEventListener("change", () => { const c = i.checked; i.checked = !c; droit(aut, p.ini, c, libelle); });
        l.append(i, el("span", null, libelle), el("span", "dr-c-s", stade(aut).slice(0, raisons.length ? undefined : -3) + (parGroupe.length ? "par " + parGroupe.join(", ") : (perso ? "à titre personnel" : ""))));
        return l;
      };
      const apps = M.applications || [];
      if (apps.length) {
        const n = apps.filter((a) => parQuoi(a.automatisation, p.ini).length).length;
        const ta = el("div", "d-r d-apps");
        for (const a of apps) ta.append(ligneDroit(a.automatisation, a.nom));
        droite.append(el("h3", "dr-h", "Applications · " + n + " sur " + apps.length), ta);
      }
      droite.append(el("h3", "dr-h", "Rapports · " + nbRapports(p.ini) + " sur " + M.rapports.length));
      const t = el("div", "d-r");
      for (const r of trie()) t.append(ligneDroit(r.automatisation, r.sujet));
      droite.append(t);
      const autres = M.automatisations || [];
      droite.classList.add("d-long");
      if (autres.length) {
        const n = autres.filter((a) => parQuoi(a.automatisation, p.ini).length).length, tu = el("div", "d-r d-apps");
        for (const a of autres) tu.append(ligneDroit(a.automatisation, a.nom));
        droite.append(el("h3", "dr-h", "Automatisations sans rapport · " + n + " sur " + autres.length), tu);
      }
      filtrerDroite(droite, memoire.q);
    }
    function nouveau() {
      const f = el("form", "dr-nv");
      const n = el("input"); n.placeholder = "Nom et prénom"; n.required = true; n.autocomplete = "off";
      const a = el("input"); a.type = "email"; a.placeholder = "Adresse email"; a.required = true; a.autocomplete = "off";
      const s = el("select"); s.append(new Option("Sans groupe", ""));
      for (const g of M.groupes) s.append(new Option(g.nom, g.nom));
      const c = el("select"); c.append(new Option("Copier les groupes de…", ""));
      for (const p of M.personnes.slice().sort(parNom)) c.append(new Option(p.nom + (p.groupes.length ? " (" + p.groupes.join(", ") + ")" : ""), p.ini));
      const copie = { groupes: null };
      c.addEventListener("change", () => { const p = personne(c.value); copie.groupes = p ? p.groupes.slice() : null; if (p && p.groupes[0]) s.value = p.groupes[0]; });
      const ok = bouton("btn btn-s", "Ajouter"); ok.type = "submit";
      const msg = el("p", "message");
      f.append(n, a, s, c, ok, msg);
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!n.value.trim() || !a.checkValidity()) { msg.className = "message erreur"; msg.textContent = "Un nom et une adresse email lisibles."; return; }
        const gs = copie.groupes && copie.groupes[0] === s.value ? copie.groupes : (s.value ? [s.value] : []);
        const p = await nouvellePersonne(n.value.trim(), a.value.trim(), gs);
        if (p) { choisi = p.ini; liste(); fiche(); }
      });
      droite.replaceChildren(el("h3", "d-t", "Nouvel utilisateur"), f);
      n.focus();
    }
    liste();
    fiche();
    return { el: cadre, action: ["Nouvel utilisateur", nouveau], rendre: () => { liste(); fiche(); } };
  }

  function groupes() {
    const [cadre, gauche, droite] = deuxVolets();
    const ul = el("div", "d-l"), memoire = { q: "" };
    let q = "", filtre = "", choisi = (M.groupes[0] || {}).nom;
    gauche.append(cherche("Rechercher un groupe…", (v) => { q = v; liste(); }),
                  filtres([["", "Tous"], ["vide", "Sans membre"], ["inutile", "Sans rapport"]], (v) => { filtre = v; liste(); }), ul);
    const nbR = (g) => M.rapports.filter((r) => dr(r.automatisation).groupes.has(g.nom)).length;
    function liste() {
      ul.replaceChildren(...M.groupes.filter((g) => (filtre !== "vide" || !g.membres.length) && (filtre !== "inutile" || !nbR(g))
                                                    && (!q || g.nom.toLowerCase().includes(q))).map((g) =>
        ligneListe(g.nom === choisi, g.nom, g.membres.length + (g.membres.length > 1 ? " membres" : " membre") + " · " + nbR(g) + " rapports",
                   () => { choisi = g.nom; liste(); fiche(); })));
    }
    function fiche() {
      const g = groupe(choisi);
      droite.replaceChildren();
      if (!g) return;
      const gestes = el("div", "dr-gg"), ren = bouton("btn btn-s", "Renommer"), sup = bouton("btn btn-s", "Supprimer");
      gestes.append(ren, sup);
      ren.addEventListener("click", () => {
        const f = el("form", "dr-ng"), n = el("input"), ok = bouton("btn btn-s", "Enregistrer"), non = bouton("btn btn-s", "Annuler");
        n.value = g.nom; n.required = true; n.autocomplete = "off"; n.setAttribute("aria-label", "Nouveau nom du groupe"); ok.type = "submit";
        f.append(n, ok, non); gestes.replaceWith(f); n.focus(); n.select();
        non.addEventListener("click", (e) => { e.preventDefault(); fiche(); });
        f.addEventListener("submit", async (e) => { e.preventDefault(); const v = n.value.trim();
          if (!v || v === g.nom) return fiche();
          const r = await changerGroupe(g.nom, v); if (r) { choisi = r; liste(); fiche(); } });
      });
      sup.addEventListener("click", () => {
        const b = el("div", "dr-ng"), oui = bouton("btn btn-s", "Supprimer le groupe"), non = bouton("btn btn-s", "Annuler");
        const n = g.membres.length;
        b.append(el("p", "dr-c-s", "Supprimer « " + g.nom + " » ? " + (n ? (n > 1 ? "Ses " + n + " membres le quittent" : "Son membre le quitte")
          + " et ne gardent que les rapports ouverts par un autre groupe ou à titre personnel." : "Il n'a aucun membre.")), oui, non);
        gestes.replaceWith(b); non.focus();
        non.addEventListener("click", () => fiche());
        oui.addEventListener("click", async () => { const r = await changerGroupe(g.nom, ""); if (r !== null) { choisi = (M.groupes[0] || {}).nom; liste(); fiche(); } });
      });
      droite.append(el("h3", "d-t", g.nom), gestes, el("h3", "dr-h", "Membres · " + g.membres.length));
      const s = el("select", "dr-add");
      s.setAttribute("aria-label", "Ajouter un membre à " + g.nom);
      s.append(new Option("+ membre", ""));
      for (const p of M.personnes.slice().sort(parNom)) if (!g.membres.includes(p.ini)) s.append(new Option(p.nom, p.ini));
      s.addEventListener("change", () => { if (s.value) membre(s.value, g.nom, true); });
      const c = el("div", "dr-chips");
      for (const i of g.membres) {
        const p = personne(i) || { nom: i }, ch = el("span", "dr-chip", p.nom), x = boutonCroix("dr-chip-x", 12);
        x.title = "Retirer " + p.nom + " de " + g.nom;
        x.setAttribute("aria-label", x.title);
        x.addEventListener("click", () => membre(i, g.nom, false));
        ch.append(x);
        c.append(ch);
      }
      droite.append(s, c, chercheDroite(memoire));
      const section = (titre, lignes) => {
        if (!lignes.length && titre !== "Rapports") return;
        const t = el("div", titre === "Rapports" ? "d-r" : "d-r d-apps");
        for (const [aut, nom] of lignes) {
          const on = dr(aut).groupes.has(g.nom), l = el("label", "d-rl" + (on ? "" : " non")), i = el("input");
          i.type = "checkbox";
          i.checked = on;
          i.addEventListener("change", () => { i.checked = on; droit(aut, g.nom, !on, nom); });
          l.append(i, el("span", null, nom), el("span", "dr-c-s", stade(aut) + qui(aut).size + " pers."));
          t.append(l);
        }
        droite.append(el("h3", "dr-h", titre + " · " + lignes.filter(([a]) => dr(a).groupes.has(g.nom)).length + " sur " + lignes.length), t);
      };
      droite.classList.add("d-long");
      section("Applications", (M.applications || []).map((a) => [a.automatisation, a.nom]));
      section("Rapports", trie().map((r) => [r.automatisation, r.sujet]));
      section("Automatisations sans rapport", (M.automatisations || []).map((a) => [a.automatisation, a.nom]));
      filtrerDroite(droite, memoire.q);
    }
    function nouveau() {
      const f = el("form", "dr-ng"), n = el("input");
      n.placeholder = "Nom du groupe"; n.required = true; n.autocomplete = "off";
      const ok = bouton("btn btn-s", "Créer"); ok.type = "submit";
      f.append(n, ok);
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!n.value.trim()) return;
        const nom = await nouveauGroupe(n.value.trim());
        if (nom) { choisi = nom; liste(); fiche(); }
      });
      droite.replaceChildren(el("h3", "d-t", "Nouveau groupe"), f,
                             el("p", "dr-c-s", "Un groupe sans membre ne peut pas encore recevoir de rapport : ajoutez-lui d'abord ses membres."));
      n.focus();
    }
    liste();
    fiche();
    return { el: cadre, action: ["Nouveau groupe", nouveau], rendre: () => { liste(); fiche(); } };
  }

  const JOURS = [["lun", "LU"], ["mar", "MA"], ["mer", "ME"], ["jeu", "JE"], ["ven", "VE"], ["sam", "SA"], ["dim", "DI"]];
  const OUVRES = ["lun", "mar", "mer", "jeu", "ven"];
  const joursDe = (aut, ini) => (M.courriels[aut] || {})[ini] || [];
  const nbEmails = (ini) => Object.keys(M.courriels).filter((a) => joursDe(a, ini).length).length;
  const joursG = (aut, nom) => (M.courrielsG[aut] || {})[nom] || [];
  const nbEmailsG = (nom) => Object.keys(M.courrielsG).filter((a) => joursG(a, nom).length).length;
  const origine = (aut, ini) => (M.origines[aut] || {})[ini];
  function herite(aut, ini) {
    const p = personne(ini), s = new Set();
    for (const g of (p ? p.groupes : [])) for (const j of joursG(aut, g)) s.add(j);
    return JOURS.map(([c]) => c).filter((c) => s.has(c));
  }
  function recalculer(aut) {
    M.courriels[aut] = M.courriels[aut] || {};
    for (const p of M.personnes) {
      const o = origine(aut, p.ini);
      if (o === "propre" || !qui(aut).has(p.ini)) continue;
      const j = o === "aucun" ? [] : herite(aut, p.ini);
      if (j.length) M.courriels[aut][p.ini] = j; else delete M.courriels[aut][p.ini];
    }
  }
  function poserCourriel(g) {
    const aut = g.automatisation, ini = g.initiales, jours = JOURS.map(([c]) => c).filter((c) => g.jours.includes(c));
    if (g.groupe) {
      M.courrielsG[aut] = M.courrielsG[aut] || {};
      if (jours.length) M.courrielsG[aut][g.groupe] = jours; else delete M.courrielsG[aut][g.groupe];
      recalculer(aut);
      return;
    }
    M.courriels[aut] = M.courriels[aut] || {};
    M.origines[aut] = M.origines[aut] || {};
    if (jours.length) { M.courriels[aut][ini] = jours; M.origines[aut][ini] = "propre"; return; }
    delete M.courriels[aut][ini];
    if (herite(aut, ini).length) M.origines[aut][ini] = "aucun"; else delete M.origines[aut][ini];
  }
  const courriel = (aut, ini, jours) => mettre({ geste: "courriel", automatisation: aut, initiales: ini, jours });
  const courrielGroupe = (aut, nom, jours) => mettre({ geste: "courriel", automatisation: aut, groupe: nom, jours });
  const avecEmail = () => trie().concat((M.automatisations || []).filter((a) => a.email).map((a) => ({ automatisation: a.automatisation, sujet: a.nom })));
  function emails(ini) {
    const [cadre, gauche, droite] = deuxVolets();
    const ul = el("div", "d-l"), memoire = { q: "" };
    let mode = "u", q = "", filtre = "", choisi = ini || (M.personnes.slice().sort(parNom)[0] || {}).ini, choisiG = (M.groupes.slice().sort(parNom)[0] || {}).nom;
    const champ = cherche("Rechercher un utilisateur…", (v) => { q = v; liste(); });
    gauche.append(filtres([["", "Utilisateurs"], ["g", "Groupes"]], (v) => {
                    mode = v || "u"; const i = champ.querySelector("input"); if (i) i.placeholder = mode === "g" ? "Rechercher un groupe…" : "Rechercher un utilisateur…";
                    liste(); fiche(); }),
                  champ, filtres([["", "Tous"], ["avec", "Avec email"], ["sans", "Sans email"]], (v) => { filtre = v; liste(); }), ul);
    function liste() {
      if (mode === "g") {
        ul.replaceChildren(...M.groupes.slice().sort(parNom).filter((g) => {
          const n = nbEmailsG(g.nom);
          if ((filtre === "avec" && !n) || (filtre === "sans" && n)) return false;
          return !q || g.nom.toLowerCase().includes(q);
        }).map((g) => { const n = nbEmailsG(g.nom);
          return ligneListe(g.nom === choisiG, g.nom, (n ? n + (n > 1 ? " emails" : " email") : "aucun email") + " · " + g.membres.length + (g.membres.length > 1 ? " membres" : " membre"),
                            () => { choisiG = g.nom; liste(); fiche(); }); }));
        return;
      }
      ul.replaceChildren(...M.personnes.slice().sort(parNom).filter((p) => {
        if (filtre === "avec" && !nbEmails(p.ini)) return false;
        if (filtre === "sans" && nbEmails(p.ini)) return false;
        return !q || (p.nom + " " + p.adresse).toLowerCase().includes(q);
      }).map((p) => { const n = nbEmails(p.ini);
        return ligneListe(p.ini === choisi, p.nom, n ? n + (n > 1 ? " emails" : " email") : "aucun email", () => { choisi = p.ini; liste(); fiche(); }); }));
    }
    function ligneEmail(a, nom, jours, sous, poser) {
      const passe = M.passages[a] && M.passages[a].length ? M.passages[a] : OUVRES;
      const l = el("div", "dr-el" + (jours.length ? "" : " non"));
      const sw = el("label", "dr-sw2"), i = el("input");
      i.type = "checkbox";
      i.checked = jours.length > 0;
      i.setAttribute("aria-label", (jours.length ? "Arrêter l'email de « " : "Envoyer l'email de « ") + nom + " »");
      sw.title = jours.length ? "Reçoit l'email : cliquer pour l'arrêter" : "Ne reçoit pas l'email : cliquer pour l'envoyer";
      sw.append(i, el("i"));
      i.addEventListener("change", () => { i.checked = jours.length > 0; poser(jours.length ? [] : passe.filter((x) => OUVRES.includes(x))); });
      const js = el("span", "dr-js");
      for (const [code, court] of JOURS) {
        const on = jours.includes(code), ok = passe.includes(code), b = bouton("dr-j1" + (on ? " on" : ""), court);
        b.disabled = !ok || !jours.length;
        b.setAttribute("aria-pressed", String(on));
        if (!ok) b.title = "Pas d'exécution ce jour-là";
        b.addEventListener("click", () => poser(on ? jours.filter((x) => x !== code) : jours.concat([code])));
        js.append(b);
      }
      const en = el("span", "dr-en", nom);
      if (sous) en.append(el("span", "dr-or tag " + sous[1], sous[0]));
      l.append(sw, en, js);
      return l;
    }
    function fiche() {
      droite.replaceChildren();
      if (mode === "g") {
        const g = groupe(choisiG);
        if (!g) return;
        const ids = avecEmail().filter((r) => dr(r.automatisation).groupes.has(g.nom));
        droite.append(el("h3", "d-t", g.nom), el("p", "dr-c-s", "Groupe · " + g.membres.map((i) => (personne(i) || { nom: i }).nom).join(", ")), chercheDroite(memoire),
                      el("h3", "dr-h", "Emails du groupe · " + ids.filter((r) => joursG(r.automatisation, g.nom).length).length + " sur " + ids.length + " rapports"));
        const t = el("div", "d-r");
        for (const r of ids) {
          t.append(ligneEmail(r.automatisation, r.sujet, joursG(r.automatisation, g.nom), null,
                              (j) => courrielGroupe(r.automatisation, g.nom, j)));
        }
        if (!ids.length) t.append(el("p", "vide", "Aucun rapport : donnez d'abord un rapport à ce groupe (onglet Groupes)."));
        droite.append(t, el("p", "dr-c-s", "Chaque membre reçoit ces emails, sauf s'il les règle autrement pour lui."));
        filtrerDroite(droite, memoire.q);
        return;
      }
      const p = personne(choisi);
      if (!p) return;
      const auts = {};
      for (const r of avecEmail()) if (parQuoi(r.automatisation, p.ini).length) (auts[r.automatisation] = auts[r.automatisation] || []).push(r.sujet);
      const ids = Object.keys(auts);
      droite.append(el("h3", "d-t", p.nom), el("p", "dr-c-s", p.adresse), chercheDroite(memoire), el("h3", "dr-h", "Emails · " + nbEmails(p.ini) + " sur " + ids.length + " rapports"));
      const t = el("div", "d-r");
      for (const a of ids) {
        const jours = joursDe(a, p.ini), o = origine(a, p.ini), deG = p.groupes.filter((g) => joursG(a, g).length);
        const sous = o === "aucun" ? ["retiré pour cette personne", "t-ambre"] : o === "propre" && deG.length ? ["ajusté pour cette personne", "t-ambre"]
          : !o && jours.length && deG.length ? ["comme son groupe " + deG.join(", "), "t-vert"] : null;
        t.append(ligneEmail(a, auts[a].join(" · "), jours, sous,
                            (j) => courriel(a, p.ini, j)));
      }
      if (!ids.length) t.append(el("p", "vide", "Aucun rapport : donnez-lui d'abord un groupe ou un rapport."));
      droite.append(t);
      filtrerDroite(droite, memoire.q);
    }
    liste();
    fiche();
    return { el: cadre, action: null, rendre: () => { liste(); fiche(); } };
  }

  const administre = () => localStorage.getItem(CLE_ADMIN) !== "0";
  function poserBandeau() {
    const av = $("avatar");
    if (!av || document.querySelector(".dr-haut")) return;
    const u = bouton("comme-o dr-haut");
    u.append(svg("gens"), "Utilisateurs");
    u.addEventListener("click", () => ouvrir("u"));
    const outils = $("plus-outils");
    if (outils) outils.append(u); else av.before(u);
    document.body.classList.add("dr-on");
    document.body.classList.toggle("dr-admin", administre());
  }
  function petitOeil() {
    const av = $("avatar");
    if (!av || document.querySelector(".dr-voir")) return;
    const b = bouton("dr-voir");
    b.innerHTML = SVG.oeil;
    const dire = () => {
      const a = administre();
      b.setAttribute("aria-pressed", String(a));
      b.title = a ? "Cacher qui voit chaque ligne" : "Afficher qui voit chaque ligne";
      b.setAttribute("aria-label", b.title);
    };
    b.addEventListener("click", () => {
      localStorage.setItem(CLE_ADMIN, administre() ? "0" : "1");
      document.body.classList.toggle("dr-admin", administre());
      dire();
    });
    dire();
    av.before(b);
  }
  function compte(aut, sujet) {
    const n = bouton("d-n");
    const poser = () => { const k = qui(aut).size; n.textContent = String(k); n.title = k + (k > 1 ? " personnes" : " personne") + " : voir qui"; n.setAttribute("aria-label", n.title); };
    poser();
    vues.add(poser);
    n.addEventListener("click", (e) => {
      e.stopPropagation();
      const s = qui(aut);
      const corps = el("div", "dr-ed");
      corps.append(el("p", "dr-tot", s.size + (s.size > 1 ? " personnes voient ce rapport" : " personne voit ce rapport")));
      for (const p of Array.from(s).map(personne).filter(Boolean).sort(parNom)) {
        corps.append(ligneListe(false, p.nom, parQuoi(aut, p.ini).join(", "), () => { fermerQui(); ouvrir("u", p.ini); }));
      }
      const voile = el("div", "doc-voile"), f = el("div", "doc-fen dr-fen-qui"), x = boutonCroix("doc-x", 18);
      voile.setAttribute("role", "dialog");
      voile.setAttribute("aria-modal", "true");
      x.setAttribute("aria-label", "Fermer");
      const fermerQui = () => voile.remove();
      x.addEventListener("click", fermerQui);
      voile.addEventListener("click", (e2) => { if (e2.target === voile) fermerQui(); });
      f.append(x, el("h2", null, "Qui voit « " + sujet + " »"), corps);
      voile.append(f);
      document.body.append(voile);
      x.focus();
    });
    return n;
  }
  function poserLignes() {
    for (const r of document.querySelectorAll("tr[data-aut], .tiroir-l[data-auto], .tiroir-l[data-agent]")) {
      const aut = r.dataset.aut || r.dataset.auto || r.dataset.agent, ou = r.querySelector("th, .la-nom");
      if (r.dataset.dr || !aut || !ou) continue;
      r.dataset.dr = "1";
      const nom = (r.querySelector(".nom-t, .lb-o") || ou).textContent.trim();
      const g = el("span", "dr-l"), o = el("span", "dr-oeil-p");
      const poser = () => { o.replaceChildren(oeil(aut)); r.classList.toggle("dr-masque", M.caches.has(aut)); };
      poser();
      vues.add(poser);
      g.append(o);
      if (!r.dataset.agent || M.droits[aut]) g.append(compte(aut, nom));
      g.addEventListener("click", (e) => e.stopPropagation());
      const fleche = ou.querySelector(":scope > .rf-col"), ligne = ou.querySelector(":scope > .nom-l");
      if (ligne) ligne.prepend(g); else if (fleche) fleche.after(g); else ou.prepend(g);
      ou.classList.add("dr-ou");
      petitOeil();
    }
  }

  let demande = false, allume = false;
  function allumer(d) {
    charger(d);
    if (allume) { for (const f of vues) f(); return; }
    allume = true;
    poserBandeau();
    poserLignes();
    new MutationObserver(() => { poserBandeau(); poserLignes(); }).observe(document.body, { childList: true, subtree: true });
  }
  async function demarrer() {
    if (demande || typeof moi === "undefined" || !moi || !moi.voir_comme || moi.comme) return;
    demande = true;
    const cle = moi.adresse + ":/api/admin/droits", garde = relire(cle);
    if (garde && Array.isArray(garde.personnes)) allumer(garde);
    const r = await appeler("GET", "/api/admin/droits");
    if (r.statut !== 200 || !r.donnees || !Array.isArray(r.donnees.personnes)) {
      if (garde && (r.statut === 403 || r.statut === 503)) { oublier(cle); location.reload(); }
      return;
    }
    stocker(cle, r.donnees);
    if (occupe || attente.length || (garde && JSON.stringify(garde) === JSON.stringify(r.donnees))) return;
    allumer(r.donnees);
  }
  const guet = new MutationObserver(() => { if ($("avatar") && $("avatar").textContent) { guet.disconnect(); demarrer(); } });
  document.addEventListener("DOMContentLoaded", () => {
    if ($("avatar") && $("avatar").textContent) demarrer();
    else guet.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  return { ouvrir };
})();

"use strict";

const SOURCE_ENVOIS = { chemin: "/api/envois", verifier: (d) => Array.isArray(d.envois) };
const RESULTATS = { parti: ["Parti", "t-vert"], partiel: ["Partiel", "t-ambre"], "en echec": ["En échec", "t-rouge"] };
const estCode = (e) => /code de connexion$/.test(e.motif || "");
const estSuivi = (e) => /^(\[Statut Ticket Portail des Rapports\]|(Tickets? \d+(?:, \d+)* (?:reçus?|qualifiés?|cadrés?|chiffrés?|acceptés?|en construction|livrés?, à vérifier|résolus?|en attente de votre retour|bloqués?|refusés?|mis à jour)|Demandes? \d+(?:, \d+)* (?:reçues?|qualifiées?|cadrées?|chiffrées?|acceptées?|en construction|livrées?, à vérifier|résolues?|en attente de votre retour|bloquées?|refusées?|mises? à jour)|Demande (?:reçue|qualifiée|cadrée|chiffrée|acceptée|en construction|livrée, à vérifier|résolue|en attente de votre retour|bloquée|refusée|mise à jour)|Ticket (?:reçu|qualifié|cadré|chiffré|accepté|en construction|livré, à vérifier|résolu|en attente de votre retour|bloqué|refusé|mis à jour|en cours d'analyse|en attente de décision)|Tickets? \d+(?:, \d+)* (?:en cours d'analyse|en attente de décision))(?: · .+)?$)/i.test(e.objet || "");
const GROUPES_ENVOI = [["", "Tous", () => true],
                       ["rapports", "Rapports", (e) => / ?rapport /.test(" " + (e.motif || ""))],
                       ["suivi", "Suivi des tickets", estSuivi],
                       ["questions", "Questions au métier", (e) => !!e.question],
                       ["codes", "Codes de connexion", estCode],
                       ["echecs", "En échec", (e) => e.resultat !== "parti"]];
const filtresEnvois = { g: "", q: "" };

function tagEnvoi(e) {
  const [mot, classe] = RESULTATS[e.resultat] || [e.resultat || "?", "t-ferme"];
  return el("span", "tag " + classe, mot);
}

function motifSansClient(e) {
  const m = String(e.motif || "");
  return m.includes(" · ") && !/^(rapport|code)/.test(m) ? m.slice(m.indexOf(" · ") + 3) : m;
}

const ETAPES_QUESTION = { question: "Question", rappel: "Rappel", resultat: "Résultat" };
function etapeQuestion(q) {
  return (ETAPES_QUESTION[q.etape] || q.etape) + (q.etape === "rappel" && q.rappel > 1 ? ` ${q.rappel}` : "") + ` · ${q.numero || q.cle}.${q.rang}`;
}
function reponseQuestion(q) {
  if (q.reponse === false) return q.etat === "close" || q.etat === "sans_objet" ? "Fermée sans réponse" : "Sans réponse";
  if (!q.reponse) return "";
  const p = parties(q.reponse.le), quand = p ? `${p.day}/${p.month} à ${p.hour}:${p.minute}` : q.reponse.le;
  return `Répondue par ${q.reponse.nom} le ${quand}` + (q.reponse.libelle ? ` : ${q.reponse.libelle}` : "");
}

function pourquoi(e) {
  if (e.question) {
    const td = el("td", null, etapeQuestion(e.question));
    const rep = reponseQuestion(e.question);
    if (rep) td.append(el("br"), el("span", "discret", e.question.reponse ? "Répondue" : rep));
    return td;
  }
  const m = motifSansClient(e);
  const r = m.match(/^rapport (\S+)/);
  if (r) {
    const td = el("td", null, "Rapport ");
    td.append(el("span", "mono discret", r[1].replace(/^AUT_/, "")));
    return td;
  }
  if (estSuivi(e)) {
    const t = String(e.objet || "").match(/(?:Tickets?|Demandes?) ([\d, ]*\d)/);
    return el("td", null, "Suivi de ticket" + (t ? ` · ${t[1]}` : ""));
  }
  return el("td", null, estCode(e) ? "Code de connexion" : (m || e.appelant || "—"));
}

function adresses(texte) {
  return String(texte || "").split(",").map((x) => x.trim()).filter(Boolean);
}

function aQui(e) {
  const a = adresses(e.destinataires);
  return a.length === 1 ? a[0].split("@")[0] : `${a.length} destinataires`;
}

const jourEnvoi = (e) => jourDe(e.le) || String(e.le || "").slice(0, 10);
const heureEnvoi = (e) => { const p = parties(e.le); return p ? `${p.hour}:${p.minute}` : String(e.le || "").slice(11, 16); };

function jourLisible(iso) {
  const d = new Date(iso + "T12:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const t = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function vueEnvois(d) {
  const titre = el("h1", null, "Emails");
  if (d.registre === "absent" || !d.envois.length) {
    return [titre, vueVide("Aucun email enregistré pour l'instant",
      "Chaque email automatique envoyé aux équipes s'inscrira ici : à qui, quand, pourquoi, et s'il est parti.")];
  }
  const liste = d.envois;
  const barre = el("div", "gb-barre");
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "Nature");
  for (const [v, texte, garde] of GROUPES_ENVOI) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, liste.filter(garde).length));
    b.dataset.v = v;
    b.addEventListener("click", () => { filtresEnvois.g = v; filtrer(); });
    barre.append(b);
  }
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher un email"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = filtresEnvois.q;
  champ.addEventListener("input", () => { filtresEnvois.q = champ.value.trim().toLowerCase(); filtrer(); });
  lab.append(champ);
  const outils = el("div", "outils ligne rt-outils");
  outils.append(barre, el("span", "rt-sp"), lab);

  const carte = el("div", "carte gd-c");
  const table = el("table", "gd ev");
  const cg = el("colgroup");
  for (const w of ["6rem", "", "14rem", "13rem", "8rem"]) {
    const c = el("col");
    if (w) c.style.width = w;
    cg.append(c);
  }
  const thead = el("thead");
  const tr = el("tr");
  for (const texte of ["Heure", "Email", "Objet", "À qui", "Résultat"]) {
    const th = el("th", null, texte);
    th.scope = "col";
    tr.append(th);
  }
  thead.append(tr);
  table.append(cg, thead);
  colonnesAuContenu(table, 2, true);
  repartirColonnes(table, "b");
  const groupes = [];
  for (const jour of [...new Set(liste.map(jourEnvoi))]) {
    const duJour = liste.filter((e) => jourEnvoi(e) === jour);
    const tb = el("tbody");
    const bande = el("tr", "gd-b");
    const th = el("th", null, jourLisible(jour));
    th.colSpan = 5;
    th.scope = "rowgroup";
    const cpt = el("span", "g-cpt", duJour.length);
    cpt.append(el("span", "sr", duJour.length > 1 ? " emails" : " email"));
    th.append(" ", cpt);
    bande.append(th);
    tb.append(bande);
    const lignes = duJour.map((e) => {
      const l = el("tr", "rt-l");
      l.tabIndex = 0;
      l.setAttribute("aria-label", `${e.objet || "Sans objet"}, ${(RESULTATS[e.resultat] || [e.resultat])[0]} : voir le détail`);
      const r = el("td");
      r.append(tagEnvoi(e));
      l.append(el("td", "mono gd-date", heureEnvoi(e)), el("td", "rt-o", e.objet || "Sans objet"), pourquoi(e),
               el("td", null, aQui(e)), r);
      l.addEventListener("click", (ev) => { ev.stopPropagation(); ouvrirEnvoi(e, l); });
      l.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrirEnvoi(e, l); } });
      tb.append(l);
      return [l, e];
    });
    table.append(tb);
    groupes.push([tb, cpt, lignes]);
  }
  carte.append(table);
  const vide = el("p", "vide", "Aucun email ne correspond.");
  vide.hidden = true;

  function filtrer() {
    for (const b of barre.children) b.setAttribute("aria-pressed", String(b.dataset.v === filtresEnvois.g));
    const garde = (GROUPES_ENVOI.find((g) => g[0] === filtresEnvois.g) || GROUPES_ENVOI[0])[2];
    let total = 0;
    for (const [tb, cpt, lignes] of groupes) {
      let n = 0;
      for (const [l, e] of lignes) {
        const texte = `${e.objet} ${e.destinataires} ${e.copie} ${e.motif}`.toLowerCase();
        const ok = garde(e) && (!filtresEnvois.q || texte.includes(filtresEnvois.q));
        l.hidden = !ok;
        n += ok ? 1 : 0;
      }
      tb.hidden = n === 0;
      cpt.firstChild.textContent = n;
      total += n;
    }
    vide.hidden = total > 0;
    carte.hidden = total === 0;
  }
  filtrer();
  const tete = el("div", "tete-fixe");
  tete.append(titre, outils);
  return [figerTete(tete), carte, vide];
}

function ouvrirEnvoi(e, depuis) {
  const titre = el("h2", null, e.objet || "Sans objet");
  titre.id = "panneau-titre";
  const champs = el("dl", "ml-t");
  const copie = adresses(e.copie);
  const lignes = [["De", e.expediteur || e.boite || "—"],
                  ["À", adresses(e.destinataires).join(", ") || "—"]];
  if (copie.length) lignes.push(["Copie", copie.join(", ")]);
  lignes.push(["Objet", e.objet || "Sans objet"], ["Envoyé", `${jourLisible(jourEnvoi(e))} à ${heureEnvoi(e)}`]);
  for (const [mot, valeur] of lignes) champs.append(el("dt", null, mot), el("dd", null, valeur));
  const etat = el("p", "ml-e");
  const pq = motifSansClient(e);
  etat.append(tagEnvoi(e), el("span", null, (pq.charAt(0).toUpperCase() + pq.slice(1)) || e.appelant || "—"));
  if (e.pieces) etat.append(el("span", null, pluriel(Number(e.pieces), "pièce jointe", "pièces jointes")));
  if (e.raison) etat.append(el("span", "ml-r", e.raison));
  if (e.question) {
    const q = e.question, rep = reponseQuestion(q);
    champs.append(el("dt", null, "Question"), el("dd", null, `${etapeQuestion(q)}${q.objet ? " · " + q.objet : ""}`));
    if (rep) champs.append(el("dt", null, "Réponse"), el("dd", null, rep));
  }
  const corps = el("div", "ml-c");
  const attente = el("p", "chargement", "Chargement du message…");
  corps.append(attente);
  ouvrirPanneau("envoi", [titre, champs, etat, corps], depuis);
  appeler("GET", "/api/envois/" + encodeURIComponent(e.id) + "/corps").then(({ statut, donnees }) => {
    if (panneauMode !== "envoi" || !document.contains(attente)) return;
    if (statut === 401) return sessionPerdue();
    const html = statut === 200 && donnees && donnees.corps_html;
    if (html) {
      const cadre = el("iframe", "ml-cadre");
      cadre.setAttribute("sandbox", "");
      cadre.title = "Le message : " + (e.objet || "Sans objet");
      cadre.srcdoc = (/<head(\s[^>]*)?>/i.test(html) ? "" : "<style>body{margin:0}</style>") + html;
      attente.replaceWith(cadre);
      return;
    }
    const texte = el("div", "ml-texte", e.apercu || "—");
    attente.replaceWith(texte, el("p", "ml-n", statut === 200 ? "Seul le texte de cet email a été gardé, sans sa mise en forme." : PANNE_SERVICE));
  });
}

demarrer(async () => {
  if (!moi.onglet_envois) {
    poser([el("h1", null, "Emails"), vueVide("Emails réservés",
      "Les emails envoyés par le portail sont réservés à son administrateur.")], true);
    return;
  }
  await suivre([SOURCE_ENVOIS], (d, premier) => poser(vueEnvois(d[0]), premier));
});

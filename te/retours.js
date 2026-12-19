"use strict";

var menus=(function(){
 function opts(el){var r=toutes(el),C=[],haut=[],pris={};try{C=JSON.parse(el.dataset.candidats||'[]');}catch(e){}
  C.forEach(function(c){var o=r.filter(function(x){return x.v.split(' · ')[0]===c.code;})[0]||(r.length?null:{v:c.code,t:c.code});if(!o||pris[o.v])return;pris[o.v]=1;
   haut.push({v:o.v,t:o.t,g:'Déjà choisis pour ce fournisseur',n:c.ailleurs?'autres sociétés':c.fois+' fois'});});
  return haut.length?haut.concat(r.filter(function(x){return !pris[x.v];}).map(function(x){return {v:x.v,t:x.t,s:x.s,n:x.n,g:x.g||'Toutes les valeurs'};})):r;}
 function toutes(el){if(el.tagName==='SELECT'){var r=[];[].forEach.call(el.querySelectorAll('option'),function(o){if(o.value===''){if(el.closest('.choix'))r.push({v:'',t:'Tous'});else if(el.dataset.aucun&&el.value)r.push({v:'',t:el.dataset.aucun});return;}
   r.push({v:o.value,t:o.textContent,g:o.parentNode.tagName==='OPTGROUP'?o.parentNode.label:''});});return r;}
  var dl=document.getElementById(el.getAttribute('list'));
  return dl?[].map.call(dl.options,function(o){return {v:o.value,t:o.value,s:o.label&&o.label!==o.value?o.label:'',n:o.dataset.note||''};}):[];}
 function vide(el){if(el.tagName==='SELECT'&&el.options[0]&&el.options[0].value==='')return el.options[0].textContent;return el.getAttribute('placeholder')||'Choisir…';}
 function poser(el){if(el.dataset.menu)return;el.dataset.menu='1';
  var w=document.createElement('div'),b=document.createElement('button'),p=document.createElement('div'),q=document.createElement('input'),ul=document.createElement('div');
  w.className='dd';b.type='button';b.className='dd-b';b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded','false');
  if(el.getAttribute('aria-label'))b.setAttribute('aria-label',el.getAttribute('aria-label'));if(el.hasAttribute('data-ecrit'))b.setAttribute('data-ecrit','');
  p.className='dd-p';p.hidden=true;p.tabIndex=-1;q.className='dd-q';q.type='search';q.placeholder='Chercher…';q.autocomplete='off';q.setAttribute('aria-label','Chercher');
  ul.className='dd-l';ul.setAttribute('role','listbox');p.append(q,ul);var vu=-1;
  function montrer(){var o=null;if(el.value)o=opts(el).filter(function(x){return x.v===el.value;})[0];
   b.textContent=o?o.t:(el.value||vide(el));b.title=el.value?b.textContent:(el.title||'');b.classList.toggle('vide',!el.value);
   b.classList.toggle('faux',el.classList.contains('faux'));b.disabled=el.disabled;}
  function na(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
  function rendre(){var O=opts(el),f=na(q.value.trim()),n=0,plus=0,g=null;ul.innerHTML='';vu=-1;q.hidden=O.length<=8&&!f;
   var fc=f.replace(/[\s.]/g,''),num=/^\d{9,14}$/.test(fc)?fc.slice(0,9):'';
   O.forEach(function(o){var tx=na(o.t+' '+(o.s||''));if(f&&tx.indexOf(f)<0&&!(num&&tx.replace(/[\s.]/g,'').indexOf(num)>=0))return;if(n>=200){plus++;return;}n++;
    if(o.g&&o.g!==g){g=o.g;var h=document.createElement('div');h.className='dd-g';h.textContent=g;ul.appendChild(h);}
    var r=document.createElement('div');r.className='dd-o'+(o.v===el.value?' on':'');r.setAttribute('role','option');r.dataset.v=o.v;
    var t=document.createElement('span');t.textContent=o.t;t.title=o.t;r.appendChild(t);var pt=[o.s,o.n].filter(Boolean).join(' · ');if(pt){var s=document.createElement('small');s.textContent=pt;r.appendChild(s);}
    r.addEventListener('mousedown',function(e){e.preventDefault();choisir(o.v);});ul.appendChild(r);});
   if(!n){var z=document.createElement('div');z.className='dd-rien';z.textContent=O.length?'Aucun résultat':'Aucun choix pour l’instant';ul.appendChild(z);}
   if(plus){var m=document.createElement('div');m.className='dd-rien';m.textContent=plus+' de plus : préciser la recherche';ul.appendChild(m);}}
  function choisir(v){el.value=v;fermer();montrer();b.focus();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}
  function fermer(){p.hidden=true;b.setAttribute('aria-expanded','false');}
  function ouvrir(){if(el.disabled)return;document.querySelectorAll('.dd-p').forEach(function(x){if(x!==p)x.hidden=true;});
   el.dispatchEvent(new FocusEvent('focus'));el.dispatchEvent(new FocusEvent('focusin',{bubbles:true}));
   q.value='';p.classList.remove('dd-haut');p.hidden=false;b.setAttribute('aria-expanded','true');rendre();
   var cad=w.closest('.det')||document.documentElement,bas=Math.min(innerHeight,cad.getBoundingClientRect().bottom),rb=b.getBoundingClientRect();
   if(getComputedStyle(p).position==='absolute'&&rb.bottom+p.offsetHeight+8>bas&&rb.top-p.offsetHeight-8>Math.max(0,cad.getBoundingClientRect().top))p.classList.add('dd-haut');
   var on=ul.querySelector('.dd-o.on');if(on)on.scrollIntoView({block:'nearest'});
   if(!q.hidden)q.focus();else p.focus();}
  p.addEventListener('keydown',function(e){var rs=ul.querySelectorAll('.dd-o');
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!rs.length)return;vu=Math.max(0,Math.min(rs.length-1,vu+(e.key==='ArrowDown'?1:-1)));
    rs.forEach(function(x,j){x.classList.toggle('vu',j===vu);});rs[vu].scrollIntoView({block:'nearest'});}
   else if(e.key==='Enter'){e.preventDefault();var r=rs[vu>=0?vu:0];if(r&&(vu>=0||rs.length===1))choisir(r.dataset.v);}
   else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fermer();b.focus();}
   else if(e.key==='Tab')fermer();});
  q.addEventListener('input',rendre);
  b.addEventListener('click',function(e){e.stopPropagation();if(p.hidden)ouvrir();else fermer();});
  b.addEventListener('keydown',function(e){if((e.key==='ArrowDown'||e.key==='ArrowUp')&&p.hidden){e.preventDefault();ouvrir();}});
  document.addEventListener('mousedown',function(e){if(!e.target.isConnected)return;if(!p.hidden&&!w.contains(e.target))fermer();});
  el.addEventListener('change',montrer);el.addEventListener('input',montrer);
  new MutationObserver(montrer).observe(el,{attributes:true,attributeFilter:['class','disabled']});
  var src=el.tagName==='SELECT'?el:document.getElementById(el.getAttribute('list'));
  if(src)new MutationObserver(function(){montrer();if(!p.hidden)rendre();}).observe(src,{childList:true,subtree:true});
  el.parentNode.insertBefore(w,el);w.append(b,p,el);el.hidden=true;el.tabIndex=-1;el.focus=function(){b.focus();};
  var lb=el.id&&document.querySelector('label[for="'+el.id+'"]');if(lb)lb.addEventListener('click',function(e){e.preventDefault();b.focus();});
  el.majMenu=montrer;montrer();}
 function menus(racine){var z=racine||document.querySelector('.det:not([hidden])');if(z)z.querySelectorAll('.det select.corr,.det select.choix-four,.det input.corr[list]').forEach(poser);}
 menus.maj=function(racine){(racine||document).querySelectorAll('[data-menu]').forEach(function(x){if(x.majMenu)x.majMenu();});};
 menus.poser=poser;return menus;})();
menus();

const jourCourtRetour = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}` : (iso || ""); };

const ETATS_RETOUR = { recu: ["Reçu", "t-ferme"], en_cours: ["En cours", "t-ambre"], corrige: ["Traité", "t-vert"],
                       referme: ["Sans suite", "t-ferme"] };
const MOT_TYPE = { anomalie: "Anomalie", amelioration: "Amélioration", besoin: "Nouveau besoin", question: "Question",
                   a_qualifier: "À qualifier" };
const GROUPES = [["", "Tous", () => true], ["ouverts", "Ouverts", (r) => r.etat === "recu" || r.etat === "en_cours"],
                 ["corriges", "Traités", (r) => r.etat === "corrige"], ["refermes", "Sans suite", (r) => r.etat === "referme"]];
const attendue = (r) => (r.questions || []).some((q) => q.attendue);
const GROUPE_ATTENDU = ["attendues", "Mes réponses attendues", attendue];
const PIECES_MAX = 5;
const PIECE_MO = 5;
const PIECES_MO = 10;
const PIECES_ACCEPTEES = ".png,.jpg,.jpeg,.gif,.webp,.pdf,.xlsx,.xls,.docx,.doc,.pptx,.csv,.txt,.eml,.msg";
const DELAI_PIECES = 120000;
const SOURCE_RETOURS = { chemin: "/api/retours", verifier: (d) => Array.isArray(d.retours) };
const filtres = { g: "", q: "" };

function tagRetour(etat) {
  const [mot, classe] = ETATS_RETOUR[etat] || ETATS_RETOUR.recu;
  return el("span", "tag " + classe, mot);
}

function vueRetours([rets, autos]) {
  majBandeau(rets.genere_le);
  const liste = rets.retours;
  const avis = el("p", "avis");
  avis.setAttribute("aria-live", "polite");

  const barre = el("div", "gb-barre");
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "État");
  const groupes = liste.some(attendue) ? [GROUPES[0], GROUPE_ATTENDU, ...GROUPES.slice(1)] : GROUPES;
  if (!groupes.some((g) => g[0] === filtres.g)) filtres.g = "";
  for (const [v, texte, garde] of groupes) {
    const b = bouton("gb-o", texte);
    b.append(" ", el("span", null, liste.filter(garde).length));
    b.dataset.v = v;
    b.addEventListener("click", () => { filtres.g = v; filtrer(); });
    barre.append(b);
  }
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher une demande"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = filtres.q;
  champ.addEventListener("input", () => { filtres.q = champ.value.trim().toLowerCase(); filtrer(); });
  lab.append(champ);
  const nouveau = bouton("btn rt-n", "＋ Nouvelle demande");
  nouveau.addEventListener("click", () => ouvrirNouveau(autos.automatisations, nouveau));
  const outils = el("div", "outils ligne rt-outils");
  outils.append(barre, el("span", "rt-sp"), lab, nouveau);

  if (!liste.length) {
    return [el("h1", null, "Demandes"), outils, vueVide("Aucune demande pour l'instant",
      "Une question, une difficulté ou un besoin ? Écrivez-nous : votre demande arrive à l'équipe 88Systems, et son état s'affiche ici.")];
  }

  const carte = el("div", "carte gd-c");
  const table = el("table", "gd rt");
  const cg = el("colgroup");
  for (const w of ["5.5rem", "7.5rem", "7rem", "8rem", "13rem", "", "9rem"]) {
    const c = el("col");
    if (w) c.style.width = w;
    cg.append(c);
  }
  const thead = el("thead");
  const tr = el("tr");
  for (const texte of ["Demande", "Date", "État", "Type", "Automatisation", "Objet", "De"]) {
    const th = el("th", null, texte);
    th.scope = "col";
    tr.append(th);
  }
  thead.append(tr);
  const tb = el("tbody");
  const lignes = liste.map((r) => {
    const l = el("tr", "rt-l");
    l.tabIndex = 0;
    l.setAttribute("aria-label", `${r.objet}, ${attendue(r) ? "À répondre" : (ETATS_RETOUR[r.etat] || ETATS_RETOUR.recu)[0]} : voir le détail`);
    const e = el("td");
    e.append(attendue(r) ? el("span", "tag t-ambre", "À répondre") : tagRetour(r.etat));
    const num = el("td", "mono");
    if (numeroTicket(r.id)) {
      const lien = bouton("lien rt-num", numeroTicket(r.id));
      lien.type = "button";
      lien.tabIndex = -1;
      lien.setAttribute("aria-label", `Ouvrir la demande ${numeroTicket(r.id)}`);
      num.append(lien);
    }
    l.append(num, el("td", "mono gd-date", jourCourtRetour(r.date)), e, el("td", null, MOT_TYPE[r.type] || "À qualifier"),
             el("td", null, r.nom), el("td", "rt-o", r.objet), el("td", "discret", r.de || ""));
    l.addEventListener("click", (ev) => { ev.stopPropagation(); ouvrirDetail(r, l); });
    l.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrirDetail(r, l); } });
    tb.append(l);
    return [l, r];
  });
  table.append(cg, thead, tb);
  colonnesAuContenu(table, 6, true);
  repartirColonnes(table, "c");
  carte.append(table);
  const vide = el("p", "vide", "Aucune demande ne correspond.");
  vide.hidden = true;

  function filtrer() {
    for (const b of barre.children) b.setAttribute("aria-pressed", String(b.dataset.v === filtres.g));
    const garde = (groupes.find((g) => g[0] === filtres.g) || groupes[0])[2];
    let total = 0;
    for (const [l, r] of lignes) {
      const texte = `${numeroTicket(r.id)} ${r.objet} ${r.demande} ${r.nom} ${r.de}`.toLowerCase();
      const ok = garde(r) && (!filtres.q || texte.includes(filtres.q));
      l.hidden = !ok;
      total += ok ? 1 : 0;
    }
    vide.hidden = total > 0;
    carte.hidden = total === 0;
  }
  filtrer();
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Demandes"), outils, avis);
  return [figerTete(tete), carte, vide];
}

function numeroTicket(ident) {
  const m = /^[A-Z]{3}_0*(\d+)$/.exec(String(ident || ""));
  return m ? m[1] : "";
}

const MOT_ETAPE = { recue: "Reçue", qualifiee: "Qualifiée", cadree: "Cadrée", chiffree: "Chiffrée", acceptee: "Acceptée",
                    en_construction: "En construction", livree: "Livrée, à vérifier", resolue: "Résolue",
                    en_attente_retour: "En attente de votre retour", bloquee: "Bloquée", refusee: "Refusée" };
const MOT_CANAL = { portail: "par le portail", email: "par email", reunion: "en réunion", antoine: "à Antoine" };
const quandCourt = (s) => {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  return m ? `${m[3]}/${m[2]}${m[4] ? ` ${m[4]}:${m[5]}` : ""}` : String(s || "");
};

const aParis = (iso) => {
  const p = /[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})$/.test(String(iso || "")) && parties(iso);
  return p ? `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}` : iso;
};

function filDe(r) {
  const fil = [];
  for (const h of r.historique || []) {
    fil.push([h.date, h.quoi === "publie" ? `Traité, dans la version ${h.version} de l'automatisation`
      : "Reçu par l'équipe qui suit l'automatisation"]);
  }
  for (const e of r.etapes || []) fil.push([e.le, `Étape : ${MOT_ETAPE[e.etape] || e.etape}`]);
  for (const m of r.emails || []) fil.push([aParis(m.le), `Email envoyé : ${m.objet}`]);
  for (const x of r.reponses || []) fil.push([x.le, `Réponse ${MOT_CANAL[x.canal] || ""} : ${x.texte}`.replace("  ", " ")]);
  for (const q of r.questions || []) for (const x of q.reponses) fil.push([aParis(x.le), `Réponse de ${x.nom} : ${texteReponse(x)}`]);
  const cle = (q) => String(q || "").replace("T", " ");
  return fil.sort((a, b) => cle(a[0]).localeCompare(cle(b[0])));
}

function ouvrirDetail(r, depuis) {
  const titre = el("h2", null, r.objet);
  titre.id = "panneau-titre";
  const tete = el("p", "rt-tete");
  tete.append(attendue(r) ? el("span", "tag t-ambre", "À répondre") : tagRetour(r.etat), " ", el("span", "tag", MOT_TYPE[r.type] || "À qualifier"));
  const dl = el("dl", "rt-dl");
  for (const [mot, valeur] of [["Demande", numeroTicket(r.id) || "—"], ["Automatisation", r.nom], ["Date", r.date], ["De", r.de || "—"]]) {
    dl.append(el("dt", null, mot), el("dd", null, valeur));
  }
  const posees = r.questions || [];
  const demande = el("section", "fi-s");
  demande.append(el("h3", null, "La demande"), el("p", null, r.demande || r.objet));
  const histo = el("section", "fi-s");
  const ol = el("ol", "rt-h");
  for (const [quand, quoi] of filDe(r)) {
    const li = el("li");
    li.append(el("span", "mono", quandCourt(quand)), " ", quoi);
    ol.append(li);
  }
  if (r.etat === "referme") ol.append(el("li", "discret", "L'équipe n'y donne pas suite."));
  histo.append(el("h3", null, "Historique"), ol);
  const blocs = [titre, tete, dl, ...(posees.length && !r.demande ? [] : [demande]), ...posees.map((q) => sectionQuestion(r, q)), ...(ol.childElementCount ? [histo] : [])];
  if (r.repondre && !attendue(r)) {
    const rep = bouton("btn", "Répondre");
    rep.type = "button";
    rep.addEventListener("click", () => ouvrirNouveau([], rep, null, r));
    const pied = el("p", "rt-rep");
    pied.append(rep);
    blocs.push(pied);
  }
  ouvrirPanneau("retour", blocs, depuis);
}

function sujetsDe(autos) {
  const permises = autos.filter((a) => a.acces !== false), parNom = (p, q) => p.texte.localeCompare(q.texte, "fr");
  const applications = permises.filter((a) => a.ecran).map((a) => ({ v: "a|" + a.id, id: a.id, texte: a.ecran.nom || a.nom }));
  const rapports = permises.flatMap((a) => (a.rapports || []).filter((x) => x.acces !== false && x.sujet)
    .map((x) => ({ v: "r|" + a.id + "|" + x.sujet, id: a.id, rapport: String(x.sujet), texte: String(x.sujet) })));
  return [["Systèmes", ((moi || {}).systemes_demande || []).map((s) => ({ v: "s|" + s, id: "GENERAL", systeme: s, texte: s }))],
          ["Applications", applications.sort(parNom)], ["Rapports", rapports.sort(parNom)]].filter((g) => g[1].length);
}

function blocDesPieces(fen, jointes, message) {
  const fichier = el("input");
  fichier.type = "file";
  fichier.multiple = true;
  fichier.accept = PIECES_ACCEPTEES;
  fichier.hidden = true;
  const ajouter = bouton("btn btn-s dm-pj-b", "Joindre un fichier");
  ajouter.type = "button";
  const listePieces = el("ul", "dm-pj-l");
  const aidePieces = el("p", "dm-pj-a", `Une capture d'écran se colle aussi ici (Ctrl+V). ${PIECES_MAX} pièces au plus, ${PIECE_MO} Mo chacune.`);
  const montrerPieces = () => {
    listePieces.replaceChildren(...jointes.map((f, i) => {
      const li = el("li", null, `${f.name} · ${Math.max(1, Math.round(f.size / 1024))} Ko `);
      const retirer = bouton("lien-r", "Retirer");
      retirer.type = "button";
      retirer.setAttribute("aria-label", `Retirer ${f.name}`);
      retirer.addEventListener("click", () => { jointes.splice(i, 1); montrerPieces(); });
      li.append(retirer);
      return li;
    }));
  };
  const joindre = (fichiers) => {
    for (const f of fichiers) {
      const total = jointes.reduce((t, x) => t + x.size, 0) + f.size;
      if (jointes.length >= PIECES_MAX || f.size > PIECE_MO * 1048576 || total > PIECES_MO * 1048576) {
        message.className = "message erreur";
        message.textContent = `Pièce refusée : ${PIECES_MAX} au plus, ${PIECE_MO} Mo chacune, ${PIECES_MO} Mo en tout.`;
        break;
      }
      jointes.push(f);
    }
    montrerPieces();
  };
  ajouter.addEventListener("click", () => {
    if (jointes.length >= PIECES_MAX) {
      message.className = "message erreur";
      message.textContent = `${PIECES_MAX} pièces au plus : retirez-en une pour en joindre une autre.`;
      return;
    }
    fichier.click();
  });
  fichier.addEventListener("change", () => { joindre([...fichier.files]); fichier.value = ""; });
  fen.addEventListener("paste", (e) => {
    const images = [...(e.clipboardData ? e.clipboardData.files : [])].filter((f) => f.type.startsWith("image/"));
    if (!images.length) return;
    e.preventDefault();
    const n = jointes.length;
    joindre(images.map((f, i) => new File([f], `capture-${n + i + 1}.${(f.type.split("/")[1] || "png").replace("jpeg", "jpg")}`, { type: f.type })));
  });
  const enBase64 = (f) => new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(",")[1] || "");
    r.onerror = () => ko(r.error);
    r.readAsDataURL(f);
  });
  const blocPieces = el("div", "dm-pj");
  blocPieces.append(ajouter, fichier, listePieces, aidePieces);
  montrerPieces();
  return { bloc: blocPieces, lire: () => Promise.all(jointes.map(async (f) => ({ nom: f.name, contenu: await enBase64(f) }))) };
}

function ouvrirNouveau(autos, depuis, choisi, ticket) {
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
  const titre = el("h2", null, ticket ? `Répondre à la demande ${numeroTicket(ticket.id)}` : "Nouvelle demande");
  titre.id = "dm-titre";
  const blocSur = el("div", "nd-sur");
  const labSur = el("label", "dm-lab", "Indiquer le système, le rapport ou l'automatisation concernée");
  labSur.htmlFor = "dm-sur";
  const sur = el("select");
  sur.id = "dm-sur";
  sur.setAttribute("aria-label", "Indiquer le système, le rapport ou l'automatisation concernée, facultatif");
  sur.dataset.aucun = "Ne rien indiquer";
  sur.append(new Option("Choisir…", ""));
  const sujets = new Map();
  for (const [rubrique, choix] of ticket ? [] : sujetsDe(autos)) {
    const og = el("optgroup");
    og.label = rubrique;
    for (const c of choix) {
      sujets.set(c.v, c);
      og.append(new Option(c.texte, c.v));
    }
    sur.append(og);
  }
  const connue = choisi && ([...sujets.values()].find((c) => c.id === choisi && c.rapport) || [...sujets.values()].find((c) => c.id === choisi));
  blocSur.append(labSur, sur);
  const zone = el("textarea", "dm-t");
  zone.rows = 10;
  const cleB = ticket ? "reponse|" + ticket.id : "ticket";
  const garde = BROUILLONS.get(cleB);
  const jointes = garde ? garde.jointes : [];
  const pied = el("div", "dm-pied");
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Envoyer");
  envoyer.type = "submit";
  pied.append(message, envoyer);
  borner(zone, message);
  const pj = blocDesPieces(fen, jointes, message);
  zone.id = "dm-zone";
  const labZone = el("label", "dm-lab", ticket ? "Votre réponse" : "Une question, une difficulté ou un besoin ?");
  labZone.htmlFor = "dm-zone";
  if (ticket) {
    fen.append(x, titre, el("p", "dm-sujet", ticket.objet), labZone, zone, pj.bloc, pied);
    zone.placeholder = "Votre réponse à l'équipe…";
  } else {
    fen.append(x, titre, labZone, zone, ...(sujets.size ? [blocSur] : []), pj.bloc, pied);
    const v = connue ? connue.v : garde ? garde.sur : "";
    if (sujets.has(v)) sur.value = v;
  }
  if (garde) zone.value = garde.texte;
  const garder = () => {
    BROUILLONS.set(cleB, { texte: zone.value, jointes, sur: sur.value });
  };
  fen.addEventListener("input", garder);
  fen.addEventListener("change", garder);
  fen.addEventListener("paste", garder);
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    const texte = zone.value.trim();
    if (!texte) {
      message.className = "message erreur";
      message.textContent = "Écrivez votre demande avant d'envoyer.";
      zone.focus();
      return;
    }
    envoyer.disabled = true;
    message.className = "message";
    message.textContent = "Envoi…";
    let pieces;
    try {
      pieces = await pj.lire();
    } catch (_) {
      envoyer.disabled = false;
      message.className = "message erreur";
      message.textContent = "Une pièce jointe n'a pas pu être lue. Retirez-la et réessayez.";
      return;
    }
    const c = sujets.get(sur.value) || { id: "GENERAL" };
    const r = await appeler("POST", "/api/demandes", ticket
      ? { id: ticket.automatisation, rapport: "", nature: "reponse", ticket: ticket.id, texte, pieces }
      : { id: c.id, rapport: c.rapport || "", systeme: c.systeme || "", nature: "a_qualifier", depuis: "fenetre", texte, pieces },
                            "json", pieces.length ? DELAI_PIECES : undefined);
    if (r.statut === 200) {
      BROUILLONS.delete(cleB);
      fen.replaceChildren(x, titre, el("p", "dm-ok", ticket
        ? "Votre réponse est transmise à l'équipe. Elle apparaîtra dans l'historique de la demande à la prochaine mise à jour."
        : "Votre demande est transmise. Elle apparaîtra dans ce tableau, avec son état, à la prochaine mise à jour."));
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
  if (!ticket && sujets.size) menus.poser(sur);
  zone.focus();
}

const AUTRE = "";
const texteReponse = (x) => [x.libelle || (x.commentaire ? "" : "autre réponse"), x.commentaire, x.pieces && x.pieces.length
  ? `${x.pieces.length} pièce${x.pieces.length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ");
const fermee = (q) => q.etat === "close" || q.etat === "sans_objet";

function faitsDe(q) {
  const dl = el("dl", "rt-dl");
  for (const [mot, valeur] of q.faits) dl.append(el("dt", null, mot), el("dd", null, valeur));
  return dl;
}

function dejaRepondu(q) {
  const x = q.reponses[q.reponses.length - 1];
  return x ? el("p", "qn-deja", `${x.nom} a répondu le ${quandCourt(aParis(x.le))} : ${texteReponse(x)}`) : null;
}

function sectionQuestion(r, q) {
  const s = el("section", "fi-s");
  s.append(el("h3", null, "La question"), el("p", "qn-q", q.question), faitsDe(q));
  const dit = dejaRepondu(q);
  if (dit) s.append(dit);
  if (fermee(q)) s.append(el("p", "discret", `Question fermée : ${q.raison}`));
  else if (!dit && !q.repondre) s.append(el("p", "discret", "Aucune réponse pour l'instant."));
  if (q.repondre) {
    const b = bouton(q.attendue ? "btn" : "btn btn-s", q.reponses.length ? "Changer la réponse" : "Répondre à la question");
    b.type = "button";
    b.addEventListener("click", () => ouvrirQuestion(r, q, b));
    const p = el("p", "rt-rep");
    p.append(b);
    s.append(p);
  }
  return s;
}

function ouvrirQuestion(r, q, depuis, code) {
  fermerDemande();
  const voile = el("div", "doc-voile");
  voile.setAttribute("role", "dialog");
  voile.setAttribute("aria-modal", "true");
  voile.setAttribute("aria-labelledby", "dm-titre");
  const fen = el("form", "doc-fen dm qn");
  fen.noValidate = true;
  const x = boutonCroix("doc-x", 18);
  x.setAttribute("aria-label", "Fermer");
  x.addEventListener("click", fermerDemande);
  const titre = el("h2", null, q.objet);
  titre.id = "dm-titre";

  const cleB = "question|" + q.cle;
  const garde = BROUILLONS.get(cleB);
  const jointes = garde ? garde.jointes : [];
  let vu = q.reponses.length ? q.reponses[q.reponses.length - 1].rang : 0;

  const pied = el("div", "dm-pied");
  const message = el("p", "message");
  message.setAttribute("aria-live", "polite");
  const envoyer = bouton("btn", "Confirmer ma réponse");
  envoyer.type = "submit";
  pied.append(message, envoyer);
  const erreur = (texte) => { message.className = "message erreur"; message.textContent = texte; };

  const zone = el("textarea", "dm-t");
  zone.id = "dm-zone";
  zone.rows = 4;
  borner(zone, message);
  const labZone = el("label", "dm-lab");
  labZone.htmlFor = "dm-zone";
  const pj = blocDesPieces(fen, jointes, message);

  const choix = el("fieldset", "qn-c");
  choix.append(el("legend", "qn-q", q.question));
  const coche = () => (choix.querySelector("input:checked") || {}).value;
  const options = q.choix.length ? [...q.choix, { code: AUTRE, libelle: "Autre réponse" }] : [];
  for (const c of options) {
    const lab = el("label");
    const i = el("input");
    i.type = "radio";
    i.name = "choix";
    i.value = c.code;
    lab.append(i, el("span", null, c.libelle));
    choix.append(lab);
  }
  const voulu = garde && garde.choix !== undefined ? garde.choix : code;
  for (const i of choix.querySelectorAll("input")) i.checked = i.value === voulu;
  if (garde) zone.value = garde.texte;
  const libre = () => !q.choix.length || coche() === AUTRE;
  const accorder = () => { labZone.textContent = libre() ? "Votre réponse" : "Un commentaire, si besoin"; };
  accorder();
  const garder = () => BROUILLONS.set(cleB, { texte: zone.value, jointes, choix: coche() });
  for (const ev of ["input", "change", "paste"]) fen.addEventListener(ev, garder);
  choix.addEventListener("change", accorder);

  const deja = el("div", "qn-d");
  deja.setAttribute("aria-live", "polite");
  const montrerDeja = () => {
    const dit = dejaRepondu(q);
    deja.replaceChildren(...(fermee(q) ? [el("p", "discret", `Question fermée : ${q.raison}`)] : []), ...(dit ? [dit, el("p", "discret", q.remplace
      ? "Votre réponse remplacera la précédente." : "Si vous répondez aussi, nous vérifierons d'abord ce qui a déjà été fait avec la première réponse.")] : []));
  };
  montrerDeja();

  fen.append(x, titre, faitsDe(q), deja, el("p", "qn-p", q.pourquoi), ...(q.risque ? [el("p", "qn-r", q.risque)] : []),
             choix, labZone, zone, pj.bloc, pied);
  fen.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (envoyer.getAttribute("aria-disabled")) return;
    const c = coche(), texte = zone.value.trim();
    if (c === undefined && q.choix.length) {
      erreur("Choisissez une réponse, ou « Autre réponse ».");
      choix.querySelector("input").focus();
      return;
    }
    if (libre() && !texte && !jointes.length) {
      erreur("Écrivez votre réponse, ou joignez un fichier.");
      zone.focus();
      return;
    }
    envoyer.setAttribute("aria-disabled", "true");
    message.className = "message";
    message.textContent = "Envoi…";
    let pieces;
    try {
      pieces = await pj.lire();
    } catch (_) {
      envoyer.removeAttribute("aria-disabled");
      erreur("Une pièce jointe n'a pas pu être lue. Retirez-la et réessayez.");
      return;
    }
    const rep = await appeler("POST", `/api/questions/${q.cle}/reponse`, { choix: c || "", commentaire: texte, vu, pieces },
                              "json", pieces.length ? DELAI_PIECES : undefined);
    const recu = rep.donnees || {};
    if (rep.statut === 200 && recu.question) {
      BROUILLONS.delete(cleB);
      const rang = recu.question.reponses.length;
      const suite = rang < 2 ? "Votre réponse est enregistrée." : recu.question.remplace ? "Votre réponse remplace la précédente."
        : "Votre réponse est enregistrée. Nous vérifions d'abord ce qui a déjà été fait avec la première réponse.";
      fen.replaceChildren(x, titre, el("p", "dm-ok", suite), ...(rang < 2 && q.suite ? [el("p", "qn-p", q.suite)] : []));
      x.focus();
      noterReponse(r, recu.question);
      return;
    }
    envoyer.removeAttribute("aria-disabled");
    if (rep.statut === 409) {
      const d = recu.derniere || {};
      vu = d.rang || 0;
      q = { ...q, reponses: d.rang ? [...q.reponses, d] : [] };
      montrerDeja();
      erreur(d.rang ? "Une réponse est arrivée entre-temps. Confirmez de nouveau pour envoyer la vôtre." : "La question a changé entre-temps. Confirmez de nouveau.");
      deja.scrollIntoView({ block: "nearest" });
      return;
    }
    erreur(rep.statut === 401 ? "Votre session a expiré : reconnectez-vous." : recu.erreur ? `Envoi impossible : ${recu.erreur}.`
      : "Envoi impossible pour l'instant. Réessayez dans quelques minutes.");
  });
  voile.append(fen);
  voile.addEventListener("click", (e) => e.stopPropagation());
  document.body.append(voile);
  fenetreDemande = { voile, depuis };
  (choix.querySelector("input:checked") || choix.querySelector("input") || zone).focus();
  if (voulu === AUTRE) zone.focus();
}

let donneesRetours = null;
function noterReponse(r, question) {
  if (!donneesRetours) return;
  const ici = donneesRetours[0].retours.find((y) => y.id === r.id);
  if (!ici) return;
  ici.questions = ici.questions.map((q) => (q.cle === question.cle ? question : q));
  stocker(cleDe(SOURCE_RETOURS), donneesRetours[0]);
  poser(vueRetours(donneesRetours), false);
  if (panneauMode === "retour") { const f = fenetreDemande; ouvrirDetail(ici, null); if (f) f.voile.querySelector(".doc-x").focus(); }
}

function ouvrirDepuisLien(autos) {
  const q = new URLSearchParams(location.search);
  const cible = q.get("nouveau");
  if (cible === null) return;
  q.delete("nouveau");
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
  ouvrirNouveau(autos, document.querySelector(".rt-n"), cible);
}

function ticketDuLien() {
  const q = new URLSearchParams(location.search);
  const n = q.get("ticket"), rang = q.get("question"), choix = q.get("choix");
  if (n === null) return { ticket: "" };
  for (const k of ["ticket", "question", "choix"]) q.delete(k);
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
  if (!/^\d{1,6}$/.test(n)) return { ticket: "" };
  return { ticket: n, rang: /^\d{1,2}$/.test(rang || "") ? Number(rang) : 0, choix: choix === null ? undefined : choix };
}

demarrer(async () => {
  if (!moi.onglet_retours) {
    poser([el("h1", null, "Demandes"), vueVide("Les demandes arrivent bientôt",
      "Vous pourrez poser ici une question, dire une difficulté ou un besoin, et suivre son état.")], true);
    return;
  }
  const { ticket: voulu, rang, choix } = ticketDuLien();
  let ouvert = "";
  await suivre([SOURCE_RETOURS, SOURCES.autos], (d, premier) => {
    const ticket = voulu && d[0].retours.find((r) => numeroTicket(r.id) === voulu);
    if (voulu && !ticket && premier) filtres.q = voulu;
    if (ticket && filtres.q === voulu) filtres.q = "";
    donneesRetours = d;
    const ouvrir = ticket && (ouvert !== ticket.id || panneauMode === "retour") && !fenetreDemande;
    poser(vueRetours(d), premier);
    if (premier) ouvrirDepuisLien(d[1].automatisations);
    if (ouvrir) { ouvrirDetail(ticket, null); ouvert = ticket.id; }
  });
  if (!rang || fenetreDemande || panneauMode !== "retour") return;
  const r = donneesRetours && donneesRetours[0].retours.find((y) => y.id === ouvert);
  const q = r && (r.questions || []).find((y) => y.cle === `${r.id}.${rang}`);
  if (q && q.repondre && !fermee(q)) ouvrirQuestion(r, q, document.querySelector("#panneau-corps .rt-rep .btn"), choix);
});

"use strict";

var choixDuJour=(function(){
 var CLE='kcp-factures-choix',K=['compte','code_tva','projet'];
 function lire(){var j=new Date().toLocaleDateString('sv'),m=null;try{m=JSON.parse(localStorage.getItem(CLE)||'null');}catch(e){}return m&&m.jour===j&&m.o&&typeof m.o==='object'?m:{jour:j,o:{}};}
 function couple(d){var p=d&&d.querySelector('.pas'),x=d&&d.querySelector('input.four-ref,select.choix-four'),f='',i,o;
  if(x&&x.tagName==='SELECT'){o=x.options[x.selectedIndex];f=x.value&&o&&o.dataset.yooz||'';}else if(x){i=x.value.lastIndexOf(' · ');f=i>0?x.value.slice(i+3).trim():'';}
  if(!f){x=d&&d.querySelector('.cf input[data-four-prepare]');f=x&&x.dataset.fourPrepare||'';}
  return p&&p.dataset.soc&&f?p.dataset.soc+'|'+f:'';}
 return {couple:couple,retenir:function(d,corr){var c=couple(d),m=lire(),t;if(!c)return;t=m.o[c]=m.o[c]||{};
   [corr||{}].concat((corr||{}).lignes||[]).forEach(function(l){K.forEach(function(k){if(!l[k])return;t[k]=[l[k]].concat((t[k]||[]).filter(function(v){return v!==l[k];})).slice(0,3);});});
   try{localStorage.setItem(CLE,JSON.stringify(m));}catch(e){}},
  ajouter:function(el,C){var k=el.dataset&&el.dataset.k,d=K.indexOf(k)>=0&&el.closest('.det'),t=d&&(lire().o[couple(d)]||{})[k]||[];
   return t.map(function(v){return {code:v,jour:true};}).concat(C);}};})();
var menus=(function(){
 function opts(el){var r=toutes(el),C=[],haut=[],pris={};try{C=JSON.parse(el.dataset.candidats||'[]');}catch(e){}if(typeof choixDuJour!=='undefined')C=choixDuJour.ajouter(el,Array.isArray(C)?C:[]);
  C.forEach(function(c){var o=r.filter(function(x){return x.v.split(' · ')[0]===c.code;})[0]||(r.length?null:{v:c.code,t:c.code});if(!o||pris[o.v])return;pris[o.v]=1;
   haut.push({v:o.v,t:o.t,g:'Déjà choisis pour ce fournisseur',n:c.jour?'aujourd’hui':c.ailleurs?'autres sociétés':c.fois+' fois'});});
  return haut.length?haut.concat(r.filter(function(x){return !pris[x.v];}).map(function(x){return {v:x.v,t:x.t,s:x.s,n:x.n,g:x.g||'Toutes les valeurs'};})):r;}
 function toutes(el){if(el.tagName==='SELECT'){var r=[];[].forEach.call(el.querySelectorAll('option'),function(o){if(o.value===''){if(el.closest('.choix'))r.push({v:'',t:'Tous',n:o.dataset.note||''});else if(el.dataset.aucun&&el.value)r.push({v:'',t:el.dataset.aucun});return;}
   r.push({v:o.value,t:o.textContent,n:o.dataset.note||'',g:o.parentNode.tagName==='OPTGROUP'?o.parentNode.label:''});});return r;}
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
   b.textContent=o?o.t+(/^(espace|absent)/.test(o.n||'')?' ('+o.n+')':''):(el.value||vide(el));b.title=el.value?b.textContent:(el.title||'');b.classList.toggle('vide',!el.value);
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
function kcpCle(s){s=String(s||'').trim();if(!s)return null;var n=s.replace(/[\s\u00a0\u202f]/g,'');
 var m=n.match(/^(\d{2})\/(\d{2})(?:\/(\d{2,4}))?(?![\d,.])/);
 if(m)return [0,(m[3]?(m[3].length===2?'20'+m[3]:m[3]):'0000')+m[2]+m[1]];
 var x=n.replace(/[\u20ac%]/g,'').replace(/\u2212/g,'-').replace(',','.');if(/^[-+]?\d+(\.\d+)?$/.test(x))return [1,parseFloat(x)];
 return [2,s.toLowerCase()];}
function kcpComparer(a,b,asc){var x=kcpCle(a),y=kcpCle(b);if(!x||!y)return x?-1:y?1:0;var c;
 if(x[0]!==y[0])c=x[0]-y[0];else if(x[0]===2)c=x[1].localeCompare(y[1],'fr',{numeric:true});else c=x[1]<y[1]?-1:x[1]>y[1]?1:0;
 return asc?c:-c;}

const jourCourtRetour = (iso) => { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${m[3]}/${m[2]}` : (iso || ""); };

const MOT_TYPE = { anomalie: "Anomalie", amelioration: "Amélioration", besoin: "Nouveau besoin", question: "Question",
                   a_qualifier: "À qualifier" };
const attendue = (r) => (r.questions || []).some((q) => q.attendue);
const ETATS_DEMANDE = { analyse: ["En cours d'analyse", "t-ferme"], reponse: ["En attente de réponse", "t-ambre"],
                        decision: ["En attente de réponse", "t-ambre"],
                        construction: ["En construction", "t-ambre"],
                        livree: ["Livrée, à vérifier", "t-ambre"], resolue: ["Résolue", "t-vert"], refusee: ["Refusée", "t-ferme"] };
const ETAT_DE_L_ETAPE = { recue: "analyse", cadree: "analyse", chiffree: "decision", acceptee: "construction",
                          en_construction: "construction", bloquee: "construction", livree: "livree", resolue: "resolue", refusee: "refusee" };
function etatDeLEtape(etape, type) {
  if (etape === "qualifiee") return type === "besoin" || type === "amelioration" ? "decision" : "analyse";
  return ETAT_DE_L_ETAPE[etape] || "";
}
const etapesTriees = (r) => [...(r.etapes || [])].sort((a, b) => String(a.le).localeCompare(String(b.le)));
function derniereEtape(r) {
  const e = etapesTriees(r);
  return e.length ? e[e.length - 1].etape : "";
}
function etatDemande(r) {
  const e = etapesTriees(r).map((x) => etatDeLEtape(x.etape, r.type)).filter(Boolean);
  if (e.length) return e[e.length - 1];
  if (r.etat === "referme") return r.type === "question" ? "resolue" : "refusee";
  return r.etat === "corrige" ? "resolue" : "analyse";
}
const close = (r) => ["resolue", "refusee"].includes(etatDemande(r));
function jourMois(iso) {
  const m = /^\d{4}-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[2]}/${m[1]}` : "";
}
const depuisLeJour = (iso) => (jourMois(iso) ? ` depuis\u00a0le\u00a0${jourMois(iso)}` : "");
const leJour = (iso) => (jourMois(iso) ? `Le\u00a0${jourMois(iso)}` : "");
const De = (nom) => (/^[aeiouyàâäéèêëîïôöûüAEIOUYÀÂÉÈÊÎÔÛ]/.test(nom) ? "D’" : "De ") + nom;
function debutEtat(r) {
  const e = etapesTriees(r), etat = etatDemande(r);
  let debut = "";
  for (let i = e.length - 1; i >= 0; i--) {
    const t = etatDeLEtape(e[i].etape, r.type);
    if (!t) continue;
    if (t !== etat) break;
    debut = e[i].le;
  }
  return e.length ? debut : etat === "analyse" ? r.date : "";
}
function nomCourt(de) {
  const n = String(de || "").replace(/\s*\[i\]/g, "").replace(/\s*\([^)]*\)/g, "").split(/\s*[;,]\s*|\s+et\s+/)[0].trim();
  if (/^(PCP|GCP)\d+$/.test(n)) return "88Systems";
  return /^[A-ZÀÂÉÈÊÎÔÛ]/.test(n) ? n : "";
}
const PAS_ENVOYEE = ", pas encore envoyée";
function situation(r) {
  const etat = etatDemande(r), etape = derniereEtape(r), a = r.attend || {}, debut = debutEtat(r);
  const q = (r.questions || []).find((x) => x.attendue);
  if (q) return ["reponse", "De votre part" + depuisLeJour(q.posee_le), true];
  if (etat === "resolue" || etat === "refusee") return [etat, leJour(debut), false];
  const auteur = r.sien ? "votre part" : nomCourt(r.de) || "la personne qui l’a faite";
  if (etat === "livree") {
    if (a.qui === "tiers") return ["reponse", De(a.nom) + depuisLeJour(a.depuis), false];
    if (a.qui === "metier") return ["livree", "Par " + (a.vous ? "vous" : nomCourt(a.nom) || a.nom) + depuisLeJour(a.depuis || debut), !!a.vous];
    return ["livree", "Par " + (r.sien ? "vous" : nomCourt(r.de) || "la personne qui l’a faite")
              + depuisLeJour(a.qui === "demandeur" && a.depuis ? a.depuis : debut), !!r.sien];
  }
  const attente = "reponse";
  if (a.qui === "demandeur" || (!a.qui && etape === "en_attente_retour")) {
    const quand = a.qui ? a.depuis : (etapesTriees(r).slice(-1)[0] || {}).le;
    return [attente, De(auteur) + depuisLeJour(quand), !!r.sien];
  }
  if (a.qui === "metier") return [attente, De(a.vous ? "votre part" : nomCourt(a.nom) || a.nom) + depuisLeJour(a.depuis), !!a.vous];
  if (a.qui === "question" || (!a.qui && r.type === "question" && (r.questions || []).length)) {
    const posees = (r.questions || []).map((x) => x.posee_le || "").filter(Boolean).sort();
    return ["reponse", De(a.nom || "la personne interrogée") + (a.prete ? PAS_ENVOYEE : depuisLeJour(a.depuis || posees.slice(-1)[0])), false];
  }
  if (a.qui === "tiers") return ["reponse", De(a.nom) + depuisLeJour(a.depuis), false];
  const d = a.qui === "88systems" ? a.depuis : debut;
  if (etat === "decision") return ["reponse", "De 88Systems" + depuisLeJour(d), false];
  return [etat, "Par 88Systems" + depuisLeJour(d), false];
}
function mentionDe(r) {
  const [, texte, moi] = situation(r);
  return texte ? [texte, moi] : null;
}
const actionAttendue = (r) => situation(r)[2];
const GROUPES = [["en_cours", "En cours", (r) => !close(r)],
                 ["resolues", "Résolues", (r) => etatDemande(r) === "resolue"], ["refusees", "Refusées", (r) => etatDemande(r) === "refusee"]];
const GROUPE_ATTENDU = ["attendues", "Mes actions attendues", actionAttendue];
const SOURCE_RETOURS = { chemin: "/api/retours", verifier: (d) => Array.isArray(d.retours) };
const filtres = { g: "", q: "", e: "", u: "", a: "" };
const tri = { col: -1, asc: true };
const ETATS_EN_COURS = ["analyse", "reponse", "construction", "livree"];
const NOM_PROPRE = /(?:88Systems|[A-ZÀÂÉÈÊÎÔÛÇ][\p{L}'’-]*(?:\s+(?:Le\s+)?[A-ZÀÂÉÈÊÎÔÛÇ][\p{L}'’-]*)*)/u;
function nomsDe(de) {
  const t = String(de || "").replace(/\[i\].*$/s, "").replace(/\([^)]*\)?/g, " ").replace(/^[^:\n]*:\s*/, (m) => (/[A-Z]/.test(m[0]) && !/^\p{Ll}/u.test(m) ? m : ""));
  const noms = [];
  for (let p of t.split(/\s*[;,\n]\s*|\s+(?:et|puis|par|rapportant|relayant|transféré par|remis par|sortis par|portée par)\s+/)) {
    p = p.trim();
    if (/^[a-z]+-[a-z]+$/.test(p)) p = p.split("-").map((x) => x[0].toUpperCase() + x.slice(1)).join(" ");
    const m = NOM_PROPRE.exec(p);
    if (m && !noms.includes(m[0].trim())) noms.push(m[0].trim());
  }
  const dedans = /\(([^)]*)\)/.exec(String(de || ""));
  return noms.length || !dedans ? noms : nomsDe(dedans[1]);
}
function attendusDe(r) {
  const t = ((mentionDe(r) || [""])[0] || "").replace(/\u00a0/g, " ").replace(PAS_ENVOYEE, "");
  const m = /^(?:Par|De|D’)\s*(.+?)(?:\s+depuis le .*)?$/.exec(t);
  if (!m) return [];
  if (m[1] === "vous" || m[1] === "votre part") return moi && moi.nom ? [moi.nom] : [];
  return nomsDe(m[1]);
}
function listeDe(nom, noms, valeur, choisir) {
  const lab = el("label", "rt-u choix");
  lab.append(el("span", "sr", nom));
  const s = el("select");
  s.setAttribute("aria-label", nom);
  const tous = el("option", null, nom);
  tous.value = "";
  s.append(tous);
  for (const n of noms) {
    const o = el("option", null, n);
    o.value = n;
    s.append(o);
  }
  s.value = noms.includes(valeur) ? valeur : "";
  s.addEventListener("change", () => choisir(s.value));
  lab.append(s);
  const maj = (compte, total) => {
    const garde = s.value;
    const rang = noms.filter((n) => compte.get(n) || n === garde)
      .sort((a, b) => (compte.get(b) || 0) - (compte.get(a) || 0) || a.localeCompare(b, "fr"));
    const note = (o, n) => { o.dataset.note = String(n).replace(/\B(?=(\d{3})+$)/g, "\u202f"); return o; };
    s.replaceChildren(note(tous, total), ...rang.map((n) => { const o = el("option", null, n); o.value = n; return note(o, compte.get(n) || 0); }));
    s.value = garde;
  };
  return [lab, s, maj];
}
function personnesDe(liste) {
  const n = new Map();
  for (const r of liste) for (const p of nomsDe(r.de)) n.set(p, (n.get(p) || 0) + 1);
  const complet = new Map();
  for (const p of n.keys()) if (!p.includes(" ")) {
    const c = [...n.keys()].filter((x) => x.startsWith(p + " ")).sort((a, b) => n.get(b) - n.get(a))[0];
    if (c) complet.set(p, c);
  }
  const garder = (p) => p.includes(" ") || p === "88Systems";
  const de = (r) => [...new Set(nomsDe(r.de).map((p) => complet.get(p) || p).filter(garder))];
  return { de, tous: [...new Set([...n.keys()].map((p) => complet.get(p) || p).filter(garder))].sort((a, b) => a.localeCompare(b, "fr")) };
}

function etatEtMention(r) {
  const [cle] = situation(r), [mot, classe] = ETATS_DEMANDE[cle];
  const m = mentionDe(r), bloc = [el("span", "tag " + classe, mot)];
  if (m) bloc.push(el("span", "rt-qui" + (m[1] ? " rt-moi" : ""), m[0]));
  return bloc;
}

function vueRetours([rets, autos]) {
  majBandeau(rets.genere_le);
  const liste = rets.retours;
  const avis = el("p", "avis");
  avis.setAttribute("aria-live", "polite");

  const barre = el("div", "gb-barre");
  barre.setAttribute("role", "group");
  barre.setAttribute("aria-label", "État");
  const groupes = liste.some(actionAttendue) ? [GROUPE_ATTENDU, ...GROUPES] : GROUPES;
  const ouverture = () => (liste.every(close) ? "resolues" : "en_cours");
  if (!groupes.some((g) => g[0] === filtres.g)) filtres.g = filtres.q ? "" : ouverture();
  for (const [v, texte, garde] of groupes) {
    const b = bouton("gb-o", texte);

    b.dataset.v = v;
    b.addEventListener("click", () => { filtres.g = v; filtres.e = ""; filtrer(); });
    barre.append(b);
  }
  const lab = el("label", "cherche");
  lab.append(el("span", "sr", "Rechercher une demande"));
  const champ = el("input");
  champ.type = "search";
  champ.placeholder = "Rechercher";
  champ.value = filtres.q;
  champ.addEventListener("input", () => {
    filtres.q = champ.value.trim().toLowerCase();
    if (filtres.q) filtres.g = ""; else if (!filtres.g) filtres.g = ouverture();
    filtrer();
  });
  lab.append(champ);
  const nouveau = bouton("btn rt-n", "＋ Nouvelle demande");
  nouveau.addEventListener("click", () => ouvrirNouveau(autos.automatisations, nouveau));
  const gens = personnesDe(liste);
  const attendus = [...new Set(liste.flatMap(attendusDe))].sort((a, b) => a.localeCompare(b, "fr"));
  if (!gens.tous.includes(filtres.u)) filtres.u = "";
  if (!attendus.includes(filtres.a)) filtres.a = "";
  const [labU, choixU, majU] = listeDe("Demandeur", gens.tous, filtres.u, (v) => { filtres.u = v; filtrer(); });
  const [labA, choixA, majA] = listeDe("En attente de", attendus, filtres.a, (v) => { filtres.a = v; filtrer(); });
  const pastilles = el("div", "rt-pa");
  pastilles.setAttribute("role", "group");
  pastilles.setAttribute("aria-label", "État en cours");
  for (const e of ["", ...ETATS_EN_COURS]) {
    const b = bouton("rt-p", "");
    b.dataset.e = e;
    b.addEventListener("click", () => { filtres.e = filtres.e === e ? "" : e; filtrer(); });
    pastilles.append(b);
  }
  const outils = el("div", "outils ligne rt-outils");
  const ligne2 = el("div", "rt-l2");
  ligne2.append(pastilles, el("span", "rt-sp"), labU, labA);
  outils.append(barre, el("span", "rt-sp"), lab, nouveau, ligne2);
  if (typeof menus !== "undefined") { menus.poser(choixU); menus.poser(choixA); }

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
  const entetes = ["Demande", "Date", "État", "Type", "Sujet", "Résumé", "De"].map((texte, k) => {
    const th = el("th");
    th.scope = "col";
    const b = bouton("tri", texte);
    b.type = "button";
    b.title = "Trier par cette colonne";
    b.addEventListener("click", () => { tri.asc = tri.col === k ? !tri.asc : true; tri.col = k; trier(); });
    th.append(b);
    tr.append(th);
    return th;
  });
  thead.append(tr);
  const tb = el("tbody");
  const valeurTri = (r, k) => [numeroTicket(r.id), r.date, ETATS_DEMANDE[situation(r)[0]][0], MOT_TYPE[r.type] || "À qualifier",
                               r.nom, r.objet, r.de][k] || "";
  const lignes = liste.map((r) => {
    const l = el("tr", "rt-l");
    l.tabIndex = 0;
    const m = mentionDe(r);
    l.setAttribute("aria-label", `${r.objet}, ${ETATS_DEMANDE[situation(r)[0]][0]}${m ? ", " + m[0] : ""} : voir le détail`);
    const e = el("td", "rt-etat");
    e.append(...etatEtMention(r));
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
  table.dataset.fixe = JSON.stringify({ "État": 290 });
  repartirColonnes(table, "c");
  carte.append(table);
  const vide = el("p", "vide", "Aucune demande ne correspond.");
  vide.hidden = true;

  function trier() {
    entetes.forEach((th, k) => { if (k === tri.col) th.setAttribute("aria-sort", tri.asc ? "ascending" : "descending"); else th.removeAttribute("aria-sort"); });
    if (tri.col < 0 || typeof kcpComparer === "undefined") return;
    const ordre = lignes.map((x, n) => [x, n]);
    ordre.sort((p, q) => kcpComparer(valeurTri(p[0][1], tri.col), valeurTri(q[0][1], tri.col), tri.asc) || p[1] - q[1]);
    for (const [[l]] of ordre) tb.append(l);
  }

  function filtrer() {
    for (const b of barre.children) b.setAttribute("aria-pressed", String(b.dataset.v === filtres.g));
    const garde = filtres.g ? groupes.find((g) => g[0] === filtres.g)[2] : () => true;
    let total = 0;
    const comptes = new Map();
    const parU = new Map([["", 0]]), parA = new Map([["", 0]]), plus = (m, noms) => { for (const n of ["", ...new Set(noms)]) m.set(n, (m.get(n) || 0) + 1); };
    for (const [l, r] of lignes) {
      const texte = `${numeroTicket(r.id)} ${r.objet} ${r.demande} ${r.nom} ${r.de}`.toLowerCase();
      const base = garde(r) && (!filtres.q || texte.includes(filtres.q)), etat = !filtres.e || situation(r)[0] === filtres.e;
      const de = base ? gens.de(r) : [], qui = base ? attendusDe(r) : [];
      const okU = !filtres.u || de.includes(filtres.u), okA = !filtres.a || qui.includes(filtres.a);
      if (base && etat && okA) plus(parU, de);
      if (base && etat && okU && qui.length) plus(parA, qui);
      const avant = base && okU && okA, ok = avant && etat;
      l.hidden = !ok;
      total += ok ? 1 : 0;
      if (avant) comptes.set(situation(r)[0], (comptes.get(situation(r)[0]) || 0) + 1), comptes.set("", (comptes.get("") || 0) + 1);
    }
    for (const b of pastilles.children) {
      const n = comptes.get(b.dataset.e) || 0;
      b.replaceChildren(b.dataset.e ? ETATS_DEMANDE[b.dataset.e][0] : "Tout", " ", el("span", null, n));
      b.setAttribute("aria-pressed", String(b.dataset.e === filtres.e));
      b.hidden = b.dataset.e !== "" && n === 0 && b.dataset.e !== filtres.e;
    }
    majU(parU, parU.get(""));
    majA(parA, parA.get(""));
    vide.hidden = total > 0;
    carte.hidden = total === 0;
  }
  filtrer();
  trier();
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
function filDe(r) {
  const fil = [];
  for (const h of r.historique || []) {
    fil.push([h.date, h.quoi === "publie" ? `Traité, dans la version ${h.version} de l'automatisation`
      : "Reçu par l'équipe qui suit l'automatisation"]);
  }
  for (const e of r.etapes || []) {
    const t = etatDeLEtape(e.etape, r.type);
    fil.push([e.le, t ? `État : ${ETATS_DEMANDE[t][0]}` : `${MOT_ETAPE[e.etape] || e.etape}`]);
  }
  for (const m of r.emails || []) fil.push([aParis(m.le), `Email envoyé : ${m.objet}`]);
  for (const x of r.reponses || []) fil.push([x.le, `Réponse ${MOT_CANAL[x.canal] || ""} : ${x.texte}`.replace("  ", " ")]);
  for (const q of r.questions || []) for (const x of q.reponses) if (!x.tue) fil.push([aParis(x.le), `Réponse de ${x.nom} : ${texteReponse(x)}`]);
  const cle = (q) => String(q || "").replace("T", " ");
  return fil.sort((a, b) => cle(a[0]).localeCompare(cle(b[0])));
}

function ouvrirDetail(r, depuis) {
  const titre = el("h2", null, r.objet);
  titre.id = "panneau-titre";
  const tete = el("p", "rt-tete");
  tete.append(...etatEtMention(r), " ", el("span", "tag", MOT_TYPE[r.type] || "À qualifier"));
  const dl = el("dl", "rt-dl");
  for (const [mot, valeur] of [["Demande", numeroTicket(r.id) || "—"], ["Sujet", r.nom], ["Date", r.date], ["De", r.de || "—"]]) {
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
  return [["Applications", applications.sort(parNom)], ["Rapports", rapports.sort(parNom)]].filter((g) => g[1].length);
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
  const labSur = el("label", "dm-lab", "Sujet (facultatif)");
  labSur.htmlFor = "dm-sur";
  const sur = el("select");
  sur.id = "dm-sur";
  sur.setAttribute("aria-label", "Sujet, facultatif");
  sur.dataset.aucun = "Ne rien indiquer";
  sur.append(new Option("Sélectionner…", ""));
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
  const systemes = ticket ? [] : (moi || {}).systemes_demande || [];
  const blocSys = el("div", "nd-sur nd-sys");
  const labSys = el("label", "dm-lab", "Système concerné (facultatif)");
  labSys.htmlFor = "dm-sys";
  const sys = el("select");
  sys.id = "dm-sys";
  sys.setAttribute("aria-label", "Système concerné, facultatif");
  sys.dataset.aucun = "Ne rien indiquer";
  sys.append(new Option("Sélectionner…", ""), ...systemes.map((s) => new Option(s, s)));
  blocSys.append(labSys, sys);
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
    fen.append(x, titre, labZone, zone, ...(sujets.size ? [blocSur] : []), ...(systemes.length ? [blocSys] : []), pj.bloc, pied);
    const v = connue ? connue.v : garde ? garde.sur : "";
    if (sujets.has(v)) sur.value = v;
    if (garde && systemes.includes(garde.sys)) sys.value = garde.sys;
  }
  if (garde) zone.value = garde.texte;
  const garder = () => {
    BROUILLONS.set(cleB, { texte: zone.value, jointes, sur: sur.value, sys: sys.value });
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
      : { id: c.id, rapport: c.rapport || "", systeme: sys.value, nature: "a_qualifier", depuis: "fenetre", texte, pieces },
                            "json", pieces.length ? DELAI_PIECES : undefined);
    if (r.statut === 200) {
      BROUILLONS.delete(cleB);
      fen.replaceChildren(x, titre, ...(ticket
        ? [el("p", "dm-ok", "Votre réponse est transmise à l'équipe. Elle apparaîtra dans l'historique de la demande à la prochaine mise à jour.")]
        : avisDemande(titre, r.donnees)));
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
  if (systemes.length) menus.poser(sys);
  zone.focus();
}

function sectionQuestion(r, q) {
  const s = el("section", "fi-s");
  s.append(el("h3", null, "La question"), el("p", "qn-q", q.question), faitsQuestion(q), ...gestesDe(q));
  const dit = dejaRepondu(q);
  if (dit) s.append(dit, ...(q.verrouillee ? [el("p", "discret", VERROU)] : []));
  if (fermee(q)) s.append(el("p", "discret", `Question fermée : ${q.raison}`));
  else if (!dit && !q.repondre) s.append(el("p", "discret", "Aucune réponse pour l'instant."));
  if (q.repondre) {
    const b = bouton(q.attendue ? "btn" : "btn btn-s", "Répondre à la question");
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
  const f = formulaireQuestion(fen, q, {
    code, garde: BROUILLONS.get(cleB), garder: (saisie) => BROUILLONS.set(cleB, saisie),
    poster: (corps, delai) => appeler("POST", `/api/questions/${q.cle}/reponse`, corps, "json", delai),
    perdu: "Votre session a expiré : reconnectez-vous.",
    fini: (recue) => {
      BROUILLONS.delete(cleB);
      fen.replaceChildren(x, titre, el("p", "dm-ok", "Votre réponse est enregistrée."), ...(q.suite ? [el("p", "qn-p", q.suite)] : []));
      x.focus();
      noterReponse(r, recue);
    },
  });
  const pied = el("div", "dm-pied");
  pied.append(f.message, f.envoyer);
  fen.append(x, titre, f.faits, f.deja, f.pourquoi, ...f.gestes, ...f.risque, f.choix, f.labZone, f.zone, f.pieces, pied);
  voile.append(fen);
  voile.addEventListener("click", (e) => e.stopPropagation());
  document.body.append(voile);
  fenetreDemande = { voile, depuis };
  f.viser();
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
  const n = q.get("ticket"), rang = q.get("question"), choix = q.get("choix"), repondre = q.get("repondre") === "1";
  if (n === null) return { ticket: "" };
  for (const k of ["ticket", "question", "choix", "repondre"]) q.delete(k);
  history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : ""));
  if (!/^\d{1,6}$/.test(n)) return { ticket: "" };
  return { ticket: n, rang: /^\d{1,2}$/.test(rang || "") ? Number(rang) : 0, choix: choix === null ? undefined : choix, repondre };
}

demarrer(async () => {
  if (!moi.onglet_retours) {
    poser([el("h1", null, "Demandes"), vueVide("Les demandes arrivent bientôt",
      "Vous pourrez poser ici une question, dire une difficulté ou un besoin, et suivre son état.")], true);
    return;
  }
  const { ticket: voulu, rang, choix, repondre } = ticketDuLien();
  let ouvert = "";
  await suivre([SOURCE_RETOURS, SOURCES.autos], (d, premier) => {
    const ticket = voulu && d[0].retours.find((r) => numeroTicket(r.id) === voulu);
    if (voulu && !ticket && premier) { filtres.q = voulu; filtres.g = ""; }
    if (ticket && filtres.q === voulu) filtres.q = filtres.g = "";
    donneesRetours = d;
    const ouvrir = ticket && (ouvert !== ticket.id || panneauMode === "retour") && !fenetreDemande;
    poser(vueRetours(d), premier);
    if (premier) ouvrirDepuisLien(d[1].automatisations);
    if (ouvrir) { ouvrirDetail(ticket, null); ouvert = ticket.id; }
  });
  if (repondre && !rang && !fenetreDemande && panneauMode === "retour") {
    const r = donneesRetours && donneesRetours[0].retours.find((y) => y.id === ouvert);
    if (r && r.repondre && !attendue(r)) ouvrirNouveau([], document.querySelector("#panneau-corps .rt-rep .btn"), null, r);
    return;
  }
  if (!rang || fenetreDemande || panneauMode !== "retour") return;
  const r = donneesRetours && donneesRetours[0].retours.find((y) => y.id === ouvert);
  const q = r && (r.questions || []).find((y) => y.cle === `${r.id}.${rang}`);
  if (q && q.repondre && !fermee(q)) ouvrirQuestion(r, q, document.querySelector("#panneau-corps .rt-rep .btn"), choix);
});

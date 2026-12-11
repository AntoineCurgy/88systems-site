"use strict";

function lienEcran(a) {
  return a.ecran.court || "applications.html?" + new URLSearchParams({ ecran: a.id });
}

function vueEcran(a) {
  const e = a.ecran, nom = e.nom || a.nom;
  const retour = el("a", "ap-retour");
  retour.href = "applications.html";
  retour.append(ico("chevron", 16), "Applications");
  const fil = el("div", "ap-fil");
  fil.append(retour, el("span", "ap-sep", "/"), el("h1", null, nom));
  const tete = el("div", "ap-tete");
  tete.append(fil);
  if (a.rodage || statutDe(a) === "construction") tete.append(el("span", "ap-essai", "À l'essai"));
  else if (e.equipe) tete.append(el("span", "ap-eq-t", e.equipe));
  const cadre = el("iframe", "ap-cadre");
  cadre.title = nom;
  cadre.src = API + "/api/automatisations/" + encodeURIComponent(a.id) + "/page";
  const app = el("div", "ap-app");
  app.append(tete, cadre);
  return [app];
}

function carteAppli(a) {
  const e = a.ecran, nom = e.nom || a.nom, url = lienEcran(a);
  const li = el("li", "carte ap-c");
  li.append(el("h2", "ap-nom", nom));
  const quoi = e.description || a.objectif;
  li.append(el("p", "ap-quoi", quoi || ""));
  const ouvrir = el("a", "btn b-l");
  ouvrir.href = url;
  ouvrir.setAttribute("aria-label", "Ouvrir " + nom);
  ouvrir.append("Ouvrir");
  const pied = el("div", "ap-pied");
  pied.append(ouvrir);
  li.append(pied);
  li.addEventListener("click", (e) => { if (!e.target.closest("a")) location.href = url; });
  return li;
}

function vueApplications([autos]) {
  const applis = autos.automatisations.filter((a) => a.ecran);
  const q = new URLSearchParams(location.search), voulu = q.get("ecran") || nomDeChemin();
  const ouvert = voulu && applis.find((a) => a.id === voulu || (a.ecran.court && a.ecran.court === voulu));
  q.delete("ecran");
  const reste = q.toString() ? "?" + q : "";
  if (ouvert) {
    if (ouvert.ecran.court) adressePropre(ouvert.ecran.court, reste);
    return vueEcran(ouvert);
  }
  if (nomDeChemin() !== "applications") adressePropre("applications", reste);
  const h1 = el("h1", null, "Applications");
  if (!applis.length) {
    const carte = el("div", "carte ca");
    carte.append(el("p", "ca-t", "Aucune application pour l'instant"),
      el("p", "discret", "Vos applications seront ici dès qu'elles sont mises en service."));
    return [h1, carte];
  }
  const ul = el("ul", "ap-liste");
  const lt = el("li", "ap-lt");
  lt.setAttribute("aria-hidden", "true");
  lt.append(el("span", null, "Application"), el("span", null, "Description"), el("span"));
  ul.append(lt, ...applis.map(carteAppli));
  return [h1, ul];
}

let ecranPose = false;
demarrer(() => suivre([SOURCES.autos], (d, premier) => {
  if (ecranPose) return;
  const vue = vueApplications(d);
  ecranPose = vue.some((x) => x.classList.contains("ap-app"));
  poser(vue, premier);
}));

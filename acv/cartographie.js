"use strict";

function dateCarte(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : "";
}

function vueCartographie([d]) {
  const tete = el("div", "tete-fixe");
  tete.append(el("h1", null, "Documentation"), ongletsDocumentation("cartographie"));
  if (!d.publiee) {
    const vide = el("div", "carte ca");
    vide.append(el("p", "ca-t", "Cartographie en cours"),
      el("p", "discret", "La carte de votre système d'information sera ici dès qu'elle est publiée."));
    return [figerTete(tete), vide];
  }
  const date = dateCarte(d.date), outils = el("div", "outils ligne ct-o");
  outils.append(el("p", "discret", date ? `Mise à jour le ${date}` : "Publiée"), el("span", "rt-sp"));
  if (d.pdf) {
    const pdf = el("a", "btn btn-s");
    pdf.append(ico("telecharger", 15));
    pdf.title = "Télécharger en PDF";
    pdf.href = API + "/api/cartographie/pdf";
    pdf.setAttribute("aria-label", "Télécharger la cartographie en PDF");
    outils.append(pdf);
  }
  const grand = el("a", "btn btn-s");
  grand.append(ico("carte", 15));
  grand.title = "Ouvrir en grand";
  grand.href = API + "/api/cartographie/page";
  grand.target = "_blank";
  grand.rel = "noopener";
  grand.setAttribute("aria-label", "Ouvrir la cartographie en grand (nouvel onglet)");
  outils.append(grand);
  if (!d.bandeau) tete.append(outils);
  const carte = el("div", "carte ct-c"), cadre = el("iframe");
  cadre.src = API + "/api/cartographie/page?cadre=1";
  cadre.title = "La carte de votre système d'information";
  carte.append(cadre);
  return [figerTete(tete), carte];
}

function lienVue() {
  const q = new URLSearchParams(location.search);
  const carte = q.get("carte") || "", vue = q.get("vue") || "";
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(carte) && !/^[A-Za-z0-9_-]{1,40}$/.test(vue)) return "";
  const p = /^[A-Za-z0-9_-]{1,40}$/.test(vue) ? "?" + new URLSearchParams({ vue }) : "";
  return API + "/api/cartographie/page" + p + (/^[A-Za-z0-9_-]{1,80}$/.test(carte) ? "#" + carte : "");
}

demarrer(() => suivre([SOURCES.cartographie], (d, premier) => {
  poser(vueCartographie(d), premier);
  const vers = premier && d.publiee ? lienVue() : "";
  let deja = 0;
  try { deja = Number(sessionStorage.getItem("carte-saut") || 0); } catch (_) { /* rien */ }
  if (vers && Date.now() - deja > 60000) {
    try { sessionStorage.setItem("carte-saut", String(Date.now())); } catch (_) { /* rien */ }
    location.replace(vers);
  }
}));

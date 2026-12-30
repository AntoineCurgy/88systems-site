"use strict";

const demande = new URLSearchParams(location.search);
const MOTIFS = { perdue: "Votre session a pris fin. Reconnectez-vous pour continuer.", fin: "Vous êtes déconnecté." };

function retour() {
  const r = demande.get("retour") || "";
  const [page, requete = ""] = r.split("?");
  if (page === "carte") return pageCarte(new URLSearchParams(requete));
  if (page === "ecran") return pageEcran(new URLSearchParams(requete));
  if (page === "doc") return pageDoc(new URLSearchParams(requete));
  if (page === "page") return pageReservee(new URLSearchParams(requete));
  return PAGES.includes(page) ? page + (requete ? "?" + requete : "") : "index.html";
}

function pageCarte(q) {
  const carte = q.get("carte") || "", vue = q.get("vue") || "";
  return API + "/api/cartographie/page"
    + (/^[A-Za-z0-9_-]{1,40}$/.test(vue) ? "?vue=" + vue : "")
    + (/^[A-Za-z0-9_-]{1,80}$/.test(carte) ? "#" + carte : "");
}

function pageEcran(q) {
  const aut = q.get("aut") || "";
  return /^[A-Za-z0-9_]{1,40}$/.test(aut) ? API + "/api/automatisations/" + aut + "/page" : "index.html";
}

function pageDoc(q) {
  const aut = q.get("aut") || "", onglet = q.get("onglet") || "";
  if (!/^[A-Za-z0-9_]{1,40}$/.test(aut)) return "index.html";
  return API + "/api/automatisations/" + aut + "/documentation/documentation" + (/^[a-z]{1,20}$/.test(onglet) ? "#" + onglet : "");
}

function pageReservee(q) {
  const nom = q.get("nom") || "", ancre = q.get("ancre") || "";
  if (!(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nom) && nom.length <= 40)) return "index.html";
  return nom + (/^[A-Za-z0-9_-]{1,40}$/.test(ancre) ? "#" + ancre : "");
}

let adresseSaisie = "";
const cases = () => [...document.querySelectorAll(".case-c")];

function direConnexion(texte, erreur = false, contact = null) {
  const m = $("message-connexion");
  m.replaceChildren();
  m.className = "message" + (erreur ? " erreur" : "");
  if (contact) {
    const a = el("a", null, contact);
    a.href = "mailto:" + contact;
    m.append("Cette adresse n'a pas encore de compte. Écrivez à ", a, " pour que l'administrateur vous ajoute.");
  } else {
    m.textContent = texte;
  }
}

function etape(n) {
  $("f-adresse").hidden = n !== 1;
  $("f-code").hidden = n !== 2;
  $("etape-1").classList.toggle("on", n === 1);
  $("etape-2").classList.toggle("on", n === 2);
  if (n === 1) $("adresse").focus(); else cases()[0].focus();
}

$("f-adresse").addEventListener("submit", async (e) => {
  e.preventDefault();
  const champ = $("adresse");
  adresseSaisie = champ.value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adresseSaisie)) {
    champ.setAttribute("aria-invalid", "true");
    return direConnexion("Saisissez une adresse complète, par exemple prenom.nom@compagniedephalsbourg.com.", true);
  }
  champ.removeAttribute("aria-invalid");
  direConnexion("Envoi du code…");
  const { statut, donnees } = await appeler("POST", "/api/connexion", { adresse: adresseSaisie });
  if (statut !== 200 || !donnees) return direConnexion(PANNE_SERVICE, true);
  if (donnees.inconnue) {
    champ.setAttribute("aria-invalid", "true");
    return direConnexion("", true, String(donnees.contact || CONTACT));
  }
  if (donnees.ok !== true) return direConnexion(String(donnees.message || PANNE_SERVICE), true);
  $("adresse-envoyee").textContent = adresseSaisie;
  document.querySelector("#f-code .envoye").hidden = donnees.deja === true;
  for (const c of cases()) c.value = "";
  direConnexion(donnees.deja ? "Trop de codes demandés : aucun nouveau code n’est parti. Saisissez le dernier code reçu, ou réessayez plus tard." : "");
  etape(2);
});

$("f-code").addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = cases().map((c) => c.value).join("");
  if (!/^\d{6}$/.test(code)) return direConnexion("Saisissez les six chiffres du code reçu.", true);
  direConnexion("Vérification…");
  const { statut } = await appeler("POST", "/api/session", { adresse: adresseSaisie, code });
  if (statut === 401) {
    for (const c of cases()) c.value = "";
    cases()[0].focus();
    return direConnexion("Ce code n'est pas valable, ou il a expiré. Demandez-en un nouveau.", true);
  }
  if (statut === 429) return direConnexion("Trop d'essais. Attendez un quart d'heure, puis demandez un nouveau code.", true);
  if (statut !== 200) return direConnexion(PANNE_SERVICE, true);
  viderCache();
  location.replace(retour());
});

$("changer-adresse").addEventListener("click", () => { direConnexion(""); etape(1); });

cases().forEach((x, i, toutes) => {
  x.addEventListener("focus", () => x.select());
  x.addEventListener("input", () => {
    const chiffres = x.value.replace(/\D/g, "");
    if (chiffres.length > 1) return repartir(chiffres, i);
    x.value = chiffres;
    if (chiffres && toutes[i + 1]) toutes[i + 1].focus();
  });
  x.addEventListener("keydown", (e) => {
    if (e.key === "Backspace" && !x.value && toutes[i - 1]) { toutes[i - 1].focus(); toutes[i - 1].value = ""; e.preventDefault(); }
    if (e.key === "ArrowLeft" && toutes[i - 1]) toutes[i - 1].focus();
    if (e.key === "ArrowRight" && toutes[i + 1]) toutes[i + 1].focus();
  });
  x.addEventListener("paste", (e) => {
    const t = ((e.clipboardData && e.clipboardData.getData("text")) || "").replace(/\D/g, "");
    if (!t) return;
    e.preventDefault();
    repartir(t, i);
  });
});

function repartir(chiffres, depuis) {
  const toutes = cases();
  const debut = chiffres.length >= 6 ? 0 : depuis;
  chiffres.slice(0, 6 - debut).split("").forEach((d, j) => { toutes[debut + j].value = d; });
  const suivant = Math.min(debut + chiffres.length, 5);
  toutes[suivant].focus();
}

(async () => {
  const motif = MOTIFS[demande.get("motif")];
  direConnexion(motif || "");
  etape(1);
  if (motif) return;
  const { statut } = await appeler("GET", "/api/moi");
  if (statut === 200) location.replace(retour());
})();

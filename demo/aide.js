"use strict";

demarrer(null);
const teteAide = document.querySelector(".tete-aide");
if (teteAide) figerTete(teteAide);

function ouvrirSujet(nom) {
  const b = [...document.querySelectorAll(".ah-t")].find((x) => x.dataset.sujet === nom && x.offsetParent);
  if (!b) return;
  for (const x of document.querySelectorAll(".ah-t")) x.setAttribute("aria-pressed", String(x === b));
  for (const s of document.querySelectorAll(".ah > section")) s.hidden = s.id !== nom;
}
for (const b of document.querySelectorAll(".ah-t")) {
  b.addEventListener("click", () => { ouvrirSujet(b.dataset.sujet); history.replaceState(null, "", "#" + b.dataset.sujet); });
}
addEventListener("hashchange", () => ouvrirSujet(location.hash.slice(1)));
ouvrirSujet(location.hash.slice(1));

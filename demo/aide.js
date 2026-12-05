// La page d'aide : un texte fixe. Le script ne fait que la session (avatar, garde).
"use strict";

demarrer(null);
// DEC_02066 : le titre et la phrase restent en haut, comme la tete figee des autres onglets ; le sommaire se cale dessous
const teteAide = document.querySelector(".tete-aide");
if (teteAide) figerTete(teteAide);

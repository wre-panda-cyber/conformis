/* init.js — démarrage : recharge la dernière mission ouverte si présente. */
"use strict";
(function(C){
  var cur = C.lsGet(C.LS_CUR, null);
  var boot = cur ? C.loadMission(cur).catch(function(){ C.closeMission(); }) : Promise.resolve();
  boot.then(function(){ return C.show("missions"); }).then(function(){ if(location.protocol === "file:"){ var b = document.createElement("div"); b.className = "card"; b.innerHTML = '<p class="pill p-absent">Ouverture directe d\'un fichier</p><p>Cet outil doit être ouvert via le lanceur ou un serveur local (127.0.0.1). Sur iPad, voir <a href="docs/MODE-EMPLOI.md">docs/MODE-EMPLOI.md</a>.</p>'; document.getElementById("view").appendChild(b); } });
})(CONFORMIS);

/* init.js — démarrage : recharge la dernière mission ouverte si présente. */
"use strict";
(function(C){
  var cur = C.lsGet(C.LS_CUR, null);
  var boot = cur ? C.loadMission(cur).catch(function(){ C.closeMission(); }) : Promise.resolve();
  boot.then(function(){ C.show("missions"); });
})(CONFORMIS);

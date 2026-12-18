/* M1 — Missions : créer, ouvrir, dupliquer. Export prévu en P7. */
"use strict";
(function(C){
  function listHtml(v){ var ix = C.missionIndex(); var h = '<div class="card"><h1>Missions</h1><p class="muted small">Une mission = un dossier autonome. Duplique-la pour une nouvelle mission.</p>'; if(!ix.length){ h += "<p>Aucune mission. Crée la première ci-dessous.</p>"; } else { h += "<table><tr><th>Mission</th><th>Client</th><th>Date</th><th></th></tr>"; ix.forEach(function(m){ h += "<tr><td>"+C.esc(m.name)+"</td><td>"+C.esc(m.client||"")+"</td><td>"+C.fmtDate(m.date)+"</td><td><button class=\"ghost\" data-open=\""+m.id+"\">Ouvrir</button></td></tr>"; }); h += "</table>"; } h += "</div>"; v.innerHTML = h + diagHtml(); bindDiag(v); Array.prototype.forEach.call(v.querySelectorAll("[data-open]"), function(b){ b.addEventListener("click", function(){ C.loadMission(b.getAttribute("data-open")).then(function(){ C.journal("Ouverture de la mission",""); C.toast("Mission ouverte"); C.show("missions"); }).catch(function(e){ C.toast(e.message); }); }); }); }
  function formHtml(v){ v.innerHTML = '<div class="card"><h1>Nouvelle mission</h1>' +
    '<label for="mName">Nom de la mission</label><input id="mName" placeholder="Audit conformité 2026">' +
    '<label for="mClient">Client (champ texte libre)</label><input id="mClient" placeholder="Nom du client">' +
    '<label for="mDate">Date</label><input id="mDate" type="date" value="'+C.today()+'">' +
    '<p style="margin-top:16px"><button class="act" id="mCreate">Créer la mission</button> <button class="ghost" id="mCancel">Annuler</button></p></div>';
    document.getElementById("mCreate").addEventListener("click", function(){ var name = document.getElementById("mName").value.trim(); if(!name){ C.toast("Donne un nom à la mission"); return; } var meta = C.createMission({ name:name, client: document.getElementById("mClient").value.trim(), date: document.getElementById("mDate").value }); C.loadMission(meta.id).then(function(){ C.journal("Création de la mission","Nom : "+name); C.toast("Mission créée"); C.show("missions"); }); });
    document.getElementById("mCancel").addEventListener("click", function(){ C.show("missions"); });
  }
  function dupHtml(v){ var ix = C.missionIndex(); var h = '<div class="card"><h1>Dupliquer une mission</h1><p class="small muted">Copie complète (documents, grille, EBIOS, journal) vers une nouvelle mission autonome.</p>'; if(!ix.length){ h += "<p>Aucune mission.</p>"; } else { h += '<table><tr><th>Mission</th><th></th></tr>'; ix.forEach(function(m){ h += "<tr><td>"+C.esc(m.name)+"</td><td><button class=\"ghost\" data-dup=\""+m.id+"\">Dupliquer</button></td></tr>"; }); h += "</table>"; } h += "</div>"; v.innerHTML = h; Array.prototype.forEach.call(v.querySelectorAll("[data-dup]"), function(b){ b.addEventListener("click", function(){ var src = b.getAttribute("data-dup"); var srcMeta = null; C.missionIndex().forEach(function(m){ if(m.id===src) srcMeta = m; }); var meta = C.createMission({ name: srcMeta.name+" (copie)", client: srcMeta.client, date: C.today(), duplicatedFrom: src }); var keys = ["refs","docs","grille","ebios","livrables","journal"]; Promise.all(keys.map(function(k){ return C.idbGet("m:"+src+":"+k).then(function(vv){ return C.idbSet("m:"+meta.id+":"+k, vv || (k==="journal"||k==="docs" ? [] : {})); }); })).then(function(){ return C.loadMission(meta.id); }).then(function(){ C.journal("Duplication depuis "+src,""); C.toast("Mission dupliquée"); C.show("missions"); }); }); }); }
  function diagHtml(){ return '<details class="card" id="diagBox"><summary>Diagnostic</summary><div id="diagBody"><p class="small muted">Chargement…</p></div><p><button class="ghost" id="diagCopy">Copier le diagnostic</button></p></details>'; }
  function bindDiag(v){
    var box = v.querySelector("#diagBox"); if(!box) return;
    var lines = [];
    lines.push("Conformis v" + C.version);
    lines.push("date: " + new Date().toISOString());
    lines.push("protocole: " + location.protocol);
    lines.push("userAgent: " + navigator.userAgent);
    try { localStorage.setItem("__t","1"); localStorage.removeItem("__t"); lines.push("localStorage: OK"); } catch(e){ lines.push("localStorage: INDISPONIBLE (" + e.message + ")"); }
    var idbP = new Promise(function(res){ try { var q = indexedDB.open("__t",1); q.onupgradeneeded = function(e){ e.target.result.createObjectStore("t"); }; q.onsuccess = function(){ q.result.close(); indexedDB.deleteDatabase("__t"); res("IndexedDB: OK"); }; q.onerror = function(){ res("IndexedDB: INDISPONIBLE"); }; } catch(e){ res("IndexedDB: INDISPONIBLE"); } });
    fetch("referentiels/index.json").then(function(r){ return r.ok ? r.json() : Promise.reject(new Error("HTTP "+r.status)); }).then(function(j){ lines.push("referentiels/index.json: OK (" + (j.referentiels||[]).length + " référentiels)"); }).catch(function(e){ lines.push("referentiels/index.json: ÉCHEC (" + e.message + ")"); });
    idbP.then(function(l){ lines.push(l); var b = v.querySelector("#diagBody"); if(b) b.innerHTML = "<pre class=\"small\" style=\"white-space:pre-wrap\">" + C.esc(lines.join("\n")) + "</pre>"; });
    var btn = v.querySelector("#diagCopy");
    if(btn) btn.addEventListener("click", function(){
      var txt = lines.join("\n");
      function fallback(){ var ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); C.toast("Diagnostic copié"); } catch(e){ C.toast("Copie impossible : sélectionne le texte et copie manuellement"); } ta.remove(); }
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(function(){ C.toast("Diagnostic copié"); }, fallback); } else { fallback(); }
    });
  }
  C.registerView({ id:"missions", title:"Missions", render:function(v){ return Promise.resolve().then(function(){
    if(C.M){ v.innerHTML = '<div class="card"><h1>'+C.esc(C.M.meta.name)+'</h1><table><tr><th>Client</th><td>'+C.esc(C.M.meta.client||"")+'</td></tr><tr><th>Date</th><td>'+C.fmtDate(C.M.meta.date)+'</td></tr><tr><th>Créée le</th><td>'+C.fmtDate(C.M.meta.createdAt)+'</td></tr></table>' +
    '<p class="small muted">Sélectionne un onglet pour travailler dans cette mission : référentiels, documents, correspondance, grille, EBIOS RM, livrables, journal.</p>' +
    '<p><button class="ghost" id="mDup">Dupliquer cette mission</button></p></div>';
    v.innerHTML += diagHtml(); bindDiag(v);
    document.getElementById("mDup").addEventListener("click", function(){ C.show("dupliquer"); }); return; }
    listHtml(v); var nb = document.createElement("p"); nb.innerHTML = '<button class="act" id="mNew">Nouvelle mission</button>'; v.appendChild(nb); document.getElementById("mNew").addEventListener("click", function(){ formHtml(v); });
  }); }});
  C.registerView({ id:"dupliquer", title:"Dupliquer", render:function(v){ return Promise.resolve().then(function(){ dupHtml(v); }); }});
})(CONFORMIS);

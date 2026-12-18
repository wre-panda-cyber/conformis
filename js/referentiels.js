/* M2 — Référentiels figés : embarquement, version, contrôle d'évolution, recherche. */
"use strict";
(function(C){
  function fetchIndex(){ return fetch("referentiels/index.json", {cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("index.json indisponible ("+r.status+") — les JSON seront générés par le workflow Référentiels."); return r.json(); }); }
  function stamp(r){ var s = r.meta.ref_id + " — référentiel v" + r.meta.version + " du " + (r.meta.publication_date||"n.d.") + " — récupéré le " + r.retrieved_at; if(r.sha256) s += " — sha256 " + r.sha256.slice(0,12); return s; }
  function diff(id, pub, M){ var f = M.refs[id]; return f && pub && String(pub.version) !== String(f.meta.version); }

  C.registerView({ id:"referentiels", title:"Référentiels", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Crée ou ouvre une mission d'+"'"+'abord (onglet Missions).</p></div>'; return; }
    var M = C.M;
    return fetchIndex().then(function(index){
      var h = '<div class="card"><h1>Référentiels de la mission</h1><p class="small muted">Les référentiels sont FIGÉS dans la mission (version, date, empreinte). Un audit ancien garde toujours les référentiels du jour de l'+"'"+'audit.</p>';
      var frozen = Object.keys(M.refs);
      if(frozen.length){ h += "<h2>Figés dans cette mission</h2><table><tr><th>Référentiel</th><th>Tampon</th><th>Exigences</th></tr>";
        frozen.forEach(function(id){ var r = M.refs[id]; var pub = null; index.referentiels.forEach(function(p){ if(p.id===id) pub=p; }); if(diff(id,pub,M)){ h += '<tr><td colspan="3"><span class="pill p-examen">Évolution</span> le référentiel '+C.esc(id)+' est passé en v'+C.esc(pub.version)+' depuis cette mission (figé : v'+C.esc(r.meta.version)+')</td></tr>'; } h += "<tr><td>"+C.esc(r.fr && r.fr.name || r.meta.name)+"</td><td class=\"small\">"+C.esc(stamp(r))+"</td><td>"+r.requirement_count+"</td></tr>"; });
        h += "</table>"; }
      h += "<h2>Disponibles</h2><table><tr><th>Référentiel</th><th>Version</th><th>Publié le</th><th>Exigences</th><th></th></tr>";
      index.referentiels.forEach(function(p){ var isIn = !!M.refs[p.id]; h += "<tr><td>"+C.esc(p.name_fr||p.name)+"<div class=\"small muted\">"+C.esc(p.ref_id)+"</div></td><td>v"+C.esc(p.version)+"</td><td>"+C.esc(p.publication_date||"n.d.")+"</td><td>"+p.requirement_count+"</td><td><button class=\""+(isIn?"ghost":"act")+"\" data-add=\""+p.id+"\" "+(isIn?"disabled":"")+">"+(isIn?"Figé":"Embarquer")+"</button></td></tr>"; });
      h += "</table></div>";
      h += '<div class="card"><h2>Chercher dans les référentiels figés</h2><label for="refQ">Recherche (identifiant ou intitulé, FR ou EN)</label><input id="refQ" placeholder="ex. A.8.25, chiffrement, sauvegarde"><div id="refRes"></div></div>';
      v.innerHTML = h;
      Array.prototype.forEach.call(v.querySelectorAll("[data-add]"), function(b){ b.addEventListener("click", function(){ var id = b.getAttribute("data-add"); var pub = null; index.referentiels.forEach(function(p){ if(p.id===id) pub=p; }); b.disabled = true; b.textContent = "Téléchargement…"; fetch("referentiels/"+pub.file).then(function(r){ return r.json(); }).then(function(data){ return C.sha256Hex(JSON.stringify(data)).then(function(sha){ data.sha256 = sha; M.refs[id] = data; return C.saveCollection("refs"); }); }).then(function(){ C.journal("Référentiel "+id+" figé dans la mission","v"+(pub&&pub.version)); C.toast("Référentiel figé (v"+pub.version+")"); C.show("referentiels"); }); }); });
      var q = document.getElementById("refQ"), res = document.getElementById("refRes");
      q.addEventListener("input", function(){ var s = C.slug(q.value); if(!s){ res.innerHTML = ""; return; } var rows = ""; var n = 0; Object.keys(M.refs).forEach(function(id){ var ref = M.refs[id]; (ref.requirements||[]).forEach(function(r){ var hay = C.slug(r.ref_id+" "+r.name+" "+((r.fr&&r.fr.name)||"")); if(hay.indexOf(s)>=0){ n++; if(n<=60){ rows += "<tr><td>"+C.esc(id)+"</td><td>"+C.esc(r.ref_id)+"</td><td>"+C.esc((r.fr&&r.fr.name)||r.name)+"</td><td>"+C.esc(r.chapter||"")+"</td></tr>"; } } }); }); res.innerHTML = n ? "<table><tr><th>Réf.</th><th>Id</th><th>Intitulé</th><th>Chapitre</th></tr>"+rows+"</table><p class=\"small muted\">"+n+" résultat(s)</p>" : "<p class=\"small muted\">Aucun résultat.</p>"; });
    }).catch(function(e){ v.innerHTML = '<div class="card"><h1>Référentiels</h1><p>'+C.esc(e.message)+"</p></div>"; });
  }); }});
})(CONFORMIS);

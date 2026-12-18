/* M8 — Traçabilité : journal de mission horodaté (quoi, quand, pourquoi), empreinte des
   référentiels, export/import .conformis (bundle JSON auto-suffisant), contrôle d'évolution. */
"use strict";
(function(C){
  var KEYS = ["refs","docs","grille","ebios","livrables","journal"];

  function bundleOf(M){ return { format:"conformis-bundle", version:1, exportedAt:new Date().toISOString(), meta:M.meta, data:{} ,}; }
  function exportMission(id){
    var meta = null; C.missionIndex().forEach(function(m){ if(m.id===id) meta=m; });
    if(!meta) return Promise.reject(new Error("Mission introuvable"));
    var b = bundleOf({meta:meta}); 
    return Promise.all(KEYS.map(function(k){ return C.idbGet("m:"+id+":"+k).then(function(v){ b.data[k] = v || (k==="journal"||k==="docs" ? [] : {}); }); })).then(function(){
      return new Blob([JSON.stringify(b)], {type:"application/json"});
    }).then(function(blob){ C.download(C.slug(meta.client||meta.name)+"-"+String(meta.date||"").replace(/-/g,"")+".conformis", blob); return b; });
  }
  function importBundle(file){
    return file.text().then(function(txt){
      var b = JSON.parse(txt);
      if(b.format!=="conformis-bundle") throw new Error("Fichier .conformis invalide");
      var meta = b.meta; meta.id = C.uid(); meta.importedAt = new Date().toISOString();
      var ix = C.missionIndex(); ix.unshift(meta); C.saveIndex(ix);
      return Promise.all(KEYS.map(function(k){ return C.idbSet("m:"+meta.id+":"+k, b.data[k] !== undefined ? b.data[k] : (k==="journal"||k==="docs" ? [] : {})); })).then(function(){ return meta; });
    });
  }

  C.registerView({ id:"journal", title:"Journal", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Ouvre une mission d\'abord.</p></div>'; return; }
    var M = C.M;
    var h = '<div class="card"><h1>Journal de mission</h1><p class="small muted">Traçabilité inaltérable : chaque action horodatée (quoi, quand, pourquoi).</p>';
    h += '<p><button class="ghost" id="jExp">Exporter le journal (.md)</button></p></div>';
    h += '<div class="card"><h2>Empreinte des référentiels figés</h2><table><tr><th>Référentiel</th><th>Version</th><th>Récupéré le</th><th>sha256</th></tr>';
    Object.keys(M.refs).forEach(function(id){ var r = M.refs[id]; h += "<tr><td>"+C.esc(r.meta.ref_id)+"</td><td>v"+C.esc(r.meta.version)+"</td><td>"+C.esc(r.retrieved_at)+"</td><td class=\"small\">"+C.esc(r.sha256||"—")+"</td></tr>"; });
    h += "</table></div>";
    h += '<div class="card"><h2>Entrées ('+M.journal.length+')</h2><table><tr><th>Quand</th><th>Quoi</th><th>Pourquoi</th></tr>';
    M.journal.slice().reverse().forEach(function(j){ h += "<tr><td class=\"small\">"+C.esc(j.ts)+"</td><td>"+C.esc(j.quoi)+"</td><td class=\"small muted\">"+C.esc(j.pourquoi||"—")+"</td></tr>"; });
    h += "</table></div>";
    v.innerHTML = h;
    document.getElementById("jExp").addEventListener("click", function(){
      var md = "---\ndate: "+C.today()+"\ndomaine: cyber\nclient: "+JSON.stringify(M.meta.client||"")+"\netat: archive\ntags: [journal, conformis]\n---\n\n# Journal de mission — "+M.meta.name+"\n\n| Quand | Quoi | Pourquoi |\n|---|---|---|\n";
      M.journal.forEach(function(j){ md += "| "+j.ts+" | "+j.quoi.replace(/\|/g,"/")+" | "+(j.pourquoi||"—").replace(/\|/g,"/")+" |\n"; });
      C.download("journal-"+C.slug(M.meta.client)+"-"+C.today().replace(/-/g,"")+".md", new Blob([md], {type:"text/markdown"}));
    });
  }); }});

  C.registerView({ id:"export", title:"Export", render:function(v){ return Promise.resolve().then(function(){
    var h = '<div class="card"><h1>Export / import .conformis</h1><p class="small muted">Une mission = un fichier unique auto-suffisant : référentiels figés (avec versions et empreintes), documents ingérés, extractions, grille, données EBIOS RM éventuelles (conservées telles quelles), livrables, journal. iPadOS : le fichier s\'exporte, se duplique dans Fichiers et se range. Sur Mac : déplier en dossier avec tools/extract_conformis.py.</p>';
    var ix = C.missionIndex();
    if(!ix.length) h += "<p>Aucune mission.</p>";
    else { h += "<table><tr><th>Mission</th><th>Client</th><th></th></tr>"; ix.forEach(function(m){ h += "<tr><td>"+C.esc(m.name)+"</td><td>"+C.esc(m.client||"")+'</td><td><button class="act" data-exp="'+m.id+'">Exporter</button></td></tr>'; }); h += "</table>"; }
    h += '<p style="margin-top:16px"><button class="act" id="impBtn">Importer un fichier .conformis</button></p></div>';
    v.innerHTML = h;
    Array.prototype.forEach.call(v.querySelectorAll("[data-exp]"), function(b){ b.addEventListener("click", function(){ exportMission(b.getAttribute("data-exp")).then(function(){ C.toast("Mission exportée en .conformis"); C.journal("Export .conformis",""); }).catch(function(e){ C.toast("Erreur : "+e.message); }); }); });
    var fi = document.getElementById("fileInput");
    document.getElementById("impBtn").addEventListener("click", function(){ fi.value=""; fi.click(); });
    fi.onchange = function(){ var f = (fi.files||[])[0]; if(!f) return; importBundle(f).then(function(meta){ C.toast("Mission importée : "+meta.name); C.show("missions"); }).catch(function(e){ C.toast("Import impossible : "+e.message); }); };
  }); }});
})(CONFORMIS);

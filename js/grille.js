/* M5 — Grille d'écart : statuts, justification obligatoire (partiel, non applicable),
   preuves, taux global et par chapitre, matrice de chaleur. */
"use strict";
(function(C){
  var STATUS_LABEL = { "couvert":"Couvert", "partiel":"Partiel", "absent":"Absent", "non-applicable":"Non applicable", "a-examiner":"À examiner" };

  function rowsOf(){ var rows = []; var M = C.M; Object.keys(M.grille).forEach(function(k){ rows.push({key:k, g:M.grille[k]}); }); rows.sort(function(a,b){ return (a.g.req&&a.g.req.refId||"").localeCompare(b.g.req&&b.g.req.refId||"") || a.key.localeCompare(b.key); }); return rows; }
  function taux(rows){ var app = rows.filter(function(r){ return r.g.status!=="non-applicable" && r.g.status!=="a-examiner"; }); var cov = app.filter(function(r){ return r.g.status==="couvert"; }).length; var par = app.filter(function(r){ return r.g.status==="partiel"; }).length; var tot = app.length; var pct = tot ? Math.round(100*(cov+0.5*par)/tot) : 0; return { cov:cov, par:par, abs:app.filter(function(r){ return r.g.status==="absent"; }).length, na:rows.filter(function(r){ return r.g.status==="non-applicable"; }).length, ex:rows.filter(function(r){ return r.g.status==="a-examiner"; }).length, tot:tot, pct:pct }; }
  function byChapter(rows){ var ch = {}; rows.forEach(function(r){ if(!r.g.req) return; var c = (r.g.req.referentiel)+" / "+(r.g.req.chapter||"—"); if(!ch[c]) ch[c] = { couvert:0, partiel:0, absent:0, "non-applicable":0, "a-examiner":0, tot:0 }; ch[c][r.g.status] = (ch[c][r.g.status]||0)+1; ch[c].tot++; }); return ch; }

  C.registerView({ id:"grille", title:"Grille", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Ouvre une mission d'+"'"+'abord.</p></div>'; return; }
    var M = C.M; var rows = rowsOf();
    var t = taux(rows);
    var h = '<div class="card"><h1>Grille d'+"'"+'écart</h1>';
    if(!rows.length){ h += '<p class="small muted">Grille vide : embarque des référentiels puis lance la correspondance (elle pré-remplit la grille au statut « à examiner »).</p></div>'; v.innerHTML = h; return; }
    h += '<div class="row"><div class="grow"><div class="small muted">Taux de couverture global (exigences applicables)</div><div class="pct" style="font-size:26px">'+t.pct+' %</div><div class="bar"><div style="width:'+t.pct+'%"></div></div></div>';
    h += '<div><table><tr><th>Statut</th><th></th></tr><tr><td>Couvert</td><td>'+t.cov+'</td></tr><tr><td>Partiel</td><td>'+t.par+'</td></tr><tr><td>Absent</td><td>'+t.abs+'</td></tr><tr><td>Non applicable</td><td>'+t.na+'</td></tr><tr><td>À examiner</td><td>'+t.ex+'</td></tr></table></div></div>';
    var ch = byChapter(rows); var chapters = Object.keys(ch).sort();
    h += "<h2>Matrice de chaleur par chapitre</h2><table><tr><th>Chapitre</th><th>Couvert</th><th>Partiel</th><th>Absent</th><th>NA</th><th>À ex.</th><th>Taux</th></tr>";
    chapters.forEach(function(c){ var d = ch[c]; var app = d.tot - d["non-applicable"] - d["a-examiner"]; var pct = app ? Math.round(100*(d.couvert+0.5*d.partiel)/app) : 0; h += "<tr><td>"+C.esc(c)+"</td><td>"+(d.couvert?"<b>"+d.couvert+"</b>":"0")+"</td><td>"+(d.partiel?"<b>"+d.partiel+"</b>":"0")+"</td><td>"+(d.absent?"<b>"+d.absent+"</b>":"0")+"</td><td>"+d["non-applicable"]+"</td><td>"+d["a-examiner"]+"</td><td>"+pct+" %</td></tr>"; });
    h += "</table></div>";
    h += '<div class="card"><h2>Filtres</h2><div class="row"><div class="grow"><label for="gQ">Recherche (identifiant ou intitulé)</label><input id="gQ"></div><div class="grow"><label for="gS">Statut</label><select id="gS"><option value="">Tous</option>'+Object.keys(STATUS_LABEL).map(function(s){ return '<option value="'+s+'">'+STATUS_LABEL[s]+"</option>"; }).join("")+"</select></div></div><div id="gTable"></div></div>";
    v.innerHTML = h;
    var gQ = document.getElementById("gQ"), gS = document.getElementById("gS"), gT = document.getElementById("gTable");
    function draw(){ var f = C.slug(gQ.value); var sel = gS.value; var list = rows.filter(function(r){ if(sel && r.g.status!==sel) return false; if(f){ var hay = C.slug((r.g.req&&r.g.req.refId||"")+" "+(r.g.req&&r.g.req.name||"")); if(hay.indexOf(f)<0) return false; } return true; });
      var hh = "<table><tr><th>Id</th><th>Intitulé</th><th>Statut</th><th>Justification / preuves</th></tr>";
      list.slice(0, 400).forEach(function(r){ var g = r.g; var need = (g.status==="partiel"||g.status==="non-applicable") && !(g.justification||"").trim();
        hh += "<tr><td>"+C.esc(g.req&&g.req.refId||r.key)+"</td><td>"+C.esc(g.req&&g.g&&g.g.req&&g.g.req.name||"")+"</td>";
        hh += '<td><select data-st="'+r.key+'">'+Object.keys(STATUS_LABEL).map(function(s){ return '<option value="'+s+'"'+(g.status===s?" selected":"")+">"+STATUS_LABEL[s]+"</option>"; }).join("")+"</select></td>";
        hh += '<td><textarea data-just="'+r.key+'" placeholder="'+(need?"Justification OBLIGATOIRE pour ce statut":"Justification")+'" style="min-height:60px">'+C.esc(g.justification||"")+"</textarea>";
        (g.preuves||[]).forEach(function(p){ hh += '<p class="small">[+] '+C.esc(p.docName)+" — "+C.esc(p.section)+" : « "+C.esc((p.snippet||"").slice(0,160))+"»</p>"; });
        if(g.proposition && g.proposition.length){ hh += '<p class="small muted">Proposition déterministe (score '+g.proposition[0].score+") : "+C.esc(g.proposition[0].explique)+"</p>"; }
        hh += "</td></tr>"; });
      hh += "</table><p class=\"small muted\">"+list.length+" exigence(s) affichée(s) sur "+rows.length+".</p>";
      gT.innerHTML = hh;
      Array.prototype.forEach.call(gT.querySelectorAll("[data-st]"), function(s){ s.addEventListener("change", function(){ var k = s.getAttribute("data-st"); M.grille[k].status = s.value; C.saveCollection("grille").then(function(){ C.journal("Statut « "+STATUS_LABEL[s.value]+" » : "+k,""); C.show("grille"); }); }); });
      Array.prototype.forEach.call(gT.querySelectorAll("[data-just]"), function(ta){ ta.addEventListener("change", function(){ var k = ta.getAttribute("data-just"); M.grille[k].justification = ta.value; C.saveCollection("grille"); }); });
    }
    gQ.addEventListener("input", draw); gS.addEventListener("change", draw); draw();
  }); }});
})(CONFORMIS);

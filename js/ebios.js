/* M6 — EBIOS RM dans la mission : 5 ateliers (biens essentiels et supports, sources de risque,
   scénarios stratégiques, scénarios opérationnels, traitement), échelles paramétrables,
   matrice de risque, registre propre à la mission. Méthode ANSSI EBIOS RM. */
"use strict";
(function(C){
  function E(){ var M = C.M; if(!M.ebios) M.ebios = {}; var e = M.ebios; e.echelles = e.echelles || { vraisemblance:4, gravite:4 }; e.biens = e.biens||[]; e.sources = e.sources||[]; e.strat = e.strat||[]; e.op = e.op||[]; e.tr = e.tr||[]; return e; }
  function val(id){ var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function num(id){ return +val(id); }
  function inp(id,lab,ph){ return '<label for="'+id+'">'+lab+'</label><input id="'+id+'" placeholder="'+(ph||"")+'">'; }
  function sel(id,lab,opts){ var h = '<label for="'+id+'">'+lab+'</label><select id="'+id+'">'; opts.forEach(function(o){ h += '<option value="'+C.esc(o.v)+'"'+(o.sel?" selected":"")+">"+C.esc(o.t)+"</option>"; }); return h+"</select>"; }
  function lv(max){ var a = []; for(var i=1;i<=max;i++) a.push({v:i,t:String(i)}); return a; }

  C.registerView({ id:"ebios", title:"EBIOS RM", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Ouvre une mission d'+"'"+'abord.</p></div>'; return; }
    var e = E(); var V = e.echelles.vraisemblance, G = e.echelles.gravite;
    function card(t,b){ return '<div class="card"><h2>'+t+'</h2>'+b+'</div>'; }
    function addBtn(kind,label){ return '<p style="margin-top:12px"><button class="act" data-add="'+kind+'">'+label+'</button></p>'; }

    var h = '<div class="card"><h1>EBIOS RM — '+C.esc(C.M.meta.name)+'</h1><p class="small muted">Les 5 ateliers de la méthode, cadrés dans cette mission. Échelles paramétrables, matrice et registre propres à la mission.</p>';
    h += '<div class="row"><div class="grow">'+sel("eV","Échelle de vraisemblance",lv(6).map(function(o){ o.sel=(o.v===V); return o; }))+'</div><div class="grow">'+sel("eG","Échelle de gravité",lv(6).map(function(o){ o.sel=(o.v===G); return o; }))+'</div></div></div>';

    var a1 = "";
    e.biens.forEach(function(b){ a1 += '<p><b>'+C.esc(b.nom)+'</b> <span class="small muted">supports : '+C.esc((b.supports||[]).join(", "))+'</span> <button class="ghost" data-del="bien:'+b.id+'">Retirer</button></p>'; });
    a1 += inp("bNom","Bien essentiel","ex. Continuité de service, Image, Données clients");
    a1 += inp("bSup","Supports (séparés par des virgules)","ex. serveur de fichiers, messagerie, site web");
    h += card("Atelier 1 — Biens essentiels et supports", a1 + addBtn("bien","Ajouter le bien essentiel"));

    var a2 = "";
    e.sources.forEach(function(s){ a2 += '<p><b>'+C.esc(s.nom)+'</b> <span class="small muted">('+C.esc(s.type)+") "+C.esc(s.description||"")+'</span> <button class="ghost" data-del="source:'+s.id+'">Retirer</button></p>'; });
    a2 += inp("sNom","Source de risque","ex. Cybercriminels opportunistes, insider malveillant");
    a2 += sel("sType","Type",[{v:"interne",t:"Interne"},{v:"externe",t:"Externe"}]);
    a2 += inp("sDesc","Description / motivation","");
    h += card("Atelier 2 — Sources de risque", a2 + addBtn("source","Ajouter la source de risque"));

    var a3 = "";
    e.strat.forEach(function(s){ var src=null,bi=null; e.sources.forEach(function(x){ if(x.id===s.sourceId) src=x; }); e.biens.forEach(function(x){ if(x.id===s.bienId) bi=x; }); a3 += '<p><b>'+C.esc(src?src.nom:"?")+" → "+C.esc(bi?bi.nom:"?")+'</b> <span class="small muted">'+C.esc(s.description||"")+" — ambition "+s.ambition+"/4</span> <button class=\"ghost\" data-del=\"strat:"+s.id+'">Retirer</button></p>'; });
    a3 += sel("stSrc","Source",e.sources.map(function(x){ return {v:x.id,t:x.nom}; }));
    a3 += sel("stBien","Bien visé",e.biens.map(function(x){ return {v:x.id,t:x.nom}; }));
    a3 += sel("stAmb","Ambition",lv(4));
    a3 += inp("stDesc","Scénario stratégique (objectif redouté)","ex. Interrompre l'activité industrielle");
    h += card("Atelier 3 — Scénarios stratégiques", a3 + addBtn("strat","Ajouter le scénario stratégique"));

    var a4 = "";
    e.op.forEach(function(o){ a4 += '<p><b>'+C.esc(o.nom)+'</b> <span class="small muted">V'+o.v+" × G"+o.g+" → risque <b>"+(o.v*o.g)+"</b> — "+C.esc(o.cheminement||"")+'</span> <button class="ghost" data-del="op:'+o.id+'">Retirer</button></p>'; });
    a4 += inp("oNom","Scénario opérationnel","ex. Rançongiciel via accès distant d'un sous-traitant");
    a4 += sel("oStrat","Scénario stratégique rattaché",e.strat.map(function(x){ return {v:x.id,t:(x.description||"scénario").slice(0,50)}; }));
    a4 += inp("oCh","Cheminement d'attaque (résumé)","");
    a4 += '<div class="row"><div class="grow">'+sel("oV","Vraisemblance",lv(V))+'</div><div class="grow">'+sel("oG","Gravité",lv(G))+'</div></div>';
    h += card("Atelier 4 — Scénarios opérationnels", a4 + addBtn("op","Ajouter le scénario opérationnel"));

    var cells = {};
    e.op.forEach(function(o){ var k = o.v+"_"+o.g; (cells[k]=cells[k]||[]).push(o); });
    var m = '<table><tr><th>\</th>'; for(var g2=1;g2<=G;g2++) m += "<th>G"+g2+"</th>"; m += "</tr>";
    for(var vv=V;vv>=1;vv--){ m += "<tr><th>V"+vv+"</th>"; for(var gg=1;gg<=G;gg++){ var c = cells[vv+"_"+gg]||[]; var cl = c.length? (vv*gg>=9?"p-absent":(vv*gg>=4?"p-partiel":"p-examen")) : ""; m += '<td style="text-align:center">'+(c.length?'<span class="pill '+cl+'">'+c.length+"</span>":"")+"</td>"; } m += "</tr>"; }
    m += "</table><p class=\"small muted\">Criticité = vraisemblance x gravité. Vert < 4, orange 4-8, rouge >= 9.</p>";
    h += card("Matrice de risque", m);

    var reg = "<table><tr><th>Scénario opérationnel</th><th>V</th><th>G</th><th>Risque</th></tr>";
    e.op.slice().sort(function(a,b){ return b.v*b.g - a.v*a.g; }).forEach(function(o){ reg += "<tr><td>"+C.esc(o.nom)+"</td><td>"+o.v+"</td><td>"+o.g+"</td><td><b>"+(o.v*o.g)+"</b></td></tr>"; });
    reg += "</table>";
    h += card("Registre de risque de la mission", reg);

    var a5 = "";
    e.tr.forEach(function(t2){ a5 += '<p><b>'+C.esc(t2.mesure)+'</b> <span class="small muted">priorité '+C.esc(t2.prio)+", exigence liée : "+C.esc(t2.ref||"—")+'</span> <button class="ghost" data-del="tr:'+t2.id+'">Retirer</button></p>'; });
    a5 += inp("tMes","Mesure de traitement","ex. MFA obligatoire sur tous les accès distants");
    a5 += sel("tOp","Scénario traité",e.op.map(function(x){ return {v:x.id,t:x.nom.slice(0,50)}; }));
    a5 += sel("tPrio","Priorité",[{v:"1",t:"1 — rapide / faible effort"},{v:"2",t:"2"},{v:"3",t:"3 — lourd"}]);
    a5 += inp("tRef","Exigence liée (ex. A.8.5, ISO 27001:2022)","");
    h += card("Atelier 5 — Traitement", a5 + addBtn("tr","Ajouter la mesure de traitement"));

    v.innerHTML = h;

    function rerender(quoi, pourquoi){ C.saveCollection("ebios").then(function(){ C.journal(quoi, pourquoi||""); C.show("ebios"); }); }
    document.getElementById("eV").addEventListener("change", function(el){ e.echelles.vraisemblance = +el.target.value; rerender("Échelle de vraisemblance : "+el.target.value); });
    document.getElementById("eG").addEventListener("change", function(el){ e.echelles.gravite = +el.target.value; rerender("Échelle de gravité : "+el.target.value); });
    Array.prototype.forEach.call(v.querySelectorAll("[data-add]"), function(b){ b.addEventListener("click", function(){
      var kind = b.getAttribute("data-add");
      if(kind==="bien"){ if(!val("bNom")){ C.toast("Nom du bien requis"); return; } e.biens.push({id:C.uid(), nom:val("bNom"), supports:val("bSup").split(",").map(function(s){return s.trim();}).filter(Boolean)}); rerender("Bien essentiel ajouté : "+val("bNom")); }
      if(kind==="source"){ if(!val("sNom")){ C.toast("Nom de la source requis"); return; } e.sources.push({id:C.uid(), nom:val("sNom"), type:val("sType"), description:val("sDesc")}); rerender("Source de risque ajoutée : "+val("sNom")); }
      if(kind==="strat"){ if(!e.sources.length||!e.biens.length){ C.toast("Ajoute d'abord une source et un bien"); return; } e.strat.push({id:C.uid(), sourceId:val("stSrc"), bienId:val("stBien"), ambition:val("stAmb"), description:val("stDesc")}); rerender("Scénario stratégique ajouté"); }
      if(kind==="op"){ if(!val("oNom")){ C.toast("Nom du scénario requis"); return; } e.op.push({id:C.uid(), stratId:val("oStrat"), nom:val("oNom"), cheminement:val("oCh"), v:num("oV"), g:num("oG")}); rerender("Scénario opérationnel ajouté : "+val("oNom"), "Risque V"+num("oV")+"xG"+num("oG")); }
      if(kind==="tr"){ if(!val("tMes")){ C.toast("Mesure requise"); return; } e.tr.push({id:C.uid(), opId:val("tOp"), mesure:val("tMes"), prio:val("tPrio"), ref:val("tRef")}); rerender("Traitement ajouté : "+val("tMes")); }
    }); });
    Array.prototype.forEach.call(v.querySelectorAll("[data-del]"), function(b){ b.addEventListener("click", function(){
      var parts = b.getAttribute("data-del").split(":"); var kind = parts[0], id = parts[1];
      ["biens","sources","strat","op","tr"].forEach(function(kk){ var key = kk==="biens"?"bien":kk==="sources"?"source":kk==="strat"?"strat":kk==="op"?"op":"tr"; if(kind===key){ e[kk] = e[kk].filter(function(x){ return x.id!==id; }); } });
      rerender("Suppression EBIOS ("+kind+")");
    }); });
  }); }});
})(CONFORMIS);

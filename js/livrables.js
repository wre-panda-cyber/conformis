/* M7 — Livrables : note de cadrage, SOA, analyse d'écart, plan d'action priorisé,
   trame de PSSI, rapport d'audit. Sortie PDF (jsPDF + autotable) ET Markdown avec frontmatter
   YAML (date, domaine: cyber, client, etat, tags). Chaque livrable porte le TAMpon des
   référentiels appliqués. Chaque écart cite la clause client ET l'identifiant d'exigence. */
"use strict";
(function(C){
  function frontmatter(client, etat, tags){ return "---\n" + "date: "+C.today()+"\ndomaine: cyber\nclient: "+JSON.stringify(client||"")+"\netat: "+(etat||"brouillon")+"\ntags: ["+ (tags||[]).map(function(t){ return "audit-conformite, "+t; }).join(", ") +"]\n---\n"; }
  function tampon(M, md){ var L = M.meta.client+" — mission "+M.meta.name+" — "+C.today(); var refs = Object.keys(M.refs).map(function(id){ var r = M.refs[id]; return r.meta.ref_id+" — référentiel v"+r.meta.version+" du "+(r.meta.publication_date||"n.d.")+" — récupéré le "+r.retrieved_at+(r.sha256?" — sha256 "+r.sha256.slice(0,12):"" ); }); return (md?"## Référentiels appliqués\n":"RÉFÉRENTIELS APPLIQUÉS\n") + refs.map(function(s){ return (md?"- ":"  ") + s; }).join("\n") + "\n\n" + (md?"":"MISSION : "+L+"\n\n"); }
  function rowsG(M, filter){ var out = []; Object.keys(M.grille).forEach(function(k){ var g = M.grille[k]; if(!g.req) return; if(filter && filter.indexOf(g.status)<0) return; out.push(g); }); out.sort(function(a,b){ return a.req.refId.localeCompare(b.req.refId, undefined, {numeric:true}); }); return out; }
  function pctG(M){ var rows = rowsG(M, ["couvert","partiel","absent"]); if(!rows.length) return 0; var s = 0; rows.forEach(function(g){ s += g.status==="couvert"?1:0.5; }); return Math.round(100*s/rows.length); }

  var GEN = {};
  GEN["note-cadrage"] = { titre: "Note de cadrage", md: function(M){ var h = frontmatter(M.meta.client, "brouillon", ["note-cadrage"]) + "# Note de cadrage — "+M.meta.name+"\n\n"+tampon(M,true);
    h += "## Périmètre\nClient : "+(M.meta.client||"n.c.")+"\nDate de mission : "+M.meta.date+"\n\n## Documents de référence ingérés\n";
    M.docs.forEach(function(d){ h += "- "+d.name+" ("+d.sections.length+" sections)\n"; });
    h += "\n## Référentiels audités\n"; Object.keys(M.refs).forEach(function(id){ h += "- "+M.refs[id].meta.ref_id+" ("+M.refs[id].requirement_count+" exigences)\n"; });
    h += "\n## Méthode\nCorrespondance déterministe (mots-clés et synonymes), grille d'écart à 5 statuts, justification citée (clause document client + identifiant d'exigence). Rien n'est validé automatiquement.\n";
    return h; }};
  GEN["soa"] = { titre: "Déclaration d'applicabilité (SOA)", md: function(M){ var h = frontmatter(M.meta.client, "brouillon", ["soa"]) + "# Déclaration d'applicabilité\n\n"+tampon(M,true); 
    ["couvert","partiel","absent","non-applicable","a-examiner"].forEach(function(st){ h += "\n## "+st+"\n"; var rows = rowsG(M,[st]); if(!rows.length) h += "_(aucune)_\n"; rows.forEach(function(g){ h += "- **"+g.req.refId+"** — "+g.req.name+" — "+(g.justification||"—")+"\n"; }); }); return h; }};
  GEN["analyse-ecart"] = { titre: "Analyse d'écart", md: function(M){ var h = frontmatter(M.meta.client, "brouillon", ["analyse-ecart"]) + "# Analyse d'écart\n\n"+tampon(M,true);
    h += "Taux de couverture (exigences applicables) : **"+pctG(M)+" %**\n\n";
    var rows = rowsG(M,["partiel","absent"]); h += "## Écarts (partiel et absent)\n\n| Exigence | Intitulé | Statut | Justification (clause client + exigence) |\n|---|---|---|---|\n";
    rows.forEach(function(g){ var j = g.justification||""; if(!j && g.proposition && g.proposition.length){ j = g.proposition[0].explique; } h += "| "+g.req.referentiel+" "+g.req.refId+" | "+(g.req.name||"").replace(/\|/g,"/")+" | "+g.status+" | "+(j||"—").replace(/\|/g,"/")+" |\n"; });
    h += "\n## Preuves citées\n\n"; rows.forEach(function(g){ (g.preuves||[]).forEach(function(p){ h += "- "+g.req.refId+" : « "+(p.snippet||"").slice(0,200).replace(/\n/g," ")+" » ("+p.docName+", "+p.section+")\n"; }); });
    return h; }};
  GEN["plan-action"] = { titre: "Plan d'action priorisé", md: function(M){ var h = frontmatter(M.meta.client, "brouillon", ["plan-action"]) + "# Plan d'action priorisé\n\n"+tampon(M,true);
    h += "Priorisation : criticité x effort, échéance. Criticité 3 = écart absent, 2 = partiel.\n\n| Priorité | Action | Exigence | Criticité | Effort | Échéance |\n|---|---|---|---|---|---|\n";
    var acts = M.planAction || (M.planAction = []);
    if(!acts.length){ rowsG(M,["absent","partiel"]).forEach(function(g){ acts.push({ id:C.uid(), exigence:g.req.referentiel+" "+g.req.refId, action:"Mettre en conformité : "+g.req.name, crit: g.status==="absent"?3:2, effort:2, ech:"à définir" }); }); }
    acts.slice().sort(function(a,b){ return (b.crit*b.crit)-(a.crit*a.crit) || a.effort-b.effort; }).forEach(function(a){ h += "| P"+(a.crit*a.crit>=6?"1":a.crit*a.crit>=3?"2":"3")+" | "+a.action.replace(/\|/g,"/")+" | "+a.exigence+" | "+a.crit+" | "+a.effort+" | "+a.ech+" |\n"; });
    return h; }};
  GEN["pssi"] = { titre: "Trame de PSSI", md: function(M){ var h = frontmatter(M.meta.client, "brouillon", ["pssi","trame"]) + "# Trame de PSSI — à compléter\n\n"+tampon(M,true);
    ["1. Engagement de direction et périmètre","2. Gouvernance et responsabilités (RSSI, comité)","3. Gestion des risques (EBIOS RM de la mission)","4. Politique de gestion des accès et des habilitations","5. Sécurité des postes, serveurs et réseau (durcissement, mises à jour, antivirus)","6. Sauvegardes et plan de continuité/reprise","7. Journalisation et supervision","8. Gestion des incidents (procédure, contacts, notification)","9. Sensibilisation et formation","10. Relations fournisseurs et accès distants","11. Cryptographie et protection des données","12. Sécurité physique","13. Non-conformités, audits et amélioration continue"].forEach(function(s){ h += "## "+s+"\n_(à rédiger, en lien avec les écarts relevés)_\n\n"; }); return h; }};
  GEN["rapport-audit"] = { titre: "Rapport d'audit", md: function(M){ var h = frontmatter(M.meta.client, "final", ["rapport-audit"]) + "# Rapport d'audit\n\n"+tampon(M,true);
    h += "## Synthèse\nTaux de couverture : "+pctG(M)+" %. Documents audités : "+M.docs.length+". Exigences évaluées : "+Object.keys(M.grille).length+".\n\n## Contexte et périmètre\n"+(M.meta.client||"")+", mission du "+M.meta.date+".\n\n## Principaux écarts\n"; rowsG(M,["absent"]).slice(0,15).forEach(function(g){ h += "- "+g.req.referentiel+" "+g.req.refId+" — "+g.req.name+"\n"; });
    h += "\n## Risques (données EBIOS RM de la mission, lecture seule)\n"; (M.ebios&&M.ebios.op||[]).slice().sort(function(a,b){ return b.v*b.g-a.v*a.g; }).slice(0,10).forEach(function(o){ h += "- "+o.nom+" (V"+o.v+"xG"+o.g+" = "+(o.v*o.g)+")\n"; });
    h += "\n## Journal de mission\n"; (M.journal||[]).forEach(function(j){ h += "- "+j.ts+" : "+C.esc(j.quoi)+"\n"; }); return h; }};

  function pdfOf(key, M){
    var g = GEN[key]; var { jsPDF } = window.jspdf; var doc = new jsPDF({unit:"pt", format:"a4"});
    var y = 60; doc.setFontSize(18); doc.text(g.titre, 40, y); y += 20;
    doc.setFontSize(9);
    Object.keys(M.refs).forEach(function(id){ var r = M.refs[id]; doc.text(r.meta.ref_id+" — référentiel v"+r.meta.version+" du "+(r.meta.publication_date||"n.d.")+" — récupéré le "+r.retrieved_at+(r.sha256?" — sha256 "+r.sha256.slice(0,12):""), 40, y); y += 12; });
    doc.text("Mission : "+M.meta.name+" — Client : "+(M.meta.client||"")+" — "+C.today(), 40, y); y += 24;
    doc.setFontSize(11);
    var body = g.md(M).replace(/^---[\s\S]*?---\n/, "");
    var lines = body.split("\n"); var pageH = 800;
    lines.forEach(function(ln){ ln = ln.replace(/[*_#|>\[\]]/g,""); if(y > pageH){ doc.addPage(); y = 60; } if(ln.length){ doc.splitTextToSize(ln, 515).forEach(function(piece){ if(y>pageH){ doc.addPage(); y=60; } doc.text(piece, 40, y); y += 14; }); } else { y += 8; } });
    doc.save(key+"-"+C.slug(M.meta.client)+"-"+C.today()+".pdf");
  }

  C.registerView({ id:"livrables", title:"Livrables", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Ouvre une mission d\'abord.</p></div>'; return; }
    var M = C.M;
    var h = '<div class="card"><h1>Livrables</h1><p class="small muted">Chaque livrable porte le tampon des référentiels appliqués (référentiel, version, date de publication, date de récupération, empreinte). Markdown prêt pour Obsidian (frontmatter YAML), PDF généré sur l\'appareil.</p></div>';
    var keys = ["note-cadrage","soa","analyse-ecart","plan-action","pssi","rapport-audit"];
    keys.forEach(function(k){ h += '<div class="card"><h2>'+GEN[k].titre+'</h2><p><button class="act" data-md="'+k+'">Markdown (.md)</button> <button class="ghost" data-pdf="'+k+'">PDF</button></p><details><summary class="small">Aperçu</summary><pre class="small" style="white-space:pre-wrap">'+C.esc(GEN[k].md(M).slice(0,4000))+"</pre></details></div>"; });
    v.innerHTML = h;
    Array.prototype.forEach.call(v.querySelectorAll("[data-md]"), function(b){ b.addEventListener("click", function(){ var k = b.getAttribute("data-md"); C.download(k+"-"+C.slug(M.meta.client)+"-"+C.today().replace(/-/g,"")+".md", new Blob([GEN[k].md(M)], {type:"text/markdown"})); C.journal("Livrable Markdown généré : "+k,""); }); });
    Array.prototype.forEach.call(v.querySelectorAll("[data-pdf]"), function(b){ b.addEventListener("click", function(){ var k = b.getAttribute("data-pdf"); if(!window.jspdf){ C.toast("jsPDF non chargé (CDN) — réessaie en ligne"); return; } pdfOf(k, M); C.journal("Livrable PDF généré : "+k,""); }); });
  }); }});
})(CONFORMIS);

/* M2 — Référentiels figés. Conversion YAML -> données de mission directement sur l'appareil
   (js-yaml, déterministe, hors LLM), depuis les sources ouvertes CISO Assistant déclarées dans
   referentiels/sources.json (noms de fichiers exacts, rien d'inventé). Version, date de publication,
   date de récupération et sha256 figés dans la mission. Contrôle d'évolution au démarrage. */
"use strict";
(function(C){
  var SRC = null;
  function loadSources(){ if(SRC) return Promise.resolve(SRC); return fetch("referentiels/index.json").then(function(r){ if(r.ok) return r.json(); return fetch("referentiels/sources.json").then(function(r2){ if(!r2.ok) throw new Error("introuvables"); return r2.json(); }); }).catch(function(){ throw new Error("Référentiels introuvables. Vérifiez que le dossier referentiels/ est à côté de index.html."); }).then(function(j){ SRC = j; return j; }); }
  var CONTROL_KEYS = { reference_controls:1, requirements:1 };
  var SECTION_KEYS = { sections:1, "sub-sections":1, requirement_groups:1, objects:1 };
  function chapterOf(rid){ rid = (rid||"").trim(); var parts = rid.split("."); if(parts.length>=3) return parts[0]+"."+parts[1]; if(parts.length===2 && /^\d+$/.test(parts[1].trim())) return parts[0]; return rid; }
  function frOf(node){ var tr = (node && node.translations) || {}; var fr = tr.fr || {}; return { name: fr.name || null, description: fr.description || null }; }
  function collect(node, out, seen){
    if(Array.isArray(node)){ node.forEach(function(x){ collect(x,out,seen); }); return; }
    if(!node || typeof node!=="object") return;
    Object.keys(node).forEach(function(key){
      var val = node[key];
      if(CONTROL_KEYS[key] && Array.isArray(val)){
        val.forEach(function(en){ if(en && typeof en==="object" && en.ref_id && en.name){ if(en.urn){ if(seen[en.urn]) return; seen[en.urn]=1; } out.push({ urn:en.urn||null, ref_id:en.ref_id, name:en.name, description:en.description||null, category:en.category||null, chapter:chapterOf(en.ref_id), fr:frOf(en) }); } else { collect(en,out,seen); } });
      } else if(SECTION_KEYS[key]){ collect(val,out,seen); } else if(val && typeof val==="object"){ collect(val,out,seen); }
    });
  }
  function convert(lib, rid, url){
    var reqs = []; collect(lib, reqs, {});
    return { id:rid, meta:{ ref_id:lib.ref_id, name:lib.name, description:lib.description, copyright:lib.copyright, version:lib.version, publication_date:lib.publication_date, provider:lib.provider }, fr:frOf(lib), source_url:url, retrieved_at:new Date().toISOString().slice(0,10), requirement_count:reqs.length, requirements:reqs };
  }
  function headInfo(url){ return fetch(url, { headers:{ Range:"bytes=0-2047" } }).then(function(r){ return r.text(); }).then(function(t){
    var v = t.match(/^version:\s*(.+)$/m); var d = t.match(/^publication_date:\s*(.+)$/m); var rid = t.match(/^ref_id:\s*(.+)$/m);
    return { version: v?v[1].trim():null, publication_date: d?d[1].trim():null, ref_id: rid?rid[1].trim():null };
  }); }
  function stamp(r){ var s = r.meta.ref_id + " — référentiel v" + r.meta.version + " du " + (r.meta.publication_date||"n.d.") + " — récupéré le " + r.retrieved_at; if(r.sha256) s += " — sha256 " + r.sha256.slice(0,12); return s; }

  C.registerView({ id:"referentiels", title:"Référentiels", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Crée ou ouvre une mission d\'abord (onglet Missions).</p></div>'; return; }
    if(location.protocol === "file:"){ v.innerHTML = '<div class="card"><h1>Référentiels</h1><p class="pill p-absent">Ouverture directe d\'un fichier</p><p>Cet outil doit être ouvert via le lanceur ou un serveur local. Sur iPad, voir <a href="docs/MODE-EMPLOI.md">docs/MODE-EMPLOI.md</a>.</p></div>'; return; }
    var M = C.M;
    return loadSources().then(function(src){
      var h = '<div class="card"><h1>Référentiels de la mission</h1><p class="small muted">Figés dans la mission (version, date, empreinte). Un audit ancien garde toujours les référentiels du jour de l\'audit. Conversion YAML sur l\'appareil, déterministe, hors ligne une fois chargés.</p>';
      var frozen = Object.keys(M.refs);
      if(frozen.length){ h += "<h2>Figés dans cette mission</h2><table><tr><th>Référentiel</th><th>Tampon</th><th>Exigences</th></tr>";
        frozen.forEach(function(id){ var r = M.refs[id]; var src2 = null; src.referentiels.forEach(function(p){ if(p.id===id) src2=p; });
          h += "<tr><td>"+C.esc(r.fr&&r.fr.name||r.meta.name)+"</td><td class=\"small\">"+C.esc(stamp(r))+"</td><td>"+r.requirement_count+"</td></tr>"; }); h += "</table>"; }
      h += "<h2>Disponibles (JSON commités dans le dépôt — aucune connexion nécessaire)</h2><table><tr><th>Référentiel</th><th>Version</th><th>Publié le</th><th>Exigences</th><th></th></tr>";
      src.referentiels.forEach(function(p){ var isIn = !!M.refs[p.id]; h += "<tr><td>"+C.esc(p.name_fr||p.name||p.id)+'<div class="small muted">'+C.esc(p.ref_id||p.id)+"</div></td><td>v"+C.esc(p.version||"?")+"</td><td>"+C.esc(p.publication_date||"n.d.")+"</td><td>"+C.esc(p.requirement_count!=null?p.requirement_count:"?")+'</td><td><button class="'+(isIn?"ghost":"act")+'" data-add="'+p.id+'" '+(isIn?"disabled":"")+">"+(isIn?"Figé":"Embarquer")+'</button> <button class="ghost" data-upd="'+p.id+'">Mettre à jour depuis la source</button></td></tr>'; });
      h += "</table><p class=\"small muted\">Source : "+C.esc(src.base)+" (projet ouvert CISO Assistant).</p></div>";
      h += '<div class="card"><h2>Chercher dans les référentiels figés</h2><label for="refQ">Recherche (identifiant ou intitulé, FR ou EN)</label><input id="refQ" placeholder="ex. A.8.25, chiffrement, sauvegarde"><div id="refRes"></div></div>';
      v.innerHTML = h;
      Array.prototype.forEach.call(v.querySelectorAll("[data-add]"), function(b){ b.addEventListener("click", function(){
        var id = b.getAttribute("data-add"); var p = null; src.referentiels.forEach(function(x){ if(x.id===id) p=x; });
        b.disabled = true; b.textContent = "Chargement…";
        var done = function(data){ return C.sha256Hex(JSON.stringify(data)).then(function(sha){ data.sha256 = sha; M.refs[id] = data; return C.saveCollection("refs"); }).then(function(){ C.journal("Référentiel "+id+" figé","v"+(M.refs[id]&&M.refs[id].meta.version)); C.toast("Référentiel figé"); C.show("referentiels"); }); };
        if(src.base && p.file && String(p.file).indexOf(".json")<0){
          var url = src.base + p.file;
          fetch(url).then(function(r){ if(!r.ok) throw new Error("Téléchargement impossible ("+r.status+")"); return r.text(); }).then(function(txt){ if(typeof jsyaml==="undefined") throw new Error("js-yaml non chargé"); var lib = jsyaml.load(txt); return done(convert(lib, id, url)); }).catch(function(e){ C.toast("Erreur : "+e.message); b.disabled=false; b.textContent="Embarquer"; });
        } else {
          fetch("referentiels/"+(p.file||(p.id+".json"))).then(function(r){ if(!r.ok) throw new Error("Référentiel committé introuvable ("+r.status+")"); return r.json(); }).then(done).catch(function(e){ C.toast("Erreur : "+e.message); b.disabled=false; b.textContent="Embarquer"; });
        }
      });
      });
      Array.prototype.forEach.call(v.querySelectorAll("[data-upd]"), function(ub){ ub.addEventListener("click", function(){ var uid = ub.getAttribute("data-upd"); var pu = null; src.referentiels.forEach(function(x){ if(x.id===uid) pu=x; }); var uurl = src.base + pu.file; ub.disabled = true; C.toast("Mise à jour depuis la source (réseau)…"); fetch(uurl).then(function(r){ if(!r.ok) throw new Error("Téléchargement impossible ("+r.status+")"); return r.text(); }).then(function(txt){ if(typeof jsyaml==="undefined") throw new Error("js-yaml non chargé"); var lib = jsyaml.load(txt); var data = convert(lib, uid, uurl); return C.sha256Hex(JSON.stringify(data)).then(function(sha){ data.sha256 = sha; M.refs[uid] = data; return C.saveCollection("refs"); }); }).then(function(){ C.journal("Référentiel "+uid+" mis à jour depuis la source",""); C.toast("Référentiel mis à jour et figé"); C.show("referentiels"); }).catch(function(e){ C.toast("Erreur : "+e.message); ub.disabled=false; }); }); });
      var q = document.getElementById("refQ"), res = document.getElementById("refRes");
      q.addEventListener("input", function(){ var s = C.slug(q.value); if(!s){ res.innerHTML=""; return; } var rows=""; var n=0;
        Object.keys(M.refs).forEach(function(id){ (M.refs[id].requirements||[]).forEach(function(r2){ var hay = C.slug(r2.ref_id+" "+r2.name+" "+((r2.fr&&r2.fr.name)||"")); if(hay.indexOf(s)>=0){ n++; if(n<=60) rows += "<tr><td>"+C.esc(id)+"</td><td>"+C.esc(r2.ref_id)+"</td><td>"+C.esc((r2.fr&&r2.fr.name)||r2.name)+"</td><td>"+C.esc(r2.chapter||"")+"</td></tr>"; } }); });
        res.innerHTML = n ? "<table><tr><th>Réf.</th><th>Id</th><th>Intitulé</th><th>Chapitre</th></tr>"+rows+"</table><p class=\"small muted\">"+n+" résultat(s)</p>" : "<p class=\"small muted\">Aucun résultat.</p>"; });
      /* Contrôle d'évolution : version publiée vs version figée.
         Jamais en mode avion (P11) : hors ligne, on ne touche pas le réseau. */
      if (typeof navigator !== "undefined" && navigator.onLine === false) { return Promise.resolve([]); }
      if (!src.base) { return Promise.resolve([]); }
      return Promise.all(frozen.map(function(id){ var p=null; src.referentiels.forEach(function(x){ if(x.id===id) p=x; }); if(!p) return null;
        return headInfo(src.base+p.file).then(function(hd){ if(hd.version && M.refs[id] && String(hd.version)!==String(M.refs[id].meta.version)){ return {id:id, v:hd.version}; } return null; }).catch(function(){ return null; });
      })).then(function(diffs){ var up = diffs.filter(Boolean); if(up.length){ var banner = '<div class="card"><span class="pill p-examen">Évolution des normes</span> '; up.forEach(function(d){ banner += "Le référentiel "+C.esc(d.id)+" est passé en v"+C.esc(d.v)+" depuis cette mission (figé : v"+C.esc(M.refs[d.id].meta.version)+"). "; }); var b2 = document.createElement("div"); b2.className="card"; b2.innerHTML = banner; v.insertBefore(b2, v.firstChild); } });
    }).catch(function(e){ v.innerHTML = '<div class="card"><h1>Référentiels</h1><p class="pill p-absent">Chargement impossible</p><p>' + C.esc(e.message) + '</p><p class="small muted">Le dossier <code>referentiels/</code> doit être à côté de <code>index.html</code>, servi par le lanceur local. Voir <a href="docs/MODE-EMPLOI.md">docs/MODE-EMPLOI.md</a>.</p></div>'; });
  }); }});
})(CONFORMIS);

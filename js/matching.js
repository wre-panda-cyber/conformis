/* M4 — Correspondance déterministe, hors ligne, explicable.
   Pour chaque exigence figée : mots-clés (+ synonymes) confrontés aux sections ingérées,
   score explicable, citation exacte (fichier, page/section, extrait). Rien n\'est auto-validé.
   Le mode LLM est OPTIONNEL et DÉSACTIVÉ par défaut ; activé, il affiche un avertissement
   explicite : le document quitte l'appareil. */
"use strict";
(function(C){
  var STOP = "le la les de des du d a au aux et ou en sur pour par avec sans dans est sont être ce cet cette que qui quoi dont il elle nous vous ils elles on ne pas plus moins tout tous toute toutes other the of and or to in for with without is are be this that these those shall should must may can".split(" ");
  var SYNONYMES = [
    ["chiffrement","cryptage","chiffrer","crypter","encrypt"],
    ["sauvegarde","backup","copie de securite","restauration","restore"],
    ["motdepasse","password","mdp","authentification","authentifier","mfa","2fa"],
    ["parefeu","firewall","fw","ids","ips","filtrage","proxy"],
    ["journal","journaux","journalisation","log","logs","trace","audit trail"],
    ["sensibilisation","formation","entrainement","awareness","training"],
    ["incident","incidents","incident de securite","violation","breach"],
    ["miseajour","mises a jour","correctif","correctifs","patch","patching","update"],
    ["antivirus","antimalware","edr","malware","rancongiciel","ransomware","virus"],
    ["acces","habilitation","habilitations","droits","autorisation","permission","droit d acces"],
    ["continuite","pca","pra","plan de continuite","resilience","reprise","recovery"],
    ["preuve","preuves","evidence","demonstration","attestation"],
    ["fournisseur","fournisseurs","prestataire","sous traitant","vendor","supplier","supply chain"],
    ["personnel","employe","employes","salarie","salaries","collaborateur","rh"],
    ["poste","postes","ordinateur","pc","laptop","workstation"],
    ["serveur","serveurs","server","infrastructure","systeme","si"],
    ["cloud","nuage","saas","hebergement","iaas","paas"],
    ["reseau","reseaux","network","lan","wan","wifi"],
    ["politique","politiques","regle","regles","procedure","procedures","charte"],
    ["risque","risques","cartographie","analyse de risque","risk"],
    ["clause","article","exigence","mesure","control"],
    ["actif","actifs","bien","biens","asset","support"],
    ["chiffré","cle","cles","key","keys","secret"],
    ["effacement","suppression","destruction","effacer","detruire","deleting"],
    ["notification","notifier","declarer","declaration","alerte","signalement"],
    ["vulnerabilite","vulnerabilites","faille","failles","vulnerability","cve"],
    ["test","tests","penetration","intrusion","pentest","audit technique"],
    ["acces a distance","teletravail","vpn","remote","distant"],
    ["physique","local","locaux","site","batiment","badge","acces carte"],
    ["confidentialite","integrite","disponibilite","dia","cia"]
  ];
  var SYNMAP = {};
  SYNONYMES.forEach(function(g){ g.forEach(function(w){ SYNMAP[w] = g; }); });

  function norm(w){ return w.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); }
  function toks(s){ return String(s||"").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").split(" ").filter(function(w){ return w.length>2 && STOP.indexOf(w)<0; }); }
  function groupsOf(tokens){ var gs = {}; tokens.forEach(function(t){ var g = SYNMAP[t]; (g||[t]).forEach(function(x){ gs[x]=1; }); }); return Object.keys(gs); }
  function keyOf(w){ var g = SYNMAP[w]; return g ? g[0] : w; }

  function corpus(){ var secs = []; if(!C.M) return secs; C.M.docs.forEach(function(d){ d.sections.forEach(function(s,i){ var tk = {}; toks(s.text).forEach(function(w){ tk[keyOf(w)]=1; }); secs.push({docId:d.id, docName:d.name, idx:i, label:s.type+" — "+s.label, text:s.text, keys:Object.keys(tk), reftokens:(s.text.match(/\bA\.\d+\.\d+\b/g)||[]).map(function(x){return x.toLowerCase();})}); }); }); return secs; }

  function matchRequirement(req, secs){
    var qTokens = toks(((req.fr&&req.fr.name)||"")+" "+((req.fr&&req.fr.description)||"")+" "+req.name+" "+(req.description||"")).slice(0,120);
    var qKeys = {}; qTokens.forEach(function(w){ qKeys[keyOf(w)] = 1; }); qKeys = Object.keys(qKeys);
    var refid = (req.ref_id||"").toLowerCase();
    var results = [];
    secs.forEach(function(s){
      var found = []; var misses = 0;
      qKeys.forEach(function(k){
        if(s.keys.indexOf(k)>=0){ if(found.length<8) found.push(k); } else misses++;
      });
      var cover = qKeys.length ? found.length / qKeys.length : 0;
      var refBonus = (refid && s.reftokens.indexOf(refid)>=0) ? 0.35 : 0;
      var lenBonus = Math.min(0.1, s.text.length/20000);
      var score = Math.min(1, 0.75*cover + refBonus + lenBonus);
      if(found.length>0 || refBonus) results.push({ score: score, sec: s, found: found, cover: cover, refBonus: refBonus>0 });
    });
    results.sort(function(a,b){ return b.score-a.score; });
    return results.slice(0,5).map(function(r){
      var kws = r.found.slice(0,4); var pos = -1; var snippet = r.sec.text.slice(0,240);
      if(kws.length){ var pat = new RegExp(kws.map(function(k){ return k.replace(/[^a-z0-9]/g,".?"); }).join("|")); var m = r.sec.text.match(pat); if(m){ pos = r.sec.text.indexOf(m[0]); snippet = r.sec.text.slice(Math.max(0,pos-100), pos+160); } }
      return { docId:r.sec.docId, docName:r.sec.docName, section:r.sec.label, snippet:snippet.trim(), score:Math.round(r.score*100)/100, explique:"mots-clés trouvés ("+r.found.length+(r.cover?"/"+Math.round(r.cover*100)+"% couverts":"")+") : "+r.found.slice(0,6).join(", ")+(r.refBonus?"; identifiant "+refid+" cité dans le document":"") };
    });
  }

  C.matchAll = function(onProg){
    var M = C.M; var secs = corpus(); var out = {}; var total = 0; var done = 0;
    Object.keys(M.refs).forEach(function(id){ total += (M.refs[id].requirements||[]).length; });
    Object.keys(M.refs).forEach(function(id){
      (M.refs[id].requirements||[]).forEach(function(req){
        done++; if(done%25===0) onProg(done+"/"+total);
        var key = id+"::"+req.ref_id;
        var matches = matchRequirement(req, secs);
        var g = M.grille[key] || { status:"a-examiner", justification:"", preuves:[], propose:true };
        if(matches.length && matches[0].score>=0.28){ g.proposition = matches; if(!g.preuves.length){ g.preuves = matches.slice(0,2).map(function(m){ return {docName:m.docName, section:m.section, snippet:m.snippet, score:m.score}; }); } }
        else { g.proposition = []; }
        g.req = { refId:req.ref_id, name:(req.fr&&req.fr.name)||req.name, chapter:req.chapter||"", referentiel:id };
        out[key] = g; M.grille[key] = g;
      });
    });
    return C.saveCollection("grille").then(function(){ return out; });
  };

  C.registerView({ id:"correspondance", title:"Correspondance", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Ouvre une mission d\'abord.</p></div>'; return; }
    var M = C.M;
    var nReq = 0; Object.keys(M.refs).forEach(function(id){ nReq += (M.refs[id].requirements||[]).length; });
    var h = '<div class="card"><h1>Correspondance exigences <-> documents</h1>';
    h += '<p class="small muted">Moteur déterministe et hors ligne : mots-clés et synonymes extraits de chaque exigence figée, confrontés aux sections ingérées ('+M.docs.length+' document(s)). Score explicable, citation exacte. Rien n\'est validé automatiquement : les propositions arrivent au statut « à examiner » dans la grille.</p>';
    h += '<p><button class="act" id="mRun">Lancer la correspondance ('+nReq+' exigences)</button> <span id="mProg" class="small muted"></span></p>';
    h += '<h2>Mode LLM (optionnel, d\'sactivé par d\'faut)</h2><label class="small"><input type="checkbox" id="llmOn" style="width:auto;min-height:0"> Activer le mode LLM</label><div id="llmWarn" class="hidden"><p class="pill p-absent">Avertissement</p> <p class="small">Point d\'accès par d\'faut : Ollama EN LOCAL (http://127.0.0.1:11434/api/chat) — le document reste alors sur la machine. Tout autre point d\'accès (API distante) fait sortir le document de l\'appareil. Aucun appel n\'est fait sans action explicite de ta part.</p><label for="llmUrl">Point d\'accès API</label><input id="llmUrl" placeholder="http://127.0.0.1:11434/api/chat"><label for="llmKey">Clé API (stockée uniquement sur cet appareil)</label><input id="llmKey" type="password"></div></div>';
    v.innerHTML = h;
    var llmOn = document.getElementById("llmOn"), llmWarn = document.getElementById("llmWarn");
    var saved = C.lsGet("conformis.llm", {on:false, url:"", key:""});
    llmOn.checked = saved.on; if(saved.on) llmWarn.classList.remove("hidden");
    document.getElementById("llmUrl").value = saved.url; document.getElementById("llmKey").value = saved.key;
    llmOn.addEventListener("change", function(){ saved.on = llmOn.checked; C.lsSet("conformis.llm", saved); if(llmOn.checked) llmWarn.classList.remove("hidden"); else llmWarn.classList.add("hidden"); });
    ["llmUrl","llmKey"].forEach(function(id){ document.getElementById(id).addEventListener("input", function(e){ saved[id==="llmUrl"?"url":"key"] = e.target.value; C.lsSet("conformis.llm", saved); }); });
    document.getElementById("mRun").addEventListener("click", function(){
      var btn = document.getElementById("mRun"); btn.disabled = true;
      C.matchAll(function(msg){ document.getElementById("mProg").textContent = msg; }).then(function(){ C.journal("Correspondance déterministe exécutée","sur "+nReq+" exigences"); C.toast("Correspondance terminée — grille pré-remplie au statut « à examiner »"); C.show("correspondance"); }).catch(function(e){ C.toast("Erreur : "+e.message); btn.disabled=false; });
    });
  }); }});
})(CONFORMIS);

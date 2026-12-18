/* Conformis — core : état, IndexedDB, utilitaires, journal. Aucun LLM. */
"use strict";
var CONFORMIS = {};
(function(C){
  C.version = "0.1.0";
  C.STATUTS = ["couvert","partiel","absent","non-applicable","a-examiner"];
  C.LS_INDEX = "conformis.index";
  C.LS_CUR = "conformis.current";

  /* ---- IndexedDB : les données lourdes vivent ici (localStorage ~5 Mo). ---- */
  var dbp = null;
  function db(){ if(!dbp){ dbp = new Promise(function(res,rej){ var q = indexedDB.open("conformis",1); q.onupgradeneeded = function(e){ e.target.result.createObjectStore("data",{keyPath:"key"}); }; q.onsuccess = function(e){ res(e.target.result); }; q.onerror = function(){ rej(q.error); }; }); } return dbp; }
  function idb(mode, fn){ return db().then(function(d){ return new Promise(function(res,rej){ var tx = d.transaction("data",mode); var st = tx.objectStore("data"); var out = fn(st); tx.oncomplete = function(){ res(out && out.__val !== undefined ? out.__val : out); }; tx.onerror = function(){ rej(tx.error); }; }); }); }
  function idbGet(key){ return idb("readonly", function(st){ var r = st.get(key); var box = {__val:null}; r.onsuccess = function(){ box.__val = r.result ? r.result.val : null; }; return box; }); }
  function idbSet(key,val){ return idb("readwrite", function(st){ st.put({key:key,val:val}); return null; }); }
  function idbDel(prefix){ return idb("readwrite", function(st){ var r = st.getAllKeys(); var box = {__val:0}; r.onsuccess = function(){ r.result.forEach(function(k){ if(k.indexOf(prefix)===0){ st.delete(k); box.__val++; } }); }; return box; }); }
  function idbKeys(prefix){ return idb("readonly", function(st){ var r = st.getAllKeys(); var box = {__val:[]}; r.onsuccess = function(){ box.__val = r.result.filter(function(k){ return k.indexOf(prefix)===0; }); }; return box; }); }
  C.idbGet = idbGet; C.idbSet = idbSet; C.idbDel = idbDel; C.idbKeys = idbKeys;

  /* ---- localStorage : index des missions (léger). ---- */
  function lsGet(k,d){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } }
  function lsSet(k,v){ localStorage.setItem(k, JSON.stringify(v)); }
  C.lsGet = lsGet; C.lsSet = lsSet;

  /* ---- Utilitaires ---- */
  C.uid = function(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,8); };
  C.esc = function(s){ return String(s==null?"":s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };
  C.today = function(){ return new Date().toISOString().slice(0,10); };
  C.fmtDate = function(iso){ if(!iso) return ""; var d = new Date(iso); return d.toLocaleDateString("fr-FR"); };
  C.slug = function(s){ return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,""); };
  var toastT = null;
  C.toast = function(msg){ var t = document.getElementById("toast"); t.textContent = msg; t.classList.remove("hidden"); if(toastT) clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.add("hidden"); }, 3200); };
  C.download = function(name, blob){ var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 4000); };
  C.sha256Hex = function(str){ return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function(b){ return [...new Uint8Array(b)].map(function(x){ return x.toString(16).padStart(2,"0"); }).join(""); }); };

  /* ---- Vues ---- */
  C.views = []; C.currentView = "missions";
  C.registerView = function(v){ C.views.push(v); renderTabs(); };
  function renderTabs(){ var nav = document.getElementById("tabs"); var btns = ""; C.views.forEach(function(v){ btns += '<button role="tab" data-v="'+v.id+'" class="'+(C.currentView===v.id?"on":"")+'">'+v.title+"</button>"; }); nav.innerHTML = btns; Array.prototype.forEach.call(nav.querySelectorAll("button"), function(b){ b.addEventListener("click", function(){ C.show(b.getAttribute("data-v")); }); }); }
  C.show = function(id){ var v = null; C.views.forEach(function(x){ if(x.id===id) v = x; }); if(!v) return Promise.resolve(); C.currentView = id; renderTabs(); document.getElementById("view").innerHTML = ""; return v.render(document.getElementById("view")).then(function(){ renderTabs(); }).catch(function(e){ document.getElementById("view").innerHTML = '<div class="card">Erreur : '+C.esc(e.message)+"</div>"; }); };

  /* ---- Mission courante (en mémoire, collections persistées dans IDB) ---- */
  C.COLLECTIONS = ["refs","docs","grille","ebios","livrables"];
  C.M = null;
  C.missionIndex = function(){ return lsGet(C.LS_INDEX, []); };
  C.saveIndex = function(ix){ lsSet(C.LS_INDEX, ix); };
  C.createMission = function(meta){ meta.id = C.uid(); meta.createdAt = new Date().toISOString(); meta.archived = false; var ix = C.missionIndex(); ix.unshift(meta); C.saveIndex(ix); return meta; };
  C.loadMission = function(id){ var meta = null; C.missionIndex().forEach(function(m){ if(m.id===id) meta = m; }); if(!meta) return Promise.reject(new Error("Mission introuvable")); var M = { meta:meta, refs:{}, docs:[], grille:{}, ebios:{}, livrables:{}, journal:[] }; var keys = ["refs","docs","grille","ebios","livrables","journal"]; return Promise.all(keys.map(function(k){ return idbGet("m:"+id+":"+k).then(function(v){ M[k] = v || (k==="journal"||k==="docs" ? [] : {}); }); })).then(function(){ C.M = M; lsSet(C.LS_CUR, id); C.refreshBadge(); return M; }); };
  C.saveCollection = function(k){ if(!C.M) return Promise.resolve(); C.M.meta.updatedAt = new Date().toISOString(); C.saveIndex(C.missionIndex().map(function(m){ return m.id===C.M.meta.id ? C.M.meta : m; })); return idbSet("m:"+C.M.meta.id+":"+k, C.M[k]); };
  C.saveMeta = function(){ if(!C.M) return; C.saveIndex(C.missionIndex().map(function(m){ return m.id===C.M.meta.id ? C.M.meta : m; })); C.refreshBadge(); };
  C.journal = function(quoi, pourquoi){ if(!C.M) return; C.M.journal.push({ ts:new Date().toISOString(), quoi:quoi, pourquoi:pourquoi||"" }); return C.saveCollection("journal"); };
  C.refreshBadge = function(){ var b = document.getElementById("missionBadge"); if(!C.M){ b.classList.add("hidden"); return; } b.textContent = C.M.meta.client || C.M.meta.name; b.classList.remove("hidden"); };
  C.closeMission = function(){ C.M = null; lsSet(C.LS_CUR, null); C.refreshBadge(); };
})(CONFORMIS);
window.CONFORMIS = CONFORMIS;

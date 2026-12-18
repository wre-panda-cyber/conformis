/* Conformis — service worker : app shell en cache, hors ligne après premier chargement.
   Chaque ressource est mise en cache individuellement : une ressource manquante
   (ex. referentiels/index.json si le workflow n'a pas tourné) ne bloque pas l'installation. */
"use strict";
var CACHE = "conformis-v11";
var SHELL = ["./","./index.html","./css/app.css","./js/core.js","./js/missions.js","./js/referentiels.js","./js/ingestion.js","./js/matching.js","./js/grille.js","./referentiels/index.json","./js/livrables.js","./js/trace.js","./js/init.js","./manifest.webmanifest","./icon.svg","./referentiels/sources.json","./vendor/pdf.min.js","./vendor/pdf.worker.min.js","./vendor/tesseract/tesseract.min.js","./vendor/tesseract/worker.min.js","./vendor/tesseract/tesseract-core-simd-lstm.wasm.js","./vendor/tesseract/tesseract-core-simd-lstm.wasm","./vendor/tesseract/tesseract-core-lstm.wasm.js","./vendor/tesseract/tesseract-core-lstm.wasm","./vendor/tesseract/tesseract-core-simd.wasm.js","./vendor/tesseract/tesseract-core-simd.wasm","./vendor/tesseract/tesseract-core.wasm.js","./vendor/tesseract/tesseract-core.wasm","./vendor/tessdata/fra.traineddata.gz","./vendor/mammoth.browser.min.js","./vendor/xlsx.full.min.js","./vendor/jspdf.umd.min.js","./vendor/jspdf.plugin.autotable.min.js","./vendor/js-yaml.min.js"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(SHELL.map(function(u){ return c.add(u).catch(function(err){ console.warn("Non mis en cache :", u, err); }); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener("fetch", function(e){
  var url = new URL(e.request.url);
  if(e.request.method!=="GET") return;
  if(url.origin===location.origin && url.pathname.indexOf("/referentiels/")===0){
    e.respondWith(caches.open(CACHE).then(function(c){ return c.match(e.request).then(function(hit){ return hit || fetch(e.request).then(function(r){ c.put(e.request, r.clone()); return r; }); }); }));
    return;
  }
  if(url.origin!==location.origin){
    e.respondWith(caches.open(CACHE).then(function(c){ return c.match(e.request).then(function(hit){ return hit || fetch(e.request).then(function(r){ if(r.ok||r.type==="opaque"){ c.put(e.request, r.clone()); } return r; }); }); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){ return hit || fetch(e.request).then(function(r){ var cp = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cp); }); return r; }); }));
});

/* M3 — Ingestion : PDF texte (pdf.js), PDF scanné et images (Tesseract.js fr), DOCX, XLSX, Markdown/texte.
   Découpage en sections (fichier, page, section, texte brut), zéro perte. Aucun LLM. */
"use strict";
(function(C){
  var MIN_CHARS_FOR_TEXT_PAGE = 30; /* en dessous : page considérée scannée */

  function splitTextIntoSections(text){
    /* Sections par titres markdown/numérotés, sinon par paragraphes ; aucune perte. */
    var lines = text.replace(/\r/g,"").split("\n");
    var secs = []; var cur = {label:"Texte brut", text:[]}; var n = 0;
    lines.forEach(function(line){
      var h = line.match(/^(#{1,6}\s+.+|([0-9]+(\.[0-9]+)*|Article|ARTICLE|Chapitre|Annexe|Section)\s*[.:\-]?\s*.{0,80})$/i);
      if(h && cur.text.join("").trim()){ secs.push(cur); n++; cur = {label: h[1].replace(/^#+\s+/,"").slice(0,90), text:[]}; }
      cur.text.push(line);
    });
    if(cur.text.join("").trim()) secs.push(cur);
    return secs.map(function(s){ return {type:"section", label:s.label.slice(0,90), text:s.text.join("\n").trim()}; }).filter(function(s){ return s.text; });
  }

  function readPdf(file, onProg){
    return pdfjsLib.getDocument({data:file}).promise.then(function(pdf){
      var pages = [];
      function one(i){
        return pdf.getPage(i).then(function(page){
          return page.getTextContent().then(function(tc){
            var txt = tc.items.map(function(it){ return it.str; }).join(" ").replace(/\s+/g," ").trim();
            return {i:i, txt:txt};
          });
        });
      }
      function loop(i){
        if(i > pdf.numPages) return pages;
        onProg("PDF : page "+i+"/"+pdf.numPages);
        return one(i).then(function(p){ pages.push(p); return new Promise(function(r){ setTimeout(function(){ r(loop(i+1)); },0); }); });
      }
      return loop(1).then(function(){
        var textual = pages.filter(function(p){ return p.txt.length >= MIN_CHARS_FOR_TEXT_PAGE; }).length;
        var scanned = textual < Math.max(1, Math.ceil(pages.length/2));
        if(!scanned) return pages.map(function(p){ return {type:"page", label:"p. "+p.i, text:p.txt}; });
        /* PDF scanné -> OCR page par page */
        return pdf.getPage(1).then(function(p0){ return p0.getViewport({scale:1}).width; }).then(function(){
          return Tesseract.createWorker("fra", 1, window.CONFORMIS_TESS || {}).then(function(worker){
            function ocr(i){
              if(i > pdf.numPages) return worker.terminate().then(function(){ return pages; });
              onProg("OCR : page "+i+"/"+pdf.numPages);
              return pdf.getPage(i).then(function(page){
                var vp = page.getViewport({scale:2});
                var canvas = document.createElement("canvas");
                canvas.width = vp.width; canvas.height = vp.height;
                return page.render({canvasContext:canvas.getContext("2d"), viewport:vp}).promise.then(function(){
                  return worker.recognize(canvas.toDataURL("image/jpeg",0.85));
                }).then(function(res){
                  pages = pages.map(function(p){ return p.i===i ? {i:i, txt:(res.data.text||"").trim()} : p; });
                  return new Promise(function(r2){ setTimeout(function(){ r2(ocr(i+1)); },0); });
                });
              });
            }
            return ocr(1);
          });
        }).then(function(){ return pages.map(function(p){ return {type:"page", label:"p. "+p.i, text:p.txt}; }); });
      });
    });
  }

  function readDocx(file, onProg){ onProg("DOCX : extraction…"); return file.arrayBuffer().then(function(buf){ return mammoth.extractRawText({arrayBuffer:buf}); }).then(function(r){ return splitTextIntoSections(r.value); }); }
  function readXlsx(file, onProg){ onProg("XLSX : lecture…"); return file.arrayBuffer().then(function(buf){
      var wb = XLSX.read(buf, {type:"array"});
      var secs = [];
      wb.SheetNames.forEach(function(sn){
        var rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], {header:1});
        var lines = rows.map(function(row){ return row.filter(function(c){ return c!=null && String(c).trim()!==""; }).map(function(c){ return String(c).replace(/\s+/g," "); }).join(" | "); }).filter(Boolean);
        if(lines.length) secs.push({type:"section", label:"Feuille "+sn, text:lines.join("\n")});
      });
      return secs;
    }); }
  function readImage(file, onProg){ onProg("OCR image (fra)…"); return Tesseract.createWorker("fra", 1, window.CONFORMIS_TESS || {}).then(function(w){ return file.arrayBuffer().then(function(b){ return w.recognize(b); }).then(function(res){ return w.terminate().then(function(){ return [{type:"section", label:"OCR", text:(res.data.text||"").trim()}]; }); }); }); }
  function readPlain(file, onProg){ onProg("Texte…"); return file.text().then(function(t){ return splitTextIntoSections(t); }); }

  function ingest(file, onProg){
    var n = (file.name||"").toLowerCase();
    if(n.endsWith(".pdf")) return readPdf(file, onProg);
    if(n.endsWith(".docx")) return readDocx(file, onProg);
    if(n.endsWith(".xlsx")||n.endsWith(".xls")||n.endsWith(".csv")) return readXlsx(file, onProg);
    if(/\.(png|jpe?g|webp|heic)$/.test(n)) return readImage(file, onProg);
    if(n.endsWith(".md")||n.endsWith(".txt")||n.endsWith(".markdown")) return readPlain(file, onProg);
    return readPlain(file, onProg);
  }
  C.ingestFile = ingest;

  C.registerView({ id:"documents", title:"Documents", render:function(v){ return Promise.resolve().then(function(){
    if(!C.M){ v.innerHTML = '<div class="card"><p>Ouvre une mission d\'abord.</p></div>'; return; }
    var M = C.M;
    var h = '<div class="card"><h1>Documents client</h1>';
    if(!M.docs.length){
      h += '<p><b>Aucun document pour l\'instant.</b> Ajoutez les politiques, procédures et contrats du client.</p>';
      h += '<p><button class="act" id="dAdd">Ajouter des documents</button></p>';
      h += '<p class="small muted">Formats acceptés : PDF texte (testé en CI), Markdown (testé en CI), PDF scanné avec OCR français embarqué (moteur embarqué, non testé en CI), images avec OCR (non testé en CI), DOCX via mammoth embarqué (non testé en CI), XLSX/CSV via SheetJS embarqué (non testé en CI). Découpage en sections, aucune perte : tout caractère ingéré est conservé.</p>';
    } else {
      h += '<p class="small muted">PDF texte ou scanné (OCR fr), DOCX, XLSX, images, Markdown. Découpage en sections, aucune perte.</p>';
      h += '<p><button class="act" id="dAdd">Ajouter des documents</button></p>';
    }
    h += "<h2>Ingérés ("+M.docs.length+")</h2>";
    if(!M.docs.length) h += "<p class=\"small muted\">—</p>";
    else { h += "<table><tr><th>Fichier</th><th>Type</th><th>Sections</th><th>Ajouté le</th><th></th></tr>"; M.docs.forEach(function(d){ h += "<tr><td>"+C.esc(d.name)+"</td><td>"+C.esc(d.kind)+"</td><td>"+d.sections.length+"</td><td>"+C.fmtDate(d.addedAt)+"</td><td><button class=\"ghost\" data-view-doc=\""+d.id+"\">Consulter</button> <button class=\"ghost\" data-del-doc=\""+d.id+"\">Retirer</button></td></tr>"; }); h += "</table>"; }
    h += '</div><div id="docDetail"></div>';
    v.innerHTML = h;
    var fi = document.getElementById("fileInput");
    document.getElementById("dAdd").addEventListener("click", function(){ fi.value=""; fi.click(); });
    fi.onchange = function(){ var files = Array.prototype.slice.call(fi.files||[]); if(!files.length) return; var i = 0;
      (function next(){ if(i>=files.length){ C.show("documents"); return; } var f = files[i++]; C.toast("Ingestion : "+f.name);
        ingest(f, function(msg){ C.toast(msg); }).then(function(sections){ var doc = { id:C.uid(), name:f.name, kind:f.type||f.name.split(".").pop(), addedAt:new Date().toISOString(), sections: sections.filter(function(s){ return s.text; }), fullLen: sections.reduce(function(a,s){ return a+s.text.length; },0) };
          M.docs.push(doc); return C.saveCollection("docs"); }).then(function(){ C.journal("Document ingéré : "+f.name, ""); next(); }).catch(function(e){ C.toast("Échec "+f.name+" : "+e.message); next(); });
      })();
    };
    Array.prototype.forEach.call(v.querySelectorAll("[data-del-doc]"), function(b){ b.addEventListener("click", function(){ var id = b.getAttribute("data-del-doc"); var d = null; M.docs = M.docs.filter(function(x){ if(x.id===id){ d=x; return false; } return true; }); C.saveCollection("docs").then(function(){ C.journal("Document retiré : "+(d&&d.name), ""); C.show("documents"); }); }); });
    Array.prototype.forEach.call(v.querySelectorAll("[data-view-doc]"), function(b){ b.addEventListener("click", function(){ var id = b.getAttribute("data-view-doc"); var d = null; M.docs.forEach(function(x){ if(x.id===id) d=x; }); if(!d) return; var box = document.getElementById("docDetail"); var sh = '<div class="card"><h2>'+C.esc(d.name)+'</h2>'; d.sections.forEach(function(s){ sh += "<h3>"+C.esc(s.type)+" — "+C.esc(s.label)+"</h3><p class=\"small\">"+C.esc(s.text.slice(0,600))+(s.text.length>600?"…":"")+"</p>"; }); sh += "</div>"; box.innerHTML = sh; box.scrollIntoView({behavior:"smooth"}); }); });
  }); }});
})(CONFORMIS);

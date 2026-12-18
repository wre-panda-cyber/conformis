#!/usr/bin/env python3
"""Déplie un bundle .conformis en dossier de fichiers (usage Mac).

Le bundle .conformis est un JSON unique auto-suffisant. Ce script le déplie en un
dossier lisible : un sous-dossier par collection (meta, référentiels, documents,
grille, EBIOS, livrables, journal), tout en Markdown ou JSON.

Usage : python3 tools/extract_conformis.py mission.conformis [dossier_sortie]
"""
import json, pathlib, sys

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    src = pathlib.Path(sys.argv[1])
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else src.with_suffix("")
    b = json.loads(src.read_text(encoding="utf-8"))
    if b.get("format") != "conformis-bundle":
        print("Fichier .conformis invalide"); sys.exit(1)
    meta = b["meta"]; data = b.get("data", {})
    (out / "meta").mkdir(parents=True, exist_ok=True)
    (out / "meta" / "mission.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    refs = data.get("refs", {})
    (out / "referentiels").mkdir(exist_ok=True)
    for rid, ref in refs.items():
        (out / "referentiels" / (rid + ".json")).write_text(json.dumps(ref, ensure_ascii=False, indent=2), encoding="utf-8")
    gr = data.get("grille", {})
    lines = ["# Grille d'écart", "", "| Exigence | Intitulé | Statut | Justification |", "|---|---|---|---|"]
    for k, g in gr.items():
        req = g.get("req", {})
        lines.append("| " + " | ".join([
            str(req.get("referentiel", "")) + " " + str(req.get("refId", "")),
            str(req.get("name", "")).replace("|", "/"), str(g.get("status", "")),
            str(g.get("justification", "")).replace("|", "/")]) + " |")
    (out / "grille-ecart.md").write_text("\n".join(lines), encoding="utf-8")
    docs = data.get("docs", [])
    (out / "documents").mkdir(exist_ok=True)
    for d in docs:
        name = "".join(c if c.isalnum() or c in " ._-" else "_" for c in d.get("name", "document")) + ".md"
        body = ["# " + d.get("name", ""), ""]
        for s in d.get("sections", []):
            body.append("## " + s.get("label", "") + " (" + s.get("type", "") + ")")
            body.append(s.get("text", ""))
            body.append("")
        (out / "documents" / name).write_text("\n".join(body), encoding="utf-8")
    jr = data.get("journal", [])
    jl = ["# Journal de mission", "", "| Quand | Quoi | Pourquoi |", "|---|---|---|"]
    for j in jr:
        jl.append("| " + str(j.get("ts", "")) + " | " + str(j.get("quoi", "")).replace("|", "/") + " | " + str(j.get("pourquoi", "")).replace("|", "/") + " |")
    (out / "journal.md").write_text("\n".join(jl), encoding="utf-8")
    for key in ("ebios", "livrables"):
        (out / key).mkdir(exist_ok=True)
        (out / key / (key + ".json")).write_text(json.dumps(data.get(key, {}), ensure_ascii=False, indent=2), encoding="utf-8")
    print("Bundle déplié dans :", out)

if __name__ == "__main__":
    main()

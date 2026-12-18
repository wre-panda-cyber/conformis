#!/usr/bin/env python3
"""Reconstruction inverse : dossier de mission -> bundle .conformis.

Compagnon de tools/extract_conformis.py : reconstitue un bundle .conformis
valide (importable dans l'app) à partir du dossier déplié, en fusionnant les
fichiers meta/referentiels, la grille Markdown, les documents et le journal.

Usage : python3 tools/build_conformis.py <dossier_deplie> <nom_client> [fichier_sortie.conformis]
"""
import json, pathlib, re, sys


def md_grille_to_data(path):
    rows = {"grille": {}}
    text = path.read_text(encoding="utf-8")
    for line in text.splitlines():
        m = re.match(r"^\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*(couvert|partiel|absent|non-applicable|a-examiner)\s*\|\s*(.*?)\s*\|\s*$", line)
        if not m:
            continue
        ref, name, status, just = m.group(1).strip(), m.group(2).strip(), m.group(3), m.group(4).strip()
        rid, refid = ref.split(" ", 1) if " " in ref else (ref, "")
        rows["grille"][ref] = {"status": status, "justification": just, "preuves": [], "req": {"referentiel": rid, "refId": refid, "name": name}}
    return rows["grille"]


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    root = pathlib.Path(sys.argv[1])
    client = sys.argv[2]
    dest = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else root.parent / (client + ".conformis")
    data = {"refs": {}, "docs": [], "grille": {}, "ebios": {}, "livrables": {}, "journal": []}
    meta_p = root / "meta" / "mission.json"
    meta = json.loads(meta_p.read_text(encoding="utf-8")) if meta_p.exists() else {"name": root.name, "client": client, "date": root.name[:8]}
    meta["client"] = client
    for ref_json in sorted((root / "referentiels").glob("*.json")):
        rid = ref_json.stem
        data["refs"][rid] = json.loads(ref_json.read_text(encoding="utf-8"))
    grille_p = root / "grille-ecart.md"
    if grille_p.exists():
        data["grille"] = md_grille_to_data(grille_p)
    for doc in sorted((root / "documents").glob("*.md")):
        text = doc.read_text(encoding="utf-8")
        sections = []
        for part in text.split("\n## "):
            if not part.strip():
                continue
            first, _, rest = part.partition("\n")
            sections.append({"type": "section", "label": first.lstrip("# ").strip()[:90], "text": rest.strip()})
        data["docs"].append({"id": doc.stem, "name": doc.name, "kind": "md", "addedAt": meta.get("createdAt", ""), "sections": sections, "fullLen": sum(len(s["text"]) for s in sections)})
    journal_p = root / "journal.md"
    if journal_p.exists():
        for line in journal_p.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^\|\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|\s*$", line)
            if m and m.group(1).strip() not in ("Quand", "---"):
                data["journal"].append({"ts": m.group(1).strip(), "quoi": m.group(2).strip(), "pourquoi": m.group(3).strip()})
    for key in ("ebios", "livrables"):
        p = root / key / (key + ".json")
        if p.exists():
            data[key] = json.loads(p.read_text(encoding="utf-8"))
    bundle = {"format": "conformis-bundle", "version": 1, "exportedAt": __import__("datetime").datetime.now(__import__("datetime").datetime.timezone.utc).isoformat(), "meta": meta, "data": data}
    dest.write_text(json.dumps(bundle, ensure_ascii=False), encoding="utf-8")
    print("Bundle écrit :", dest)

if __name__ == "__main__":
    main()

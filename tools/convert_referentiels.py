#!/usr/bin/env python3
"""Convertit les bibliothèques YAML de CISO Assistant en JSON pour Conformis.

Télécharge les YAML sources (le PLAN des normes : intitulés, structure, traductions),
extrait chaque exigence avec son identifiant, son intitulé, sa description, son chapitre
et la traduction française, puis écrit un JSON par référentiel plus un manifeste index.json.
Aucun texte n'est inventé : ce qui n'est pas dans le YAML n'est pas dans le JSON.

Usage : python tools/convert_referentiels.py [--out referentiels]
"""
import argparse, datetime, hashlib, json, pathlib, sys, urllib.request

BASE = "https://raw.githubusercontent.com/intuitem/ciso-assistant-community/main/backend/library/libraries/"
SOURCES = [
    ("iso27001-2022.yaml", "iso27001-2022"),
    ("annex-nis2-regulation--2024-2690-with-technical-implementation-guidance-by-enisa.yaml", "nis2-annexe"),
    ("gdpr.yaml", "rgpd"),
    ("label-ebios-risk-manager.yaml", "ebios-rm"),
    ("anssi-guide-hygiene.yaml", "anssi-guide-hygiene"),
    ("anssi-mon-aide-cyber.yaml", "anssi-mon-aide-cyber"),
]
CONTROL_KEYS = {"reference_controls", "requirements"}
SECTION_KEYS = {"sections", "sub-sections", "requirement_groups", "objects"}

def chapter_of(ref_id: str) -> str:
    """Groupe d'affichage dérivé de l'identifiant (A.5.1 -> A.5 ; 5.1 -> 5 ; Article 32 -> Article 32)."""
    rid = (ref_id or "").strip()
    parts = [p for p in rid.split(".")]
    if len(parts) >= 3:
        return parts[0] + "." + parts[1]
    if len(parts) == 2 and parts[1].strip().isdigit():
        return parts[0]
    return rid

def fr_of(node):
    tr = node.get("translations") or {}
    fr = tr.get("fr") or {}
    return {"name": fr.get("name"), "description": fr.get("description")}

def collect(node, out, seen):
    if isinstance(node, dict):
        for key, val in node.items():
            if key in CONTROL_KEYS and isinstance(val, list):
                for entry in val:
                    if isinstance(entry, dict) and entry.get("ref_id") and entry.get("name"):
                        urn = entry.get("urn")
                        if urn and urn in seen:
                            continue
                        if urn:
                            seen.add(urn)
                        out.append({
                            "urn": urn,
                            "ref_id": entry.get("ref_id"),
                            "name": entry.get("name"),
                            "description": entry.get("description"),
                            "category": entry.get("category"),
                            "chapter": chapter_of(entry.get("ref_id")),
                            "fr": fr_of(entry),
                        })
                    else:
                        collect(entry, out, seen)
            elif key in SECTION_KEYS:
                collect(val, out, seen)
            elif isinstance(val, (dict, list)):
                collect(val, out, seen)
    elif isinstance(node, list):
        for entry in node:
            collect(entry, out, seen)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="referentiels")
    args = ap.parse_args()
    outdir = pathlib.Path(args.out)
    outdir.mkdir(parents=True, exist_ok=True)
    import yaml  # fourni par le workflow
    index = {"generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), "referentiels": []}
    for fname, rid in SOURCES:
        url = BASE + fname
        print("Récupération :", url, file=sys.stderr)
        with urllib.request.urlopen(url) as resp:
            raw = resp.read()
        lib = yaml.safe_load(raw.decode("utf-8"))
        meta = {
            "ref_id": lib.get("ref_id"),
            "name": lib.get("name"),
            "description": lib.get("description"),
            "copyright": lib.get("copyright"),
            "version": lib.get("version"),
            "publication_date": lib.get("publication_date"),
            "provider": lib.get("provider"),
        }
        fr = fr_of(lib)
        reqs = []
        collect(lib, reqs, set())
        data = {
            "id": rid,
            "meta": meta,
            "fr": fr,
            "source_file": fname,
            "source_url": url,
            "retrieved_at": datetime.datetime.now(datetime.timezone.utc).date().isoformat(),
            "requirement_count": len(reqs),
            "requirements": reqs,
        }
        text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        (outdir / (rid + ".json")).write_text(text, encoding="utf-8")
        index["referentiels"].append({
            "id": rid,
            "file": rid + ".json",
            "ref_id": meta["ref_id"],
            "name": meta["name"],
            "name_fr": fr.get("name"),
            "version": meta["version"],
            "publication_date": meta["publication_date"],
            "requirement_count": len(reqs),
            "source_url": url,
            "sha256": hashlib.sha256(text.encode("utf-8")).hexdigest(),
        })
        print(rid, "->", len(reqs), "exigences", file=sys.stderr)
    (outdir / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Manifeste écrit :", outdir / "index.json", file=sys.stderr)

if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Assemble referentiels/index.json à partir des fragments *.meta.json.

Liste les référentiels présents et signale les absents (champ echecs) : une
source en échec n'empêche jamais les autres d'être commitées.
Usage : python3 tools/assemble_index.py [dossier_referentiels]
"""
import datetime, json, pathlib, sys

ATTENDUS = ["iso27001-2022", "nis2-annexe", "rgpd", "ebios-rm", "anssi-guide-hygiene", "anssi-mon-aide-cyber"]


def main():
    outdir = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "referentiels")
    frags = []
    for p in sorted(outdir.glob("*.meta.json")):
        frags.append(json.loads(p.read_text(encoding="utf-8")))
    presents = [f["id"] for f in frags]
    echecs = [i for i in ATTENDUS if i not in presents]
    if not frags:
        echecs = ["aucune source n a abouti"]
    index = {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "referentiels": sorted(frags, key=lambda f: f["id"]),
        "echecs": echecs,
    }
    (outdir / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for p in outdir.glob("*.meta.json"):
        p.unlink()
    print("index.json :", len(frags), "referentiel(s), echecs :", echecs)


if __name__ == "__main__":
    main()

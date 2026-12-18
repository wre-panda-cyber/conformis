#!/usr/bin/env python3
"""Assemble referentiels/index.json à partir des fragments *.meta.json.

Liste les référentiels présents et signale les absents (champ echecs) : une
source en échec n'empêche jamais les autres d'être commitées.
Usage : python3 tools/assemble_index.py [dossier_referentiels] [dossier_erreurs]
"""
import datetime, json, pathlib, sys

ATTENDUS = ["iso27001-2022", "nis2-annexe", "rgpd", "ebios-rm", "anssi-guide-hygiene", "anssi-mon-aide-cyber"]


def main():
    outdir = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "referentiels")
    errdir = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
    frags = []
    for p in sorted(outdir.glob("*.meta.json")):
        frags.append(json.loads(p.read_text(encoding="utf-8")))
    presents = [f["id"] for f in frags]
    echecs = [i for i in ATTENDUS if i not in presents]
    if not frags:
        echecs = ["aucune source n a abouti"]
    erreurs_detail = {}
    if errdir and errdir.is_dir():
        for p in sorted(errdir.glob("erreur-*.txt")):
            erreurs_detail[p.stem.replace("erreur-", "")] = p.read_text(encoding="utf-8", errors="replace").strip()[:2000]
    index = {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "referentiels": sorted(frags, key=lambda f: f["id"]),
        "echecs": echecs,
        "erreurs_detail": erreurs_detail,
    }
    (outdir / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for p in outdir.glob("*.meta.json"):
        p.unlink()
    print("index.json :", len(frags), "referentiel(s), echecs :", echecs)
    for k, v in erreurs_detail.items():
        print("ERREUR", k, ":", v[:300])


if __name__ == "__main__":
    main()

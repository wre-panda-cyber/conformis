#!/usr/bin/env python3
"""Convertit les 6 sources YAML en JSON + le manifeste index.json.

Version robuste : chaque source est traitée indépendamment ; une source en échec
est signalée et n'empêche pas les autres d'être écrites. Exit 0 si au moins une
source a réussi, exit 1 sinon. Usage local : python3 tools/convert_referentiels.py
"""
import datetime, json, pathlib, sys, yaml
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import convert_lib as lib

def main():
    outdir = pathlib.Path("referentiels")
    outdir.mkdir(parents=True, exist_ok=True)
    fragments = []
    failures = []
    for rid, fname in lib.SOURCES:
        url = lib.BASE + fname
        try:
            raw = lib.fetch_yaml(url)
            parsed = yaml.safe_load(raw.decode("utf-8"))
            data = lib.convert(parsed, rid, url)
            (outdir / (rid + ".json")).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            fragments.append(lib.meta_fragment(data))
            print(rid, "->", data["requirement_count"], "exigences", file=sys.stderr)
        except Exception as exc:
            failures.append({"id": rid, "erreur": str(exc)})
            print("ECHEC", rid, ":", exc, file=sys.stderr)
    index = {
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "referentiels": sorted(fragments, key=lambda f: f["id"]),
        "echecs": failures,
    }
    (outdir / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("Manifeste :", len(fragments), "referentiel(s),", len(failures), "echec(s)", file=sys.stderr)
    sys.exit(0 if fragments else 1)

if __name__ == "__main__":
    main()

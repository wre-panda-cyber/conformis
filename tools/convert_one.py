#!/usr/bin/env python3
"""Convertit UNE source YAML en JSON. Sortie : <id>.json + <id>.meta.json.

Utilisé par le workflow Référentiels (une tâche par source : une source en échec
n'empêche plus les autres d'être commitées).
"""
import argparse, json, pathlib, sys, yaml
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import convert_lib as lib

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", required=True)
    ap.add_argument("--file", required=True, help="nom du fichier YAML source")
    ap.add_argument("--out", default="out", help="dossier de sortie")
    args = ap.parse_args()
    url = lib.BASE + args.file
    print("Source :", url, file=sys.stderr)
    last = None
    for i in range(3):
        try:
            raw = lib.fetch_yaml(url)
            last = None
            break
        except Exception as e:
            last = e
            print("tentative", i + 1, "echouee :", e, file=sys.stderr)
    if last is not None:
        raise last
    parsed = yaml.safe_load(raw.decode("utf-8"))
    data = lib.convert(parsed, args.id, url)
    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / (args.id + ".json")).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":"), default=str), encoding="utf-8")
    (out / (args.id + ".meta.json")).write_text(json.dumps(lib.meta_fragment(data), ensure_ascii=False, separators=(",", ":"), default=str), encoding="utf-8")
    print(args.id, "->", data["requirement_count"], "exigences", file=sys.stderr)

if __name__ == "__main__":
    main()

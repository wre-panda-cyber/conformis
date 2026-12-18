#!/usr/bin/env python3
"""OCR massif (usage Mac) : PDF scannés et images, par lots.

Prérequis documentés : binaire tesseract avec le français (brew install tesseract
puis télécharger fra.traineddata, ex. tesseract-ocr-fra si disponible), et
pdftoppm (poppler) pour rasteriser les PDF. Chaque fichier produit un .md prêt à
être ingéré dans Conformis.

Usage : python3 tools/batch_ocr.py <dossier> [dossier_sortie] [--lang fra] [--dpi 200]
"""
import argparse, pathlib, shutil, subprocess, sys, tempfile


def need(binary):
    if shutil.which(binary) is None:
        sys.exit("Prérequis manquant : %s (installer via brew ou le gestionnaire de paquets)" % binary)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dossier")
    ap.add_argument("sortie", nargs="?")
    ap.add_argument("--lang", default="fra")
    ap.add_argument("--dpi", type=int, default=200)
    args = ap.parse_args()
    need("tesseract")
    src = pathlib.Path(args.dossier)
    out = pathlib.Path(args.sortie) if args.sortie else src.parent / (src.name + "-ocr")
    out.mkdir(parents=True, exist_ok=True)
    files = sorted([p for p in src.iterdir() if p.suffix.lower() in (".pdf", ".png", ".jpg", ".jpeg", ".tif", ".tiff", ".webp")])
    if not files:
        sys.exit("Aucun fichier à OCRiser dans " + str(src))
    for f in files:
        md = ["# " + f.name + " (OCR)", ""]
        if f.suffix.lower() == ".pdf":
            need("pdftoppm")
            with tempfile.TemporaryDirectory() as tmp:
                tmpdir = pathlib.Path(tmp)
                subprocess.run(["pdftoppm", "-r", str(args.dpi), "-png", str(f), str(tmpdir / "page")], check=True)
                pages = sorted(tmpdir.glob("page-*.png"))
                for i, img in enumerate(pages, start=1):
                    r = subprocess.run(["tesseract", str(img), "-", "-l", args.lang], capture_output=True, text=True)
                    md.append("## p. %d" % i)
                    md.append(r.stdout.strip())
                    md.append("")
        else:
            r = subprocess.run(["tesseract", str(f), "-", "-l", args.lang], capture_output=True, text=True)
            md.append("## OCR")
            md.append(r.stdout.strip())
            md.append("")
        dest = out / (f.stem + ".md")
        dest.write_text("\n".join(md), encoding="utf-8")
        print(f.name, "->", dest.name)
    print("Terminé :", out)

if __name__ == "__main__":
    main()

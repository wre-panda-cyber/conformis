#!/usr/bin/env python3
"""Extraction de gros PDF par lots (usage Mac).

Convertit chaque PDF d'un dossier en Markdown découpé en sections (une par page),
prêt à être ingéré dans Conformis. Prérequis documenté : pip install pypdf
(l'extraction de texte n'est pas faisable en bibliothèque standard).

Usage : python3 tools/batch_pdf.py <dossier_pdf> [dossier_sortie]
"""
import pathlib, re, sys

try:
    from pypdf import PdfReader
except ImportError:
    sys.exit("Prérequis manquant : pip install pypdf")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1])
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else src.parent / (src.name + "-md")
    out.mkdir(parents=True, exist_ok=True)
    pdfs = sorted(src.glob("*.pdf")) + sorted(src.glob("*.PDF"))
    if not pdfs:
        sys.exit("Aucun PDF dans " + str(src))
    for pdf in pdfs:
        reader = PdfReader(str(pdf))
        lines = ["# " + pdf.name, ""]
        for i, page in enumerate(reader.pages, start=1):
            try:
                txt = page.extract_text() or ""
            except Exception as exc:
                txt = "(extraction impossible sur cette page : %s)" % exc
            txt = re.sub(r"[ \t]+", " ", txt)
            lines.append("## p. %d" % i)
            lines.append(txt.strip())
            lines.append("")
        dest = out / (pdf.stem + ".md")
        dest.write_text("\n".join(lines), encoding="utf-8")
        print(pdf.name, "->", dest.name, "(%d pages)" % len(reader.pages))
    print("Terminé :", out)

if __name__ == "__main__":
    main()

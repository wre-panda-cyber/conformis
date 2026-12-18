#!/usr/bin/env python3
"""Bibliothèque partagée de conversion des référentiels CISO Assistant.

Extrait de chaque YAML le PLAN de la norme : métadonnées (ref_id, nom, version,
publication_date, copyright), traduction française, et chaque exigence avec son
identifiant (ex. A.8.25), son intitulé, sa description, son chapitre et sa traduction
française. Aucun texte n'est inventé : ce qui n'est pas dans le YAML n'est pas dans le JSON.
"""
import datetime, json, urllib.request

BASE = "https://raw.githubusercontent.com/intuitem/ciso-assistant-community/main/backend/library/libraries/"
SOURCES = [
    ("iso27001-2022", "iso27001-2022.yaml"),
    ("nis2-annexe", "annex-nis2-regulation--2024-2690-with-technical-implementation-guidance-by-enisa.yaml"),
    ("rgpd", "gdpr.yaml"),
    ("ebios-rm", "label-ebios-risk-manager.yaml"),
    ("anssi-guide-hygiene", "anssi-guide-hygiene.yaml"),
    ("anssi-mon-aide-cyber", "anssi-mon-aide-cyber.yaml"),
]
CONTROL_KEYS = {"reference_controls", "requirements", "requirement_nodes", "controls", "mitigations", "implemented_requirements"}
SECTION_KEYS = {"sections", "sub-sections", "requirement_groups", "objects"}


def chapter_of(ref_id: str) -> str:
    rid = (ref_id or "").strip()
    parts = rid.split(".")
    if len(parts) >= 3:
        return parts[0] + "." + parts[1]
    if len(parts) == 2 and parts[1].strip().isdigit():
        return parts[0]
    return rid


def fr_of(node):
    tr = (node or {}).get("translations") or {}
    fr = tr.get("fr") or {}
    return {"name": fr.get("name"), "description": fr.get("description")}


def collect(node, out, seen, seen_refs):
    if isinstance(node, dict):
        for key, val in node.items():
            if val is None:
                continue
            if key in CONTROL_KEYS and isinstance(val, list):
                for entry in val:
                    if isinstance(entry, dict) and entry.get("urn") and (entry.get("ref_id") or entry.get("name") or entry.get("description")):
                        urn = entry.get("urn")
                        ref_id = entry.get("ref_id")
                        if urn:
                            if urn in seen:
                                continue
                            seen.add(urn)
                        if ref_id:
                            if ref_id in seen_refs:
                                continue
                            seen_refs.add(ref_id)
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
                        collect(entry, out, seen, seen_refs)
            elif isinstance(val, (dict, list)):
                collect(val, out, seen, seen_refs)
    elif isinstance(node, list):
        for entry in node:
            collect(entry, out, seen, seen_refs)


def convert(lib: dict, rid: str, url: str) -> dict:
    reqs = []
    collect(lib, reqs, set(), set())
    meta = {
        "ref_id": lib.get("ref_id"),
        "name": lib.get("name"),
        "description": lib.get("description"),
        "copyright": lib.get("copyright"),
        "version": lib.get("version"),
        "publication_date": lib.get("publication_date"),
        "provider": lib.get("provider"),
    }
    return {
        "id": rid,
        "meta": meta,
        "fr": fr_of(lib),
        "source_url": url,
        "retrieved_at": datetime.datetime.now(datetime.timezone.utc).date().isoformat(),
        "requirement_count": len(reqs),
        "requirements": reqs,
    }


def fetch_yaml(url: str) -> bytes:
    with urllib.request.urlopen(url, timeout=180) as resp:
        return resp.read()


def meta_fragment(data: dict) -> dict:
    m = data["meta"]
    return {
        "id": data["id"],
        "file": data["id"] + ".json",
        "ref_id": m.get("ref_id"),
        "name": m.get("name"),
        "name_fr": (data.get("fr") or {}).get("name"),
        "version": m.get("version"),
        "publication_date": m.get("publication_date"),
        "requirement_count": data["requirement_count"],
        "source_url": data["source_url"],
        "retrieved_at": data["retrieved_at"],
    }

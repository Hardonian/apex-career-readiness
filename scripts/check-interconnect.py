#!/usr/bin/env python3
"""Verify the three connected career-readiness repos stay consistent and boundary-safe."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path

REPO_NAMES = ("apex-career-readiness", "hct-ametros-fieldwork", "apex-readiness-evidence")
PUBLIC_URLS = (
    "https://github.com/Hardonian/apex-career-readiness",
    "https://github.com/Hardonian/hct-ametros-fieldwork",
    "https://raw.githubusercontent.com/Hardonian/apex-career-readiness/main/docs/REPO-MAP.md",
    "https://hardonian.github.io/apex-career-readiness/",
    "https://hardonian.github.io/hct-ametros-fieldwork/",
)
failures: list[str] = []


def check(label: str, ok: bool, detail: str = "") -> None:
    print(("PASS " if ok else "FAIL ") + label + ((" — " + detail) if detail else ""))
    if not ok:
        failures.append(label)


def tracked(root: Path) -> list[str]:
    import subprocess
    out = subprocess.run(["git", "-C", str(root), "ls-files"], capture_output=True, text=True, check=True)
    return out.stdout.splitlines()


def network_ok(url: str) -> bool:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "apex-interconnect-check"}, method="GET")
        with urllib.request.urlopen(req, timeout=20) as r:
            return 200 <= r.status < 400
    except Exception:
        return False


def verify_checksums(root: Path) -> tuple[int, int]:
    manifest = root / "MANIFEST.sha256"
    if not manifest.exists():
        return 0, 0
    good = bad = 0
    for line in manifest.read_text(encoding="utf-8").splitlines():
        if not line.strip() or "  " not in line:
            continue
        digest, rel = line.split("  ", 1)
        p = root / rel
        if not p.exists() or hashlib.sha256(p.read_bytes()).hexdigest() != digest:
            bad += 1
        else:
            good += 1
    return good, bad


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--app", type=Path, required=True)
    ap.add_argument("--fieldwork", type=Path, required=True)
    ap.add_argument("--vault", type=Path, required=True)
    ap.add_argument("--skip-network", action="store_true")
    args = ap.parse_args()
    app, fw, vault = args.app, args.fieldwork, args.vault

    repos_ts = (app / "src/content/repos.ts").read_text(encoding="utf-8")
    media_ts = (app / "src/content/media.ts").read_text(encoding="utf-8")
    doc = (app / "docs/REPO-MAP.md").read_text(encoding="utf-8")
    evidence = (app / "src/content/evidence.ts").read_text(encoding="utf-8")
    register = (app / "docs/EVIDENCE_REGISTER.md").read_text(encoding="utf-8")
    app_index = (app / "index.html").read_text(encoding="utf-8").lower()
    app_robots = (app / "public/robots.txt").read_text(encoding="utf-8")

    for name in REPO_NAMES:
        check(f"app map names {name}", name in repos_ts and name in doc)
    check("private vault URL not rendered in public UI", "apex-readiness-evidence" not in (app / "src/components/Workbench.tsx").read_text(encoding="utf-8"))
    check("private repo entry has no public URL", bool(re.search(r"id: 'vault'[\s\S]*?url: null", repos_ts)))
    check("app UI consumes repository map", "REPOS" in (app / "src/components/Workbench.tsx").read_text(encoding="utf-8"))

    check("EV-015 present in content and register", "EV-015" in evidence and "EV-015" in register)
    check("EV-016 present in content and register", "EV-016" in evidence and "EV-016" in register)
    check("EV-007 still blocked", bool(re.search(r"id: 'EV-007'[\s\S]*?state: 'blocked'", evidence)))
    check("EV-008 corrected to mirror artifacts", "EV-008" in evidence and "Fieldwork mirror" in evidence and "per-file SHA-256" in evidence)
    check("EV-008 not promoted to verified", bool(re.search(r"id: 'EV-008'[\s\S]*?state: 'available-unvalidated'", evidence)))

    check(
        "security & crawler-indexing hygiene aligned across app and mirror",
        (app / "SECURITY.md").is_file()
        and (fw / "SECURITY.md").is_file()
        and "noindex" in app_index
        and "nofollow" in app_index
        and "Disallow: /" in app_robots
        and "Disallow: /" in (fw / "robots.txt").read_text(encoding="utf-8"),
    )

    ecosystem = json.loads((fw / "ECOSYSTEM.json").read_text(encoding="utf-8"))
    eco_mp4_hashes = [
        a["sha256"]
        for a in ecosystem.get("mediaShard", {}).get("assets", [])
        if a.get("path", "").endswith(".mp4")
    ]
    check(
        "app media.ts matches ECOSYSTEM.json MP4 SHA-256 digests",
        len(eco_mp4_hashes) == 3 and all(h in media_ts for h in eco_mp4_hashes),
        f"{len(eco_mp4_hashes)} MP4 hashes",
    )
    eco_doc_ids = [d.get("vaultDocId") for d in ecosystem.get("documentCrosswalk", [])]
    app_doc_ids = re.findall(r"vaultDocId:\s*'(DOC-\d+)',", repos_ts)
    check(
        "app DOCUMENT_CROSSWALK matches ECOSYSTEM.json DOC-01..DOC-06",
        eco_doc_ids == app_doc_ids == [f"DOC-0{i}" for i in range(1, 7)],
        f"{len(app_doc_ids)} rows",
    )

    fw_readme = (fw / "README.md").read_text(encoding="utf-8")
    check("mirror README links canonical repo map", "docs/REPO-MAP.md" in fw_readme and "Connected repositories" in fw_readme)
    missing_assets = [p for p in ("site/campus/simulator.js", "site/campus/world.js", "site/campus/files/Fieldwork-Presentation.zip") if not (fw / p).exists()]
    check("mirror contains repaired modules and source pack", not missing_assets, ", ".join(missing_assets))
    manifest = json.loads((fw / "site/MIRROR-MANIFEST.json").read_text(encoding="utf-8"))
    failures_urls = [f["url"] for f in manifest.get("failures", [])]
    downloads = [u for u in failures_urls if "/downloads/" in u]
    dir_artifacts = [u for u in failures_urls if u.rstrip("/").endswith("/media")]
    unresolved = []
    for f in manifest.get("failures", []):
        relurl = f["url"].split("/campus/", 1)[-1]
        if relurl and not (fw / "site/campus" / relurl).exists():
            unresolved.append(relurl)
    check("12 broken download paths have local copies", len(downloads) == 12 and not unresolved, str(unresolved[:3]))
    check("crawl's /media/ directory 404 is not an asset", len(dir_artifacts) == 1)
    good, bad = verify_checksums(fw)
    check("mirror checksums verified", good >= 80 and bad == 0, f"{good} OK / {bad} bad")

    vault_files = tracked(vault)
    vault_readme = (vault / "README.md").read_text(encoding="utf-8")
    check("vault README links both public repos", "Connected repositories" in vault_readme and "apex-career-readiness" in vault_readme and "hct-ametros-fieldwork" in vault_readme)
    leaks = [f for f in vault_files if re.search(r"(omar|marian)-.*\.(pdf|zip|csv)$", f, re.I)]
    check("no mirror scenario docs in vault", not leaks, ", ".join(leaks[:3]))
    vmanifest = json.loads((vault / "manifest.json").read_text(encoding="utf-8"))
    docs = vmanifest.get("documents", [])
    check("vault still fail-closed on six named docs", len(docs) == 6 and all(d.get("status") == "required" and d.get("sha256") is None for d in docs))

    if not args.skip_network:
        for url in PUBLIC_URLS:
            check(f"reachable: {url.rsplit('/', 1)[-1] or url}", network_ok(url), url)

    print(f"\n{'PASS' if not failures else 'FAIL'}: {len(failures)} failure(s)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())

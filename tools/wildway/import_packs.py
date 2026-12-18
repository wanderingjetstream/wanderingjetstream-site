#!/usr/bin/env python3
"""Copy bird-data's Course Packs into the website.

Run from the repo root, with a clone of wanderingjetstream/bird-data at a merged commit:

    python3 -I tools/wildway/import_packs.py --bird-data ../bird-data [--ref origin/main]

Reads   coursepacks/<id>/pack.json at that commit (git show, so the clone's working tree is not used)
Writes  wildway/packs/<id>.js             one pack per course, loaded when the course opens
        tools/wildway/packs.lock.json     the commit and the SHA-256 of every pack it took

bird-data validates every pack before it is merged; this script checks only the format, the id and
that each pack parses. Run build_catalog.py and validate.py afterwards.
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from packs import COURSES, FORMAT, FORMAT_VERSION, dump, pack_js  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "wildway")
LOCK = os.path.join(ROOT, "tools", "wildway", "packs.lock.json")


def git(repo, *args):
    return subprocess.run(["git", "-C", repo] + list(args), check=True, capture_output=True).stdout


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--bird-data", required=True, help="path to a clone of bird-data")
    ap.add_argument("--ref", default="origin/main", help="commit or branch to read (default origin/main)")
    a = ap.parse_args()
    commit = git(a.bird_data, "rev-parse", a.ref + "^{commit}").decode().strip()
    os.makedirs(os.path.join(SITE, "packs"), exist_ok=True)
    lock = {"source": "wanderingjetstream/bird-data", "commit": commit, "packs": []}
    for cid in COURSES:
        path = "coursepacks/%s/pack.json" % cid
        raw = git(a.bird_data, "show", "%s:%s" % (commit, path))
        pack = json.loads(raw)
        if pack.get("format") != FORMAT or pack.get("format_version") != FORMAT_VERSION:
            sys.exit("%s: not a %s version %d pack" % (path, FORMAT, FORMAT_VERSION))
        if pack["pack"]["id"] != cid:
            sys.exit("%s: pack id %r" % (path, pack["pack"]["id"]))
        body = pack_js(pack)
        with open(os.path.join(SITE, "packs", cid + ".js"), "w", encoding="utf-8") as f:
            f.write(body)
        lock["packs"].append({"id": cid, "path": path, "version": pack["pack"]["version"],
                              "sha256": hashlib.sha256(raw).hexdigest(),
                              "json_sha256": hashlib.sha256(dump(pack).encode("utf-8")).hexdigest()})
        print("%-14s %s %8d bytes" % (cid, pack["pack"]["version"], len(body.encode("utf-8"))))
    with open(LOCK, "w", encoding="utf-8") as f:
        f.write(json.dumps(lock, indent=2) + "\n")
    print("bird-data", commit)


if __name__ == "__main__":
    main()

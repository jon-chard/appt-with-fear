#!/usr/bin/env python3
"""Fail if the conservative Technological Skill checklist is unresolved."""
import csv
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
subprocess.run(["python3", "scripts/build-tech-parity.py"], cwd=ROOT, check=True, capture_output=True)

rows = list(csv.DictReader((ROOT / "reports/route-audit/tech-parity.csv").open()))
audit = json.loads((ROOT / "reports/route-audit/remaining-powers-reachability.json").read_text())
reachable = {
    row["source"] for row in audit["results"]["tech"]["screens"]
    if isinstance(row.get("source"), int)
}

failures = []
for row in rows:
    passage = int(row["passage"])
    if row["status"] == "missing / review":
        failures.append(f"passage {passage} is still unresolved")
    elif row["status"] == "implemented" and passage not in reachable:
        if not row["game_scene"] or row["game_scene"] == "passage-backed scene":
            failures.append(f"passage {passage} is neither reachable nor explicitly mapped")
    elif row["status"] == "not applicable" and not row["game_scene"].strip():
        failures.append(f"passage {passage} has no inapplicability reason")

if audit["results"]["tech"]["truncated"]:
    failures.append("Technological Skill reachability audit was truncated")

if failures:
    print(f"FAIL: {len(failures)} Technological Skill parity closure error(s)")
    for failure in failures:
        print(f"- {failure}")
    raise SystemExit(1)

implemented = sum(row["status"] == "implemented" for row in rows)
inapplicable = sum(row["status"] == "not applicable" for row in rows)
print(f"PASS: Tech parity is closed ({implemented} implemented, {inapplicable} inapplicable, 0 unresolved).")

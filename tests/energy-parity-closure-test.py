#!/usr/bin/env python3
"""Fail if the conservative Energy Blast checklist has unresolved rows."""
import csv
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
subprocess.run(
    ["node", "tests/remaining-powers-reachability-audit.cjs"],
    cwd=ROOT,
    check=True,
    capture_output=True,
)
subprocess.run(
    ["python3", "scripts/build-energy-parity-conservative.py"],
    cwd=ROOT,
    check=True,
    capture_output=True,
)
rows = list(csv.DictReader((ROOT / "reports/route-audit/energy-parity.csv").open()))
audit = json.loads(
    (ROOT / "reports/route-audit/remaining-powers-reachability.json").read_text()
)["results"]["energy"]
failures = [
    f"passage {row['passage']} is unresolved"
    for row in rows
    if row["status"] == "missing / review"
]
if audit["truncated"]:
    failures.append("Energy Blast reachability audit was truncated")
if failures:
    print(f"FAIL: {len(failures)} Energy Blast parity closure error(s)")
    for failure in failures:
        print(f"- {failure}")
    raise SystemExit(1)

implemented = sum(row["status"] == "implemented" for row in rows)
excluded = sum(row["status"] == "not Energy route" for row in rows)
print(
    f"PASS: Energy Blast parity is closed ({implemented} implemented, "
    f"{excluded} excluded by printed clue/power gates, 0 unresolved)."
)

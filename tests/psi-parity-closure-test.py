#!/usr/bin/env python3
"""Fail if the conservative Psi-Powers checklist has unresolved rows."""
import csv, json, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
subprocess.run(["node", "tests/remaining-powers-reachability-audit.cjs"], cwd=ROOT, check=True, capture_output=True)
subprocess.run(["python3", "scripts/build-psi-parity-conservative.py"], cwd=ROOT, check=True, capture_output=True)
rows = list(csv.DictReader((ROOT / "reports/route-audit/psi-parity.csv").open()))
audit = json.loads((ROOT / "reports/route-audit/remaining-powers-reachability.json").read_text())["results"]["psi"]
failures = [f"passage {row['passage']} is unresolved" for row in rows if row["status"] == "missing / review"]
if audit["truncated"]: failures.append("Psi reachability audit was truncated")
if failures:
    print(f"FAIL: {len(failures)} Psi parity closure error(s)")
    for failure in failures: print(f"- {failure}")
    raise SystemExit(1)
print(f"PASS: Psi parity is closed ({len(rows)} reviewed candidate passages, 0 unresolved).")

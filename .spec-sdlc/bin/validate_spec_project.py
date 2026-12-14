#!/usr/bin/env python3
"""Validate persistent spec-driven SDLC artifacts without third-party packages."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

STAGES = {
    "initialization", "source-intake", "contract-extraction", "contract-review",
    "architecture-planning", "implementation", "verification", "acceptance-release"
}
REQ_STATUSES = {"extracted", "reviewed", "ambiguous", "blocked", "excluded", "superseded"}
CONFIDENCE = {"explicit", "derived", "uncertain"}
EVIDENCE = {"none", "implemented", "automated", "source-compared", "independently-reviewed", "accepted"}
AUTHORITY = {"authoritative", "supplemental", "example"}
READABILITY = {"verified", "partial", "unreadable", "missing"}
ATTESTED_EVIDENCE = {"source-compared", "independently-reviewed", "accepted"}
DECISION_ID = re.compile(r"^#{2,3}\s+(DEC-[A-Za-z0-9_.-]+)", re.MULTILINE)


def decision_ids(folder: Path) -> set[str]:
    path = folder / "decision-log.md"
    if not path.exists():
        return set()
    return set(DECISION_ID.findall(path.read_text(encoding="utf-8")))


def load(path: Path, errors: list[str]):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"missing {path}")
    except json.JSONDecodeError as exc:
        errors.append(f"invalid JSON {path}: {exc}")
    return {}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("project_root", type=Path)
    parser.add_argument("--release", action="store_true")
    args = parser.parse_args()
    folder = args.project_root.expanduser().resolve() / ".spec-sdlc"
    errors: list[str] = []
    warnings: list[str] = []
    root = args.project_root.expanduser().resolve()
    decisions = decision_ids(folder)

    sources = load(folder / "source-manifest.json", errors)
    contract = load(folder / "requirements.json", errors)
    trace = load(folder / "traceability.json", errors)
    handoff = load(folder / "current-handoff.json", errors)

    source_ids: set[str] = set()
    for index, source in enumerate(sources.get("sources", [])):
        prefix = f"sources[{index}]"
        for field in ("id", "path_or_uri", "version", "authority", "precedence", "readability", "scope"):
            if field not in source:
                errors.append(f"{prefix} missing {field}")
        if source.get("id") in source_ids:
            errors.append(f"duplicate source id {source.get('id')}")
        if source.get("id"):
            source_ids.add(source["id"])
        if source.get("authority") not in AUTHORITY:
            errors.append(f"{prefix} has invalid authority")
        if source.get("readability") not in READABILITY:
            errors.append(f"{prefix} has invalid readability")
        section_refs: set[str] = set()
        for s_index, section in enumerate(source.get("sections", [])):
            s_label = f"{source.get('id', prefix)} section {section.get('ref', s_index)}"
            if not section.get("ref"):
                errors.append(f"{s_label} missing ref")
            elif section["ref"] in section_refs:
                errors.append(f"{s_label} is listed twice")
            section_refs.add(section.get("ref", ""))
            if section.get("in_scope") is True:
                if section.get("extraction") not in {"not-started", "extracted", "reviewed"}:
                    errors.append(f"{s_label} is in scope but has invalid extraction state")
                elif args.release and section.get("extraction") != "reviewed":
                    errors.append(f"release: {s_label} is in scope but not reviewed")
            elif section.get("in_scope") is False:
                if section.get("decision") not in decisions:
                    errors.append(f"{s_label} is out of scope without a DEC-... decision in decision-log.md")
            else:
                errors.append(f"{s_label} must set in_scope to true or false")

    requirements = contract.get("requirements", [])
    requirement_ids: set[str] = set()
    for index, requirement in enumerate(requirements):
        prefix = f"requirements[{index}]"
        required = ("id", "summary", "source_refs", "type", "preconditions", "expected_behavior",
                    "forbidden_behaviors", "effects", "status", "confidence", "acceptance")
        for field in required:
            if field not in requirement:
                errors.append(f"{prefix} missing {field}")
        req_id = requirement.get("id", "")
        if req_id in requirement_ids:
            errors.append(f"duplicate requirement id {req_id}")
        if req_id:
            requirement_ids.add(req_id)
        label = req_id or prefix
        if requirement.get("confidence") == "derived" and not str(requirement.get("derivation", "")).strip():
            errors.append(f"{label} is derived but has no derivation explaining it")
        if requirement.get("status") == "excluded":
            exclusion = requirement.get("exclusion") or {}
            if not str(exclusion.get("reason", "")).strip():
                errors.append(f"{label} is excluded without exclusion.reason")
            if exclusion.get("decision") not in decisions:
                errors.append(f"{label} exclusion.decision must name a DEC-... entry in decision-log.md")
        if requirement.get("status") == "reviewed":
            if not requirement.get("acceptance"):
                errors.append(f"{label} is reviewed but has no acceptance conditions")
            if not requirement.get("expected_behavior") and not requirement.get("forbidden_behaviors"):
                errors.append(f"{label} is reviewed but has neither expected nor forbidden behaviour")
        if requirement.get("status") not in REQ_STATUSES:
            errors.append(f"{req_id or prefix} has invalid status")
        if requirement.get("confidence") not in CONFIDENCE:
            errors.append(f"{req_id or prefix} has invalid confidence")
        if not requirement.get("source_refs"):
            errors.append(f"{req_id or prefix} has no source references")
        for ref_index, ref in enumerate(requirement.get("source_refs", [])):
            if not isinstance(ref, dict) or not ref.get("source_id") or not ref.get("location"):
                errors.append(f"{req_id or prefix} source_refs[{ref_index}] must contain source_id and location")
            elif ref.get("source_id") not in source_ids:
                errors.append(f"{req_id or prefix} references unknown source {ref.get('source_id')}")

    entries = trace.get("entries", [])
    trace_ids: set[str] = set()
    for index, entry in enumerate(entries):
        prefix = f"traceability entries[{index}]"
        req_id = entry.get("requirement_id", "")
        if req_id in trace_ids:
            errors.append(f"duplicate traceability entry {req_id}")
        trace_ids.add(req_id)
        if req_id not in requirement_ids:
            errors.append(f"{prefix} references unknown requirement {req_id}")
        for field in ("implementation", "verification", "deviations", "evidence_level"):
            if field not in entry:
                errors.append(f"{prefix} missing {field}")
        if entry.get("evidence_level") not in EVIDENCE:
            errors.append(f"{req_id or prefix} has invalid evidence level")
        for deviation in entry.get("deviations", []):
            if deviation not in decisions:
                errors.append(f"{req_id or prefix} deviation {deviation} has no DEC-... entry in decision-log.md")
        all_attestations = entry.get("attestations", [])
        for a in all_attestations:
            if a.get("actor_type") not in {"agent", "human"}:
                errors.append(f"{req_id or prefix} attestation needs actor_type agent or human")
            if a.get("level") == "accepted" and a.get("actor_type") != "human":
                errors.append(f"{req_id or prefix} accepted attestation must have actor_type human")
            if not (a.get("by") and a.get("date") and a.get("report")):
                errors.append(f"{req_id or prefix} attestation needs by, date and report")
            elif not (root / a["report"]).exists():
                errors.append(f"{req_id or prefix} attestation report not found: {a['report']}")
            if a.get("level") == "independently-reviewed" and a.get("independent_context") is not True:
                errors.append(f"{req_id or prefix} independently-reviewed attestation must set independent_context: true")
        if entry.get("evidence_level") in ATTESTED_EVIDENCE:
            attestations = [a for a in all_attestations if a.get("level") == entry.get("evidence_level")]
            if not attestations:
                errors.append(f"{req_id or prefix} claims {entry.get('evidence_level')} without a matching attestation")

    if handoff.get("from_stage") not in STAGES or handoff.get("to_stage") not in STAGES:
        errors.append("handoff has invalid stage")
    if handoff.get("status") not in {"ready", "returned", "needs-human", "complete"}:
        errors.append("handoff has invalid status")
    for field in ("handoff_id", "contract_version", "scope", "inputs", "outputs", "accepted_items",
                  "rejected_items", "unresolved_items", "findings", "next_action", "loop_counts"):
        if field not in handoff:
            errors.append(f"handoff missing {field}")

    stuck = [k for k, v in handoff.get("loop_counts", {}).items() if isinstance(v, int) and v >= 2]
    if stuck and handoff.get("status") != "needs-human":
        errors.append(f"findings looped twice without resolution ({', '.join(stuck)}): handoff status must be needs-human")

    if contract.get("contract_version") != trace.get("contract_version"):
        errors.append("contract and traceability versions differ")
    if trace and trace.get("generated_by") is None:
        warnings.append("traceability.json is hand-maintained; prefer `node .spec-sdlc/bin/trace.mts <project-root>`")

    if args.release:
        active = [r for r in requirements if r.get("status") not in {"excluded", "superseded"}]
        if not sources.get("sources"):
            errors.append("release has no registered sources")
        if not any(s.get("authority") == "authoritative" and s.get("readability") == "verified"
                   for s in sources.get("sources", [])):
            errors.append("release has no verified authoritative source")
        if not active:
            errors.append("release has no active requirements")
        unresolved = [r.get("id") for r in active if r.get("status") != "reviewed"]
        if unresolved:
            errors.append(f"release has unresolved requirements: {', '.join(unresolved)}")
        missing_trace = [r.get("id") for r in active if r.get("id") not in trace_ids]
        if missing_trace:
            errors.append(f"release has requirements without traceability: {', '.join(missing_trace)}")
        active_ids = {r.get("id") for r in active}
        insufficient = [e.get("requirement_id") for e in entries
                        if e.get("requirement_id") in active_ids
                        and e.get("evidence_level") not in {"source-compared", "independently-reviewed", "accepted"}]
        if insufficient:
            errors.append(f"release has insufficient evidence: {', '.join(insufficient)}")
        for e in entries:
            rid = e.get("requirement_id")
            if rid not in active_ids:
                continue
            impl = e.get("implementation") or []
            verification = e.get("verification") or []
            non_code = bool(impl) and all(isinstance(i, dict) and "disposition" in i for i in impl)
            if not impl:
                errors.append(f"release: {rid} has no implementation or non-code disposition")
            if not verification and not non_code:
                errors.append(f"release: {rid} has no verification evidence")
            not_passing = [v for v in verification if isinstance(v, dict) and v.get("status", "passed") != "passed"]
            if not_passing:
                errors.append(f"release: {rid} has {len(not_passing)} verification item(s) not passing")
        if handoff.get("to_stage") != "acceptance-release" or handoff.get("status") not in {"ready", "complete"}:
            errors.append("release handoff is not at acceptance-release")
        if handoff.get("unresolved_items"):
            errors.append("release handoff contains unresolved items")

    for warning in warnings:
        print(f"warning: {warning}")
    if errors:
        print("Spec SDLC validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1
    print(f"PASS: spec SDLC artifacts are structurally valid{' for release' if args.release else ''}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

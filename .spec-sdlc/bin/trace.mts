#!/usr/bin/env node
/**
 * Generate .spec-sdlc/traceability.json from the code, tests and test results,
 * instead of maintaining it by hand.
 *
 *   node .spec-sdlc/bin/trace.mts <project-root>            # write traceability.json + report
 *   node .spec-sdlc/bin/trace.mts <project-root> --check    # CI: fail if the file is stale or has errors
 *
 * Runs on Node >= 22.18 (built-in type stripping); no dependencies.
 *
 * Sources of truth:
 *   - requirements.json                  requirement IDs and contract version
 *   - `@req REQ-...` comments in code    implementation links
 *   - REQ-... in test titles             verification links (optional #neg #boundary #state tags)
 *   - Jest/Vitest JSON reporter output   whether those tests actually passed
 *   - evidence.json (hand-maintained)    deviations, non-code dispositions, attestations
 */

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, extname } from "node:path";

type EvidenceLevel =
  | "none" | "implemented" | "automated" | "source-compared" | "independently-reviewed" | "accepted";

const LEVELS: EvidenceLevel[] = [
  "none", "implemented", "automated", "source-compared", "independently-reviewed", "accepted",
];
const ATTESTED_LEVELS = new Set<EvidenceLevel>(["source-compared", "independently-reviewed", "accepted"]);

interface Config {
  implementation_dirs: string[];
  test_dirs: string[];
  extensions: string[];
  ignore_dirs: string[];
  test_file_pattern: string;
  test_results: string[];
}

const DEFAULT_CONFIG: Config = {
  implementation_dirs: ["src"],
  test_dirs: ["src", "test", "tests"],
  extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".mts", ".cts"],
  ignore_dirs: ["node_modules", "dist", "build", "coverage", ".git", ".spec-sdlc"],
  test_file_pattern: "\\.(test|spec)\\.[cm]?[jt]sx?$",
  test_results: [".spec-sdlc/test-results.json"],
};

interface Attestation {
  level: EvidenceLevel;
  by: string;
  actor_type: "agent" | "human";
  date: string;
  report: string;
  independent_context?: boolean;
}

interface EvidenceOverlay {
  deviations?: string[];
  non_code_disposition?: string;
  attestations?: Attestation[];
}

interface ImplRef { file: string; line: number; symbol?: string }
interface TestRef { file: string; line: number; title: string; kinds: string[]; status: string }

interface Entry {
  requirement_id: string;
  implementation: (ImplRef | { disposition: string })[];
  verification: TestRef[];
  deviations: string[];
  attestations: Attestation[];
  evidence_level: EvidenceLevel;
  gaps: string[];
}

const REQ_RE = /\bREQ-[A-Za-z0-9][A-Za-z0-9_.-]*/g;
const TAG_RE = /@req\s+((?:REQ-[A-Za-z0-9][A-Za-z0-9_.-]*[\s,]*)+)/g;
const TEST_CALL_RE = /\b(?:it|test)(?:\.(?:only|skip|todo|each\([^)]*\)))?\s*\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g;
const SYMBOL_RE =
  /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function\*?\s+(\w+)|class\s+(\w+)|(?:const|let|var)\s+(\w+)|interface\s+(\w+)|type\s+(\w+)|(?:public|private|protected|static|readonly|\s)*(\w+)\s*\()/;

function readJson<T>(path: string, fallback?: T): T {
  if (!existsSync(path)) {
    if (fallback !== undefined) return fallback;
    throw new Error(`missing ${path}`);
  }
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function walk(root: string, dir: string, cfg: Config, out: Set<string>): void {
  const abs = join(root, dir);
  if (!existsSync(abs) || !statSync(abs).isDirectory()) return;
  for (const name of readdirSync(abs)) {
    if (cfg.ignore_dirs.includes(name)) continue;
    const child = join(abs, name);
    const st = statSync(child);
    if (st.isDirectory()) walk(root, relative(root, child), cfg, out);
    else if (cfg.extensions.includes(extname(name))) out.add(relative(root, child));
  }
}

function symbolAfter(lines: string[], from: number): string | undefined {
  for (let i = from; i < Math.min(lines.length, from + 6); i++) {
    const line = lines[i];
    if (/^\s*(\/\/|\*|\/\*)/.test(line) || line.trim() === "") continue;
    const m = SYMBOL_RE.exec(line);
    if (m) return m.slice(1).find(Boolean);
    return undefined;
  }
  return undefined;
}

function kindsFrom(title: string): string[] {
  const kinds = new Set<string>();
  for (const m of title.matchAll(/#(neg|boundary|state|pos)\b/g)) kinds.add(m[1]);
  if (kinds.size === 0) kinds.add("pos");
  return [...kinds].sort();
}

/** Map of test title -> statuses, from Jest/Vitest `--reporter=json` output. */
function loadResults(root: string, files: string[]): Map<string, string[]> | null {
  const results = new Map<string, string[]>();
  let found = false;
  for (const f of files) {
    const p = resolve(root, f);
    if (!existsSync(p)) continue;
    found = true;
    const data = readJson<{ testResults?: { assertionResults?: { title: string; fullName?: string; status: string }[] }[] }>(p);
    for (const suite of data.testResults ?? []) {
      for (const a of suite.assertionResults ?? []) {
        for (const key of new Set([a.title, a.fullName ?? a.title])) {
          const list = results.get(key) ?? [];
          list.push(a.status);
          results.set(key, list);
        }
      }
    }
  }
  return found ? results : null;
}

function statusFor(title: string, results: Map<string, string[]> | null): string {
  if (!results) return "not-run";
  const statuses = results.get(title);
  if (!statuses || statuses.length === 0) return "not-run";
  if (statuses.some((s) => s === "failed")) return "failed";
  if (statuses.every((s) => s === "passed")) return "passed";
  return statuses.includes("passed") ? "partial" : statuses[0]; // skipped, pending, todo
}

function main(): number {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const rootArg = args.find((a) => !a.startsWith("--"));
  if (!rootArg) {
    console.error("usage: node trace.mts <project-root> [--check]");
    return 2;
  }
  const root = resolve(rootArg);
  const sdlc = join(root, ".spec-sdlc");
  const cfg: Config = { ...DEFAULT_CONFIG, ...readJson<Partial<Config>>(join(sdlc, "trace.config.json"), {}) };
  const contract = readJson<{ contract_version: string; requirements: { id: string; status: string }[] }>(
    join(sdlc, "requirements.json"),
  );
  const overlay = readJson<{ entries?: Record<string, EvidenceOverlay> }>(join(sdlc, "evidence.json"), {}).entries ?? {};

  const known = new Set(contract.requirements.map((r) => r.id));
  const active = contract.requirements.filter((r) => !["excluded", "superseded"].includes(r.status)).map((r) => r.id);
  const errors: string[] = [];
  const impl = new Map<string, ImplRef[]>();
  const tests = new Map<string, TestRef[]>();
  const results = loadResults(root, cfg.test_results);
  const testFile = new RegExp(cfg.test_file_pattern);

  const implFiles = new Set<string>();
  for (const d of cfg.implementation_dirs) walk(root, d, cfg, implFiles);
  const testFiles = new Set<string>();
  for (const d of cfg.test_dirs) walk(root, d, cfg, testFiles);

  for (const file of [...implFiles].sort()) {
    if (testFile.test(file)) continue;
    const lines = readFileSync(join(root, file), "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const m of line.matchAll(TAG_RE)) {
        for (const id of m[1].match(REQ_RE) ?? []) {
          if (!known.has(id)) errors.push(`${file}:${i + 1} tags unknown requirement ${id}`);
          const ref: ImplRef = { file, line: i + 1 };
          const symbol = symbolAfter(lines, i + 1);
          if (symbol) ref.symbol = symbol;
          impl.set(id, [...(impl.get(id) ?? []), ref]);
        }
      }
    });
  }

  for (const file of [...testFiles].sort()) {
    if (!testFile.test(file)) continue;
    const text = readFileSync(join(root, file), "utf8");
    for (const m of text.matchAll(TEST_CALL_RE)) {
      const title = m[2];
      const ids = title.match(REQ_RE);
      if (!ids) continue;
      const line = text.slice(0, m.index).split("\n").length;
      for (const id of new Set(ids)) {
        if (!known.has(id)) errors.push(`${file}:${line} test references unknown requirement ${id}`);
        const ref: TestRef = { file, line, title, kinds: kindsFrom(title), status: statusFor(title, results) };
        tests.set(id, [...(tests.get(id) ?? []), ref]);
      }
    }
  }

  for (const id of Object.keys(overlay)) {
    if (!known.has(id)) errors.push(`evidence.json has entry for unknown requirement ${id}`);
  }

  const entries: Entry[] = contract.requirements.map((r): Entry => {
    const o = overlay[r.id] ?? {};
    const implementation: Entry["implementation"] = [...(impl.get(r.id) ?? [])];
    if (o.non_code_disposition) implementation.push({ disposition: o.non_code_disposition });
    const verification = tests.get(r.id) ?? [];
    const attestations = o.attestations ?? [];
    const gaps: string[] = [];

    let level: EvidenceLevel = "none";
    if (implementation.length) level = "implemented";
    else gaps.push("no implementation tag or disposition");

    const failing = verification.filter((t) => t.status !== "passed");
    if (verification.length === 0) gaps.push("no tests reference this requirement");
    else if (failing.length) gaps.push(`${failing.length} test(s) not passing: ${[...new Set(failing.map((t) => t.status))].join(", ")}`);
    const automated = level === "implemented" && verification.length > 0 && failing.length === 0;
    const nonCodeOnly = implementation.length > 0 && implementation.every((x) => "disposition" in x);
    if (automated) level = "automated";

    if (!verification.some((t) => t.kinds.includes("neg"))) gaps.push("no #neg (forbidden-behaviour) test");

    // Review and acceptance attestations raise the level only on top of passing automated evidence
    // (or a non-code disposition, which cannot be tested automatically).
    if (automated || nonCodeOnly) {
      for (const a of attestations) {
        if (!ATTESTED_LEVELS.has(a.level)) {
          errors.push(`${r.id} attestation has invalid level ${a.level}`);
          continue;
        }
        if (!a.by || !a.date || !a.report) {
          errors.push(`${r.id} ${a.level} attestation needs by, date and report`);
          continue;
        }
        if (!(["agent", "human"] as const).includes(a.actor_type)) {
          errors.push(`${r.id} ${a.level} attestation needs actor_type agent or human`);
          continue;
        }
        if (a.level === "accepted" && a.actor_type !== "human") {
          errors.push(`${r.id} accepted attestation must have actor_type human`);
          continue;
        }
        if (a.level === "independently-reviewed" && a.independent_context !== true) {
          errors.push(`${r.id} independently-reviewed attestation must set independent_context: true`);
          continue;
        }
        if (!existsSync(resolve(root, a.report))) {
          errors.push(`${r.id} attestation report not found: ${a.report}`);
          continue;
        }
        if (LEVELS.indexOf(a.level) > LEVELS.indexOf(level)) level = a.level;
      }
    } else if (attestations.length) {
      gaps.push("attestations ignored until automated evidence passes");
    }

    return {
      requirement_id: r.id,
      implementation,
      verification,
      deviations: o.deviations ?? [],
      attestations,
      evidence_level: level,
      gaps: active.includes(r.id) ? gaps : [],
    };
  });

  const output = JSON.stringify(
    { schema_version: 2, generated_by: ".spec-sdlc/bin/trace.mts", contract_version: contract.contract_version, entries },
    null,
    2,
  ) + "\n";

  const report = renderReport(entries, active, errors, results !== null);
  const tracePath = join(sdlc, "traceability.json");
  const reportPath = join(sdlc, "reports", "traceability.md");

  if (check) {
    const current = existsSync(tracePath) ? readFileSync(tracePath, "utf8") : "";
    if (current !== output) errors.push("traceability.json is stale: run `node .spec-sdlc/bin/trace.mts <project-root>`");
  } else {
    writeFileSync(tracePath, output);
    writeFileSync(reportPath, report);
    console.log(`wrote ${relative(root, tracePath)} and ${relative(root, reportPath)}`);
  }

  const counts = LEVELS.map((l) => `${l}=${entries.filter((e) => active.includes(e.requirement_id) && e.evidence_level === l).length}`);
  console.log(`active requirements: ${active.length} (${counts.join(" ")})`);
  if (!results) console.log("no test results found: tests count as not-run (see test_results in trace.config.json)");
  if (errors.length) {
    console.error("errors:");
    for (const e of errors) console.error(`- ${e}`);
    return 1;
  }
  return 0;
}

function renderReport(entries: Entry[], active: string[], errors: string[], haveResults: boolean): string {
  const rows = entries
    .filter((e) => active.includes(e.requirement_id))
    .map((e) => `| ${e.requirement_id} | ${e.evidence_level} | ${e.implementation.length} | ${e.verification.length} | ${e.gaps.join("; ") || "—"} |`);
  return [
    "# Traceability report",
    "",
    "Generated by `.spec-sdlc/bin/trace.mts`. Do not edit; edit code tags, test titles or `evidence.json` instead.",
    "",
    haveResults ? "" : "> No test results were found, so no requirement can reach `automated`.\n",
    "| Requirement | Evidence | Impl refs | Tests | Gaps |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
    "",
    errors.length ? "## Errors\n\n" + errors.map((e) => `- ${e}`).join("\n") + "\n" : "",
  ].join("\n");
}

process.exitCode = main();

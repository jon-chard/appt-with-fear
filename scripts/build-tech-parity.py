#!/usr/bin/env python3
"""Build a conservative Technological Skill parity checklist.

The checklist deliberately treats shared passages as candidates until a
stateful playthrough proves them unreachable. It never turns uncertainty into
an implicit "covered" result.
"""
import csv, html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PASSAGES = json.loads((ROOT / "spec/passages.json").read_text())
ROUTES = json.loads((ROOT / "reports/route-audit/route-data.json").read_text())
OUT = ROOT / "reports/route-audit"
REACHABILITY = ROOT / "reports/route-audit/remaining-powers-reachability.json"
reachable_sources = set()
if REACHABILITY.exists():
    audit = json.loads(REACHABILITY.read_text())
    reachable_sources = {
        row["source"] for row in audit.get("results", {}).get("tech", {}).get("screens", [])
        if isinstance(row.get("source"), int)
    }

# Passage-to-scene coverage. Multiple printed passages may be faithfully
# merged into one cinematic scene when choices, clues and consequences remain.
COVERED = {
    1:"opening", 263:"opening decision", 191:"costume change", 418:"sound neutralizer",
    99:"civilian crowd", 305:"police briefing", 289:"Audubon Park", 104:"crime scene",
    318:"body evidence", 211:"briefcase evidence", 54:"bush search", 405:"D.R. medallion",
    171:"Daddy Rich", 341:"office", 102:"limousine fire", 23:"costumed rescue",
    229:"delayed rescue", 228:"newspaper", 386:"personal column", 112:"Cleveland Bank",
    420:"bank manager", 323:"chief detective", 259:"security guard", 83:"deposit records",
    60:"beach lead", 98:"airport or Alchemists", 118:"second bank raid", 309:"ambush",
    437:"chemical attack", 354:"Alchemist fight", 336:"Alchemists captured", 372:"next mission",
    72:"Starkers Beach", 299:"ETS shark response", 294:"shark battle", 197:"boy rescued",
    410:"Parker Airport", 141:"Susan puzzle", 51:"Susan calls Tormentor",
    176:"reason with Tormentor", 49:"Tormentor reasoned down", 260:"airport disaster",
    285:"Tormentor surrender", 10:"next morning", 185:"subway pickpocket",
    166:"pickpocket fight", 296:"stolen objects", 281:"cassette clue", 20:"map clue",
    201:"Radd Square", 404:"ETS fountain response", 423:"coded packet",
    329:"decoding computer", 92:"Ringmaster password", 38:"Sidney Knox lead",
    175:"Murdock observation tower", 182:"Ice Queen avenue", 311:"meeting day",
    70:"avenue puzzle", 30:"address puzzle", 179:"meeting building", 266:"laundry",
    206:"password test", 130:"trapdoor", 207:"Ringmaster escapes into the lions' cage after one combat round", 298:"F.E.A.R. chamber", 159:"Circuit Jammer",
    77:"Ice Queen clue merged into the pool aftermath", 95:"fourth shark wound loss",
    440:"victory"
}

# Candidate passages proved unreachable for the Technological Skill campaign.
# Keep the reason in the report: an omitted branch must never disappear merely
# because it belongs to another power or requires a clue Tech cannot acquire.
NOT_APPLICABLE = {
    9:"Psi-only crowd intervention",
    14:"Psi meeting-location chain; Tech cannot reach passage 147/214",
    39:"waterfront calculation requires a date/time clue Tech cannot acquire",
    50:"Psi street-and-avenue calculation",
    53:"Energy Blast Fire Warrior sequence",
    57:"Energy Blast presidential-assassin response",
    68:"Super Strength result inside the Psi pawnbroker chain",
    84:"Super Strength airport response",
    87:"airborne airport finale; Tech cannot acquire its date/time route",
    96:"dockyard search behind the unavailable waterfront calculation",
    105:"Psi-Powers radiation-dog response",
    147:"Psi meeting-location pawnbroker chain",
    149:"non-Tech Clark Street crowd response",
    170:"Energy Blast Mummy combat",
    180:"Energy Blast shark response",
    183:"Energy Blast bank-vault attempt",
    192:"Psi response to the Devastator",
    203:"Energy Blast response to the Smoke",
    204:"Energy Blast response to Sidney Knox",
    213:"Psi radiation-dog failure branch",
    214:"Psi meeting-location junction",
    216:"Psi airport response",
    246:"Psi bakery mind-reading branch",
    248:"non-Tech Fun House route; Tech is sent to the scanner at 271",
    252:"submarine branch behind the unavailable waterfront calculation",
    283:"Energy Blast Fire Warrior opening",
    317:"dockyard branch behind the unavailable waterfront calculation",
    320:"Energy Blast response to the Poisoner",
    321:"Psi-only lion-tamer mind probe",
    339:"non-ETS laboratory response; Tech is sent to 295",
    352:"Energy Blast response to the Reincarnation",
    370:"marina branch behind the unavailable waterfront calculation",
    379:"Super Strength army-base response",
    389:"Psi-Powers swimming-pool rescue",
    419:"Psi-Powers response to Sidney Knox",
    426:"non-ETS laboratory consequence behind passage 339",
    430:"airport finale requiring date/time clues unavailable to Tech",
}

by_source = {}
for edge in ROUTES["edges"]:
    by_source.setdefault(edge["source"], set()).add(edge["target"])

rows = []
power_words = re.compile(r"Psi|Super\s*Strength|Energy\s*Blast|ETS|EIS", re.I)
ets_words = re.compile(r"ETS|EIS|Technological|gadget|Accessory Belt", re.I)
for number in range(1, 441):
    passage = PASSAGES[str(number)]
    text = " ".join(passage["text"].split())
    targets = sorted(by_source.get(number, set()))
    if len(targets) < 2 and number not in COVERED:
        continue
    if number in COVERED or number in reachable_sources:
        status, scene = "implemented", COVERED.get(number, "passage-backed scene")
    elif number in NOT_APPLICABLE:
        status, scene = "not applicable", NOT_APPLICABLE[number]
    else:
        status, scene = "missing / review", ""
    if ets_words.search(text):
        applicability = "explicit ETS/technology gate"
    elif power_words.search(text):
        applicability = "power-gated; verify ETS outcome"
    else:
        applicability = "shared/state-dependent"
    rows.append({
        "passage": number,
        "targets": ", ".join(map(str, targets)) or "terminal",
        "tech_applicability": applicability,
        "status": status,
        "game_scene": scene,
        "source_preview": text[:240].rstrip()
    })

with (OUT / "tech-parity.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=rows[0].keys(), lineterminator="\n")
    writer.writeheader(); writer.writerows(rows)

counts = {s: sum(r["status"] == s for r in rows) for s in {r["status"] for r in rows}}
table = "".join(
    "<tr>" + "".join(f"<td>{html.escape(str(r[k]))}</td>" for k in
    ["passage","targets","tech_applicability","status","game_scene","source_preview"]) + "</tr>"
    for r in rows
)
page = f"""<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'>
<title>Technological Skill parity audit</title><style>
body{{font:14px system-ui;margin:0;background:#101722;color:#e9e4d6}}header{{padding:30px 4vw;background:#172437;border-bottom:4px solid #f4c83f}}
h1{{margin:0 0 8px}}main{{padding:24px 3vw}}.summary{{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px}}.summary b{{background:#f4c83f;color:#172437;padding:9px 12px}}
table{{border-collapse:collapse;width:100%;background:#f4eedf;color:#172437}}th,td{{padding:9px;border:1px solid #bbb5a7;vertical-align:top;text-align:left}}th{{position:sticky;top:0;background:#172437;color:#f4c83f}}tr:has(td:nth-child(4):first-letter){{}}
td:nth-child(1),td:nth-child(2){{white-space:nowrap}}td:nth-child(4){{font-weight:800}}tr:hover{{background:#fff8e8}}
</style></head><body><header><h1>Technological Skill parity audit</h1><p>Conservative checklist: uncertain shared passages remain open until a stateful playthrough proves them inapplicable.</p></header>
<main><div class='summary'><b>{counts.get('implemented',0)} represented</b><b>{counts.get('missing / review',0)} missing or awaiting applicability review</b><b>{len(rows)} branch/candidate rows</b></div>
<table><thead><tr><th>Passage</th><th>Targets</th><th>Tech applicability</th><th>Status</th><th>Game scene</th><th>Source preview</th></tr></thead><tbody>{table}</tbody></table></main></body></html>"""
(OUT / "tech-parity.html").write_text(page)
print(json.dumps({"rows":len(rows), **counts}, indent=2))

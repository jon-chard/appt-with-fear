#!/usr/bin/env python3
"""Build a conservative, power-filtered Energy Blast parity checklist."""
import csv, html, json
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "reports/route-audit"
PASSAGES = json.loads((ROOT / "spec/passages.json").read_text())
ROUTES = json.loads((OUT / "route-data.json").read_text())
AUDIT = json.loads((ROOT / "reports/route-audit/remaining-powers-reachability.json").read_text())
CONTRACT = json.loads((ROOT / "spec/game-book-contract.json").read_text())

adjacency = {}
for edge in ROUTES["edges"]:
    adjacency.setdefault(edge["source"], set()).add(edge["target"])

# Printed power gates follow the Energy Blast outcome. Optional ordinary
# actions explicitly retained by the passage remain alongside the power route.
ENERGY_GATES = {
    24:{344}, 29:{203}, 36:{73}, 57:{400,258}, 62:{304}, 72:{180},
    82:{31,193}, 85:{352}, 95:{18},
    97:{307}, 121:{57}, 128:{243}, 129:{12}, 144:{339}, 147:{14},
    171:{371}, 180:{123,255}, 191:{149}, 208:{392}, 242:{363,319},
    252:{6}, 278:{124}, 284:{306}, 306:{237}, 320:{150,25},
    343:{204}, 355:{283}, 382:{320}, 410:{141,176}, 430:{330},
}

reachable_book = {1}
queue = deque([1])
while queue:
    source = queue.popleft()
    for target in ENERGY_GATES.get(source, adjacency.get(source, set())):
        if 1 <= target <= 440 and target not in reachable_book:
            reachable_book.add(target); queue.append(target)

reachable_game = {
    row["source"] for row in AUDIT["results"]["energy"]["screens"]
    if isinstance(row.get("source"), int)
}
contracted = set()
for scenario in CONTRACT["scenarios"]:
    if scenario.get("state", {}).get("power") == "energy":
        contracted.update(scenario.get("sourcePassages", []))

ENGINE_COVERED = {
    1:"animated opening decision", 3:"Chainsaw Bronski combat", 31:"Radiation Dog wound table",
    33:"Sidney Knox combat",
    54:"Audubon Park Luck test", 82:"escaped Radiation Dog combat sequence",
    95:"fourth shark wound loss", 132:"escaped Radiation Dog count outcome",
    141:"Susan telephone calculation", 149:"linear costume outcome", 150:"Energy Bolt aim test",
    153:"missed Smoke Energy Bolt outcome",
    159:"Circuit Jammer combat", 166:"pickpocket combat", 193:"return-to-laboratory dog count branch",
    170:"high-powered Mummy combat rule", 176:"Tormentor Skill test",
    180:"Energy Bolt aim test", 191:"costume power gate", 200:"missed Fire Bolt consequence",
    204:"reflected Knox Bolt consequence", 237:"Radiation Dog count roll",
    261:"successive low-powered Bolts", 267:"linear limousine rescue outcome", 275:"second vault Bolt",
    283:"first Fire Warrior Bolt", 294:"Ripper Shark combat",
    306:"laboratory-only Bolt restriction", 320:"Poisoner Bolt risk",
    330:"failed aircraft Bolt", 344:"automatic yard Bolt",
    352:"two-Bolt Reincarnation rule", 363:"Devastator Bolt", 373:"Reincarnation hand-to-hand combat",
    375:"Radiation Dog Luck consequence",
    371:"Daddy Rich surrender", 392:"Macro Brain terminal defeat",
    400:"assassin Bolt outcome", 430:"departing jet power gate", 440:"victory reward",
}

# These passages appear in a naive graph spider, but their printed clue or
# power gates cannot be satisfied by an Energy Blast character.
ENERGY_EXCLUDED = {
    2:"Super Strength Mummy evidence", 16:"Mantrapper diary; clue unavailable to Energy Blast",
    35:"Super Strength Tormentor clue", 61:"non-Energy Mummy route", 78:"non-Energy Dr Macabre combat",
    92:"ETS Ringmaster outcome", 109:"Super Strength Mummy combat",
    131:"non-Energy Fountain Creature outcome", 137:"Super Strength limousine rescue",
    163:"non-Energy Fountain Creature route", 171:"Daddy Rich address clue unavailable",
    198:"Super Strength Scarlet Prankster route", 205:"ETS limousine rescue",
    238:"Brain Child clue unavailable", 246:"Psi bakery mind-reading", 248:"Scarlet residence clue unavailable",
    271:"ETS Sensor Scanner", 272:"non-Energy Fountain Creature route",
    315:"non-Energy Fountain Creature combat", 321:"Psi lion-tamer route",
    326:"non-Energy Fountain Creature route", 329:"ETS decoding computer",
    333:"Super Strength Scarlet Prankster clue", 379:"Super Strength army flight",
    391:"Mantrapper clue unavailable", 396:"Mantrapper clue unavailable",
    404:"non-Energy Fountain Creature route",
}

rows = []
for number in sorted(reachable_book):
    passage = PASSAGES[str(number)]
    targets = sorted(ENERGY_GATES.get(number, adjacency.get(number, set())))
    features = passage.get("features", [])
    if len(targets) < 2 and not features and not passage.get("terminal") and number not in ENGINE_COVERED:
        continue
    if number in ENERGY_EXCLUDED:
        status, representation = "not Energy route", ENERGY_EXCLUDED[number]
    elif number in reachable_game:
        status, representation = "implemented", "reachable passage-backed screen"
    elif number in contracted:
        status, representation = "implemented", "exact Energy choice contract"
    elif number in ENGINE_COVERED:
        status, representation = "implemented", ENGINE_COVERED[number]
    else:
        status, representation = "missing / review", ""
    rows.append({
        "passage": number,
        "targets": ", ".join(map(str, targets)) or "terminal / rule outcome",
        "features": ", ".join(features),
        "status": status,
        "representation": representation,
        "source_preview": " ".join(passage["text"].split())[:240],
    })

with (OUT / "energy-parity.csv").open("w", newline="", encoding="utf-8") as handle:
    writer = csv.DictWriter(handle, fieldnames=rows[0].keys())
    writer.writeheader(); writer.writerows(rows)

counts = {status: sum(row["status"] == status for row in rows) for status in {row["status"] for row in rows}}
table = "".join("<tr>" + "".join(f"<td>{html.escape(str(row[key]))}</td>" for key in row) + "</tr>" for row in rows)
page = f"""<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'>
<title>Energy Blast parity audit</title><style>body{{font:14px system-ui;margin:0;background:#101722;color:#eee}}header{{padding:30px 4vw;background:#172437;border-bottom:4px solid #f4c83f}}main{{padding:24px 3vw}}.summary{{display:flex;gap:12px;margin:16px 0}}.summary b{{background:#f4c83f;color:#172437;padding:9px 12px}}table{{border-collapse:collapse;width:100%;background:#f4eedf;color:#172437}}th,td{{padding:9px;border:1px solid #bbb5a7;vertical-align:top;text-align:left}}th{{position:sticky;top:0;background:#172437;color:#f4c83f}}td:nth-child(4){{font-weight:800}}</style></head>
<body><header><h1>Energy Blast parity audit</h1><p>Power-filtered book reachability plus exhaustive game-state traversal. Uncertain passages remain open rather than being assumed covered.</p></header><main><div class='summary'><b>{counts.get('implemented',0)} implemented</b><b>{counts.get('not Energy route',0)} excluded by clue/power gate</b><b>{counts.get('missing / review',0)} unresolved</b><b>{len(rows)} candidate passages</b></div><table><thead><tr>{''.join(f'<th>{html.escape(k.replace("_", " ").title())}</th>' for k in rows[0])}</tr></thead><tbody>{table}</tbody></table></main></body></html>"""
(OUT / "energy-parity.html").write_text(page, encoding="utf-8")
print(json.dumps({"book_reachable": len(reachable_book), "rows": len(rows), **counts}, indent=2))

#!/usr/bin/env python3
"""Build a conservative, power-filtered Psi-Powers parity checklist."""
import csv, html, json
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "reports/route-audit"
PASSAGES = json.loads((ROOT / "spec/passages.json").read_text())
ROUTES = json.loads((ROOT / "reports/route-audit/route-data.json").read_text())
AUDIT = json.loads((ROOT / "reports/route-audit/remaining-powers-reachability.json").read_text())
CONTRACT = json.loads((ROOT / "spec/game-book-contract.json").read_text())

adjacency = {}
for edge in ROUTES["edges"]:
    adjacency.setdefault(edge["source"], set()).add(edge["target"])

# At printed power gates, follow the Psi outcome (plus any ordinary option the
# passage explicitly leaves available). Both clue states are retained at 410.
PSI_GATES = {
    24:{209,232}, 29:{28}, 30:{368}, 41:{246}, 46:{220}, 51:{285},
    62:{282}, 72:{146}, 85:{422}, 97:{389}, 98:{410}, 114:{384},
    115:{220}, 121:{177}, 128:{243}, 129:{52}, 135:{240}, 144:{339},
    147:{188}, 174:{143}, 191:{9}, 192:{262,319}, 195:{348},
    201:{326}, 208:{274}, 242:{192,319}, 252:{59}, 278:{413}, 290:{368},
    284:{105}, 310:{321}, 313:{173}, 342:{58}, 343:{419}, 355:{178},
    366:{267}, 382:{81}, 394:{220}, 410:{141,216}, 423:{86},
}

reachable_book = {1}
queue = deque([1])
while queue:
    source = queue.popleft()
    for target in PSI_GATES.get(source, adjacency.get(source, set())):
        if 1 <= target <= 440 and target not in reachable_book:
            reachable_book.add(target)
            queue.append(target)

reachable_game = {
    row["source"] for row in AUDIT["results"]["psi"]["screens"]
    if isinstance(row.get("source"), int)
}
contracted = set()
for scenario in CONTRACT["scenarios"]:
    if scenario.get("state", {}).get("power") == "psi":
        contracted.update(scenario.get("sourcePassages", []))

# Engine-rendered puzzles, combats and shared transitions do not all have a
# standalone SCENES entry. They remain explicit here rather than disappearing
# from the checklist.
ENGINE_COVERED = {
    1:"animated opening decision", 3:"Chainsaw Bronski combat", 31:"Radiation Dog wound table",
    33:"physical Sidney Knox combat", 54:"Audubon Park Luck test", 86:"packet-to-work transition",
    95:"fourth shark wound loss", 98:"bank departure alert", 105:"Psi dog-control Luck test",
    120:"remaining Radiation Dog sequence", 141:"Susan telephone calculation", 144:"non-ETS laboratory gate",
    147:"Psi pawnbroker gate", 159:"Circuit Jammer combat", 166:"pickpocket combat",
    176:"Tormentor Skill test", 191:"Psi crowd gate", 208:"Macro Brain Psi defeat",
    262:"Devastator combat", 263:"civilian/costume crowd choice", 282:"two-round Android combat",
    292:"F.E.A.R. ultimatum", 294:"Ripper Shark combat", 305:"post-crowd destinations",
    396:"Mantrapper roof-entry combat",
    335:"Android poison death", 342:"Psi army-base gate", 373:"Reincarnation combat",
    413:"Tiger Cat combat", 440:"victory and Hero reward",
}

rows = []
for number in sorted(reachable_book):
    passage = PASSAGES[str(number)]
    targets = sorted(PSI_GATES.get(number, adjacency.get(number, set())))
    features = passage.get("features", [])
    if len(targets) < 2 and not features and not passage.get("terminal") and number not in ENGINE_COVERED:
        continue
    if number in reachable_game:
        status, representation = "implemented", "reachable passage-backed screen"
    elif number in contracted:
        status, representation = "implemented", "exact Psi choice contract"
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

with (OUT / "psi-parity.csv").open("w", newline="", encoding="utf-8") as handle:
    writer = csv.DictWriter(handle, fieldnames=rows[0].keys())
    writer.writeheader(); writer.writerows(rows)

counts = {status: sum(row["status"] == status for row in rows) for status in {row["status"] for row in rows}}
table = "".join("<tr>" + "".join(f"<td>{html.escape(str(row[key]))}</td>" for key in row) + "</tr>" for row in rows)
page = f"""<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'>
<title>Psi-Powers parity audit</title><style>body{{font:14px system-ui;margin:0;background:#101722;color:#eee}}header{{padding:30px 4vw;background:#172437;border-bottom:4px solid #f4c83f}}main{{padding:24px 3vw}}.summary{{display:flex;gap:12px;margin:16px 0}}.summary b{{background:#f4c83f;color:#172437;padding:9px 12px}}table{{border-collapse:collapse;width:100%;background:#f4eedf;color:#172437}}th,td{{padding:9px;border:1px solid #bbb5a7;vertical-align:top;text-align:left}}th{{position:sticky;top:0;background:#172437;color:#f4c83f}}td:nth-child(4){{font-weight:800}}</style></head>
<body><header><h1>Psi-Powers parity audit</h1><p>Power-filtered book reachability plus exhaustive game-state traversal. Uncertain passages remain open rather than being assumed covered.</p></header><main><div class='summary'><b>{counts.get('implemented',0)} implemented</b><b>{counts.get('missing / review',0)} unresolved</b><b>{len(rows)} candidate passages</b></div><table><thead><tr>{''.join(f'<th>{html.escape(k.replace("_"," ").title())}</th>' for k in rows[0])}</tr></thead><tbody>{table}</tbody></table></main></body></html>"""
(OUT / "psi-parity.html").write_text(page, encoding="utf-8")
print(json.dumps({"book_reachable": len(reachable_book), "rows": len(rows), **counts}, indent=2))

#!/usr/bin/env python3
"""Build the scene-by-scene Psi route parity audit."""

import csv
import html
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "reports/route-audit"

ROWS = [
    {
        "game_scene": "Power selection / initial intelligence",
        "book_passages": "Rules pp. 20-21; 222 + one of 280/152/108",
        "verdict": "faithful",
        "book_route": "Psi begins with the Tiger Cat clue, then the player chooses one additional clue: villain identities, Brain Child, or Daddy Rich.",
        "game_route": "Psi begins with the Tiger Cat clue and the player chooses one additional lead before Clark Street.",
        "required_change": "None."
    },
    {
        "game_scene": "Clark Street cinematic opening",
        "book_passages": "1",
        "verdict": "faithful",
        "book_route": "Morning walk, police car, newspaper vendor, street argument, and four opening choices.",
        "game_route": "The three animated opening panels preserve the same setup.",
        "required_change": "None beyond normal dialogue polish."
    },
    {
        "game_scene": "Opening decision",
        "book_passages": "1",
        "verdict": "faithful",
        "book_route": "Intervene in the argument, follow the police car, buy a newspaper, or go to work.",
        "game_route": "All four choices are present for Psi.",
        "required_change": "Keep the four branches distinct after selection."
    },
    {
        "game_scene": "psi-crowd",
        "book_passages": "263 -> 191 -> 9",
        "verdict": "faithful",
        "book_route": "Changing costume and using Psi calms the crowd and reveals the man's gold watch and an image of a pawnbroker beside a diner.",
        "game_route": "The scene charges 2 Stamina, awards no unsupported Hero Point, and retains the park, newspaper, and work continuations.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-park-side",
        "book_passages": "289 -> 104/434; or 165 -> 36/54/181",
        "verdict": "faithful",
        "book_route": "The player chooses civilian or costumed investigation, then may inspect the body, briefcase, bushes, question an officer, or leave.",
        "game_route": "The civilian/costume entry, body, briefcase, bushes, officer and leave choices are restored without an invented psychic trace.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-paper-side",
        "book_passages": "228 -> 112/386",
        "verdict": "faithful",
        "book_route": "The newspaper reports the Cleveland Bank raid; the player may investigate the bank or read the personal column, then go to the bank or work.",
        "game_route": "The shared newspaper, personal-column, bank and Psi office branches are used.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-office-side",
        "book_passages": "341 -> 23 -> 366 -> 267",
        "verdict": "faithful",
        "book_route": "Psi gives no special rescue. The Silver Crusader assists the fire crew and earns 1 Hero Point after the doors are cut open.",
        "game_route": "The costume, wait and fire-crew rescue decisions use the ordinary book outcomes.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-hub",
        "book_passages": "none",
        "verdict": "removed",
        "book_route": "Events are connected by day changes, Crimewatch calls, work, travel, and earlier decisions.",
        "game_route": "The hub renderer and every live route into it have been removed; old saves on the hub are migrated.",
        "required_change": "None. Continue expanding the chronological transitions in later phases."
    },
    {
        "game_scene": "psi-dairy",
        "book_passages": "438 -> 369 -> 278",
        "verdict": "faithful",
        "book_route": "The player first chooses Radd Square or Cowfield Dairy, then at the dairy chooses Chainsaw Bronski or helping the stray cat before the Tiger Cat reveal.",
        "game_route": "Both distinct morning gates are preserved, followed by the Bronski/cat choice and transformation.",
        "required_change": "None."
    },
    {
        "game_scene": "Tiger Cat fight and clue",
        "book_passages": "278 -> 413 -> 217 -> 124",
        "verdict": "faithful",
        "book_route": "A normal fight leads to the psychic 5th Avenue clue, 2 Hero Points, 1 Luck, and the Mantrapper metal-slug clue.",
        "game_route": "The fight, Psi cost, 5th Avenue thought, Hero reward, Luck reward, Mantrapper clue and return-to-work sequence are present.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-bakery",
        "book_passages": "202 -> 41",
        "verdict": "faithful",
        "book_route": "After witnessing Drew Swain's kidnapping, the player may follow the van, question the bakery, or ignore the incident; Psi may then read the staff.",
        "game_route": "The kidnapping, van pursuit, bakery questioning and ignore choices are present in chronological order.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-bakery-read",
        "book_passages": "246 -> 331/428",
        "verdict": "faithful",
        "book_route": "Reading the delivery boy reveals 209th Street and F.E.A.R.; the player then chooses whether to search outside or pass the van details to police.",
        "game_route": "The thought costs 2 Stamina, records 209th Street, and leads to the outside-search/police choice and conditional Mantrapper route.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-murdock",
        "book_passages": "215 -> 343 -> 419",
        "verdict": "faithful",
        "book_route": "At Murdock Labs the player chooses the reactor or test laboratories; prior Knox intelligence can provide an observation-tower shortcut. At the reactor, Psi begins mental combat and may break off to fight physically.",
        "game_route": "Reactor/test-lab search, the Knox-clue shortcut, mental combat, and the break-to-physical option are all implemented.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-knox-win",
        "book_passages": "358",
        "verdict": "faithful",
        "book_route": "The hero forces Knox to repair the cooling system, earns 2 Hero Points, and receives the Circuit Jammer.",
        "game_route": "All three outcomes are present.",
        "required_change": "Keep, while ensuring Skill losses from mental combat remain permanent."
    },
    {
        "game_scene": "After Murdock",
        "book_passages": "125 -> 412/97 and later chronology",
        "verdict": "faithful adaptation",
        "book_route": "Leaving Murdock opens the Poisoner/police and Stanley Pool branches before the story eventually reaches meeting day.",
        "game_route": "The Poisoner and Stanley Pool choices, later calls, time costs and consequences now precede meeting day.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-meetingday",
        "book_passages": "311 -> 349/70/290",
        "verdict": "faithful",
        "book_route": "Crimewatch announces that the meeting is today; the player must choose airport, town, or waterfront even if the clues are incomplete.",
        "game_route": "Meeting day occurs chronologically and always offers airport, town and waterfront, including incomplete-evidence failures.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-location",
        "book_passages": "70 -> 50 -> 214",
        "verdict": "faithful adaptation",
        "book_route": "5th Avenue and 209th Street combine arithmetically to reach the diner/pawnbroker junction.",
        "game_route": "The arithmetic passage-number puzzle becomes an in-world evidence choice using the same three clues.",
        "required_change": "Keep, but show it only when the clues have genuinely been collected."
    },
    {
        "game_scene": "psi-pawnbroker",
        "book_passages": "214 -> 147 -> 188",
        "verdict": "faithful adaptation",
        "book_route": "At the diner/pawnbroker junction, the pawnbroker faints and Psi catches the image of a hidden trapdoor.",
        "game_route": "The junction offers both the diner decoy and the pawnbroker; the psychic reveal costs 2 Stamina.",
        "required_change": "None."
    },
    {
        "game_scene": "psi-trapdoor",
        "book_passages": "188 -> 298",
        "verdict": "faithful",
        "book_route": "The hidden trapdoor leads directly to voices behind the meeting-room door.",
        "game_route": "The same transition is present without an unnecessary password.",
        "required_change": "None."
    },
    {
        "game_scene": "F.E.A.R. meeting",
        "book_passages": "298",
        "verdict": "faithful",
        "book_route": "The six agents and Vladimir Utoshski confront the Silver Crusader; the Circuit Jammer determines the viable fight.",
        "game_route": "The chamber, reveal, and Jammer choice are preserved.",
        "required_change": "None; the no-Jammer three-round defeat branch is present."
    },
    {
        "game_scene": "Circuit Jammer fight and victory",
        "book_passages": "159 -> 440",
        "verdict": "faithful",
        "book_route": "The Jammer reduces the Titanium Cyborg to Skill 9/Stamina 10; victory earns 10 Hero Points.",
        "game_route": "The same stats, outcome, surrender, and reward are implemented.",
        "required_change": "None."
    },
    {
        "game_scene": "Psi resource rule",
        "book_passages": "Rules p. 20; uses including 9 and 246",
        "verdict": "faithful",
        "book_route": "Every use of Psi-Powers costs 2 Stamina.",
        "game_route": "Every implemented psychic influence, reading, insight, and mental attack now costs 2 physical Stamina; Knox's mental resolve remains a separate combat pool.",
        "required_change": "Keep the same cost hook when new Psi scenes are added."
    },
]

OUT.mkdir(parents=True, exist_ok=True)
fields = ["game_scene", "book_passages", "verdict", "book_route", "game_route", "required_change"]
with (OUT / "psi-parity.csv").open("w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    writer.writerows(ROWS)

counts = {}
for row in ROWS:
    counts[row["verdict"]] = counts.get(row["verdict"], 0) + 1

def esc(value):
    return html.escape(str(value))

table = "".join(
    "<tr class='v-" + esc(row["verdict"].split()[0].replace("/", "-")) + "'>" +
    "".join(f"<td>{esc(row[field])}</td>" for field in fields) + "</tr>"
    for row in ROWS
)
summary = "".join(f"<b>{count} {esc(status)}</b>" for status, count in counts.items())

page = f"""<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width'>
<title>Psi-Powers route parity audit</title><style>
:root{{--ink:#172437;--paper:#f4eedf;--gold:#f4c83f;--red:#c94b42;--green:#527b72}}
*{{box-sizing:border-box}}body{{font:14px system-ui;margin:0;background:#101722;color:#e9e4d6}}
header{{padding:32px 4vw;background:#172437;border-bottom:4px solid var(--gold)}}h1{{margin:0 0 8px;font-size:clamp(30px,5vw,58px)}}
header p{{max-width:900px;font-size:16px;line-height:1.5}}main{{padding:24px 3vw 60px}}.findings{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px}}
.finding{{background:#202f43;border-left:5px solid var(--gold);padding:16px;line-height:1.5}}.summary{{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}}
.summary b{{background:var(--gold);color:var(--ink);padding:9px 12px}}.table-wrap{{overflow:auto;border:2px solid var(--ink)}}
table{{border-collapse:collapse;width:100%;min-width:1300px;background:var(--paper);color:var(--ink)}}th,td{{padding:10px;border:1px solid #bbb5a7;vertical-align:top;text-align:left;line-height:1.42}}
th{{position:sticky;top:0;background:var(--ink);color:var(--gold)}}td:nth-child(1){{font-weight:800;min-width:170px}}td:nth-child(2){{white-space:nowrap}}td:nth-child(3){{font-weight:900;text-transform:uppercase;min-width:120px}}
.v-faithful td:nth-child(3){{color:var(--green)}}.v-partial td:nth-child(3){{color:#9a6b00}}.v-inaccurate td:nth-child(3),.v-invented td:nth-child(3),.v-missing td:nth-child(3){{color:var(--red)}}
tr:hover{{background:#fff9e9}}@media(max-width:800px){{.findings{{grid-template-columns:1fr}}}}
</style></head><body><header><h1>Psi-Powers route parity audit</h1><p>Scene-by-scene comparison of the current comic game with the extracted and visually checked book route. Passage numbers are audit metadata only and remain hidden from players.</p></header>
<main><section class='findings'><div class='finding'><b>Setup repaired</b><br>Psi begins with clue 222 plus one chosen clue, using the book's terminology.</div><div class='finding'><b>Chronology restored</b><br>The free-roaming Psi hub is gone; the two distinct morning gates and Cowfield sequence are preserved.</div><div class='finding'><b>Core rule repaired</b><br>Every currently implemented psychic use costs 2 Stamina.</div></section>
<div class='summary'>{summary}<b>{len(ROWS)} audited game components</b></div><div class='table-wrap'><table><thead><tr>{''.join(f'<th>{esc(f.replace("_", " ").title())}</th>' for f in fields)}</tr></thead><tbody>{table}</tbody></table></div></main></body></html>"""
(OUT / "psi-parity.html").write_text(page, encoding="utf-8")
print({"rows": len(ROWS), "counts": counts})

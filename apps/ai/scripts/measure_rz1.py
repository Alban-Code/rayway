"""Replay the RZ1 zone moves of every SIM log and compare with the readable Snapshots.

Run from apps/ai: python scripts/measure_rz1.py [-v]

RZ1 move line: RZ1|seq|player|code|from_zone|from_idx|to_zone|to_idx|f1..f5
Zone ids proven against Snapshots: 1=Hand, 2=Board, 3=Life, 6=Trash. 7=Stage is deduced.
Deck (0) and DON!! (4, 5) are not tracked: we only know their size, not their content.
"""

import re
import sys
from collections import Counter
from pathlib import Path

LOGS = Path(__file__).resolve().parent.parent / "data" / "sim_logs"
TRACKED = {1: "Hand", 2: "Board", 3: "Life", 6: "Trash", 7: "Stage"}
LEADER = re.compile(r"^\[(.+?)\] Leader is ")
SNAPSHOT = re.compile(r"^\[(.+?)\] (Hand|Board|Trash|Life): (?:\[(.*)\]|(\d+))\s*$")
TAGS = re.compile(r"<[^>]*>")

verbose = "-v" in sys.argv
stats = Counter()  # counters printed at the end
first_problems: list[str] = []


def note(problem: str) -> None:
    if len(first_problems) < 15:
        first_problems.append(problem)


def apply_move(zones: dict, move: tuple, where: str) -> None:
    player, code, from_zone, from_idx, to_zone, to_idx = move
    if from_zone in TRACKED:
        source = zones[player][from_zone]
        if from_idx < len(source) and source[from_idx] == code:
            source.pop(from_idx)
        elif code in source:  # idx is off: fall back on the first copy of that code
            stats["remove: idx mismatch"] += 1
            note(f"{where} remove {code} from zone {from_zone} idx {from_idx}, list={source}")
            source.remove(code)
        else:
            stats["remove: card not in zone"] += 1
            note(f"{where} {code} not in zone {from_zone} (idx {from_idx}), list={source}")
    if to_zone in TRACKED:
        target = zones[player][to_zone]
        if to_idx > len(target):
            stats["insert: idx beyond end"] += 1
            note(f"{where} insert {code} in zone {to_zone} idx {to_idx}, size={len(target)}")
        target.insert(to_idx, code)


def compare(zones: dict, player: str, name: str, content: list[str] | int, where: str) -> None:
    zone_id = {v: k for k, v in TRACKED.items()}[name]
    mine = zones[player][zone_id]
    stats[f"{name}: compared"] += 1
    if isinstance(content, int):  # Life is a count in the Snapshot
        if len(mine) == content:
            stats[f"{name}: ok"] += 1
        else:
            note(f"{where} Life count rz1={len(mine)} snapshot={content}")
        return
    if sorted(mine) == sorted(content):
        stats[f"{name}: same cards"] += 1
        if mine == content:
            stats[f"{name}: same order"] += 1
    else:
        stats[f"{name}: DIFFERENT"] += 1
        note(f"{where} {name} rz1={mine} snapshot={content}")


def measure(path: Path) -> None:
    names: dict[str, str] = {}  # player name -> RZ1 player number
    zones: dict[str, dict[int, list[str]]] = {
        "1": {z: [] for z in TRACKED},
        "2": {z: [] for z in TRACKED},
    }
    saw_rz1 = False
    has_ply = False
    leaders: list[str] = []  # fallback when the log has no PLY line
    for number, raw in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        where = f"{path.name}:{number}"
        if raw.startswith("RZ1|"):
            fields = raw.split("|")
            if fields[1] == "PLY":
                names[fields[3]] = fields[2]
                has_ply = True
            elif fields[1].isdigit() and len(fields) == 13:
                saw_rz1 = True
                move = (fields[2], fields[3], int(fields[4]), int(fields[5]), int(fields[6]), int(fields[7]))
                apply_move(zones, move, where)
            continue
        leader = LEADER.match(TAGS.sub("", raw))  # keep the zero-width char, like the Snapshot names
        if leader:
            leaders.append(leader.group(1))
        match = SNAPSHOT.match(TAGS.sub("", raw))
        if not has_ply and len(leaders) == 2 and not names:
            # No PLY line: player 1 = the 2nd "Leader is" (true for all 60 logs that have PLY).
            names = {leaders[1]: "1", leaders[0]: "2"}
        if not match or match.group(1) not in names or not saw_rz1:
            continue
        player, zone = names[match.group(1)], match.group(2)
        if match.group(4) is not None:
            content: list[str] | int = int(match.group(4))
        else:
            content = match.group(3).split(",") if match.group(3) else []
        compare(zones, player, zone, content, where)
    if saw_rz1 and not has_ply:
        stats["logs using the Leader-is fallback"] += 1
    stats["logs with RZ1" if saw_rz1 else "logs WITHOUT RZ1"] += 1


for log in sorted(LOGS.glob("*.log")):
    measure(log)

for key in sorted(stats):
    print(f"{key:28} {stats[key]}")
if first_problems:
    print("\nFirst problems:")
    print("\n".join(first_problems))

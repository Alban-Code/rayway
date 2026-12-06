# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What the project is

Python 3.13 package `rayway_ai` (setuptools, pytest). Not an npm workspace. Two independent parts:

```
src/rayway_ai/sim/      parses SIM game logs (data/sim_logs/*.log) into typed Events
src/rayway_ai/engine/   replay() folds Events into a Timeline of immutable GameStates
src/rayway_ai/llm/      card coach: local Ollama model with get_card / search_cards tools
src/rayway_ai/cards/    SQL access to the API's database
scripts/                measure_*.py (engine checks), try_*.py (manual experiments)
```

## Why it works the way it does

- **Snapshots are checks, not inputs.** `LifeCount` and `ZoneSnapshot` events are compared to the replayed state and each mismatch becomes a `Divergence` (`engine/snapshots.py`). They are never applied as truth.
- **RZ1 lines exist because readable lines are ambiguous.** Two copies of one card code (a Stage and a trashed copy) look identical in text. RZ1 lines give exact zone and index per movement. Only zones 1 (Hand), 2 (Board), 3 (Life) and 6 (Trash) are proven against Snapshots. The other zone ids are deductions.

## How Claude should operate within it

```bash
pip install -e ".[dev]"
pytest
pytest tests/engine/test_replay.py -k "nom"
python scripts/measure_engine.py [log]   # engine vs Snapshot divergences
python scripts/measure_rz1.py            # RZ1 replay vs Snapshots
```

- Read `docs/rz1-format.md` before touching the parser or the engine.
- Do not build on an unproven zone id. Check it against Snapshots with `measure_rz1.py` first.
- Needs `DATABASE_URL` (same database as the API) and `OLLAMA_URL` in the environment, loaded with `python-dotenv`.

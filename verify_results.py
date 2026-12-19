"""Check the published snapshot using Python 3.10+."""
import json
from pathlib import Path

data = json.loads(Path("dist/0.json").read_text(encoding="utf-8-sig"))

ver, lec = (data["R"][driver] for driver in ("1", "16"))
gap = lec[1] - ver[1]
sectors = [b - a for a, b in zip(ver[2], lec[2], strict=True)]
assert len(sectors) == 3 and abs(sum(sectors) - gap) < .002
assert round(gap, 3) == 1.481 and round(max(sectors), 3) == .750
for i, delta in enumerate(sectors, 1):
    print(f"S{i}: {delta:.3f} s ({delta/gap:.1%} of total gap)")

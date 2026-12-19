"""Check the archived sample counts and recompute latencies in milliseconds."""
import csv
import math
import sqlite3
from collections import defaultdict
from pathlib import Path
from statistics import median

root = Path(__file__).parent
groups = defaultdict(list)
with (root / "samples.csv").open(encoding="utf8", newline="") as stream:
    for row in csv.DictReader(stream):
        key = (row["operation"], row["variant"])
        groups[key].append(int(row["elapsed_ns"]) / 1_000_000)
assert len(groups) == 9
for (operation, variant), values in sorted(groups.items()):
    assert len(values) == (90 if operation == "READ" else 120)
    p95 = sorted(values)[math.ceil(len(values) * 0.95) - 1]
    print(operation, variant, len(values), f"{median(values):.2f}", f"{p95:.2f}")

with (root / "mixed-pairs.csv").open(encoding="utf8", newline="") as stream:
    pairs = list(csv.DictReader(stream))
assert len(pairs) == 22
for row in pairs:
    assert int(row["operations"]) == int(row["reads"]) + int(row["writes"])
    assert int(row["C_faster_pairs"]) <= int(row["pairs"]) == 3

# Exercise the SQL ordering and sparse results without touching a Django database.
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE history (query TEXT, count INTEGER)")
sql = "SELECT query, SUM(count) AS n FROM history GROUP BY query ORDER BY n DESC, query LIMIT 5"
assert db.execute(sql).fetchall() == []
db.executemany("INSERT INTO history VALUES (?, ?)", [("b", 2), ("a", 1), ("a", 1)])
assert db.execute(sql).fetchall() == [("a", 2), ("b", 2)]
db.executemany("INSERT INTO history VALUES (?, 1)", [(x,) for x in "fedc"])
expected = [("a", 2), ("b", 2), ("c", 1), ("d", 1), ("e", 1)]
assert db.execute(sql).fetchall() == expected
db.execute("CREATE INDEX study_query_count ON history (query, count)")
assert db.execute(sql).fetchall() == expected
db.close()

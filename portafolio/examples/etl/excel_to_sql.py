"""Run with Python 3 and openpyxl. Use the sample workbook only."""
from pathlib import Path
import sqlite3

from openpyxl import load_workbook

root = Path(__file__).resolve().parents[2]
book = load_workbook(root / "public/ejemplos/ventas.xlsx", read_only=True, data_only=True)
rows = iter(book["Ventas"].values)
sql = (root / "api/Studio/etl.sql").read_text(encoding="utf-8")
source, operations = sql.split("-- [transform]")
with sqlite3.connect(":memory:") as db:
    db.executescript(source.split("INSERT INTO staging")[0])
    cursor = db.execute("SELECT * FROM staging LIMIT 0")
    if next(rows) != tuple(field[0] for field in cursor.description):
        raise ValueError("Unexpected column order")
    db.executemany("INSERT INTO staging VALUES (?,?,?,?,?,?)", rows)
    book.close()
    load, audit = operations.split("-- [audit]")
    db.executescript(load.replace("$alternate", "0"))
    print(db.execute("SELECT count(*), sum(cents) FROM fact_sales").fetchone())
    print(db.execute("SELECT status, count(*) FROM decisions GROUP BY status").fetchall())
    for row in db.execute(audit):
        print(row)

"""Hadoop Streaming. El primer tabulador separa clave y valor."""
import json
import sys
from itertools import groupby


def map_events(lines):
    for line in lines:
        try:
            row = json.loads(line)
            region, day = row["region"], row["day"]
            if region not in ("N", "S") or type(day) is not int or not 1 <= day <= 31:
                raise ValueError
            amount, event = row["cents"], row["event"]
            if type(amount) is not int or type(event) is not int or event < 1:
                raise ValueError
        except (TypeError, ValueError, KeyError):
            print("reporter:counter:Quality,Rejected,1", file=sys.stderr)
            continue
        yield f"{region}:{day:02d}:{event}\t{amount}"


def reduce_events(lines):
    # Una clave por evento. Un importe contradictorio se aísla.
    for key, rows in groupby(lines, key=lambda s: s.split("\t")[0]):
        amounts = {int(row.split("\t")[1]) for row in rows}
        if len(amounts) != 1:
            print("reporter:counter:Quality,Conflict,1", file=sys.stderr)
            continue
        yield f"{key.rsplit(':', 1)[0]}\t{amounts.pop()}"


def totals(lines):
    for key, rows in groupby(lines, key=lambda s: s.split("\t")[0]):
        yield key + "\t" + str(sum(int(row.split("\t")[1]) for row in rows))


if __name__ == "__main__":
    if len(sys.argv) > 1:
        stage = {"map": map_events, "dedup": reduce_events, "total": totals}[sys.argv[1]]
        for result in stage(sys.stdin):
            print(result)
    else:
        from pathlib import Path
        with Path(__file__).with_name("events.jsonl").open(encoding="utf8") as source:
            mapped = sorted(map_events(source))
        unique = sorted(reduce_events(mapped))
        output = list(totals(unique))
        assert len(mapped) == 7 and len(unique) == 4
        assert output == ["N:01\t850", "N:02\t600", "S:01\t450"]
        print(*output, sep="\n")

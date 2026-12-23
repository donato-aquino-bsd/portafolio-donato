-- SQL Server | reproducible in a single session
SET NOCOUNT ON;
DECLARE @fact TABLE (sale int PRIMARY KEY, rev int, cents int);
DECLARE @stage TABLE (seq int PRIMARY KEY, sale int, rev int, sku char(2), qty int);
DECLARE @price TABLE (sku char(2) PRIMARY KEY, cents int);
INSERT @fact VALUES (101,1,1250),(102,3,3200);
INSERT @price VALUES ('A1',1250),('B2',3200);
INSERT @stage VALUES (1,101,1,'A1',1),(2,101,2,'A1',3),
                     (3,102,2,'B2',2),(4,103,1,'B2',1);

SET STATISTICS IO ON;
SET STATISTICS TIME ON;
;WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY sale ORDER BY rev DESC, seq DESC) AS rn
  FROM @stage
), valid AS (
  SELECT r.sale, r.rev, r.qty * p.cents AS cents
  FROM ranked AS r JOIN @price AS p ON p.sku = r.sku
  WHERE r.rn = 1 AND r.qty > 0
)
MERGE INTO @fact AS f
USING valid AS v ON f.sale = v.sale
WHEN MATCHED AND v.rev > f.rev THEN
  UPDATE SET rev = v.rev, cents = v.cents
WHEN NOT MATCHED BY TARGET THEN
  INSERT (sale,rev,cents) VALUES (v.sale,v.rev,v.cents)
OUTPUT $action, inserted.sale, deleted.cents, inserted.cents;
SET STATISTICS TIME OFF;
SET STATISTICS IO OFF;

-- 101 updated, 102 unchanged (older revision), 103 inserted.
SELECT sale,rev,cents FROM @fact ORDER BY sale;

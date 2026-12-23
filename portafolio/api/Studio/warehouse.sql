WITH dimension(code, tier, since, until) AS (
  VALUES ('A','Basic','2025-01-01','2026-02-01'),
         ('A','Plus','2026-02-01',NULL),
         ('B','Plus','2025-01-01',NULL),
         ('C','Basic','2026-02-01',NULL)
), sales(code, sold, amount) AS (
  VALUES ('A','2026-01-31',80),('A','2026-02-01',20),
         ('B','2026-02-01',70),('C','2026-02-03',40),('X','2026-02-03',10)
)
SELECT COALESCE(d.tier,'Unknown') AS tier,
       COUNT(*) AS orders, SUM(s.amount) AS amount
FROM sales s LEFT JOIN dimension d ON s.code=d.code AND
  CASE WHEN $alternate=1 THEN d.until IS NULL
       ELSE d.since<=s.sold AND (d.until IS NULL OR s.sold<d.until) END
GROUP BY COALESCE(d.tier,'Unknown') ORDER BY tier;

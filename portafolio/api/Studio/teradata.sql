-- Equivalente SQLite de QUALIFY con CTE.
WITH sales(region, product, receipt, rev, amount) AS (
  VALUES ('N',1,101,1,50),('N',1,101,2,90),('N',2,102,1,90),
         ('N',3,103,1,40),('S',2,104,1,70),('S',1,105,1,20)
), versions AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY receipt ORDER BY rev DESC) AS rn
  FROM sales
), ranked AS (
  SELECT region, product, SUM(amount) AS revenue,
         DENSE_RANK() OVER (PARTITION BY region ORDER BY SUM(amount) DESC) AS position
  FROM versions WHERE rn=1 GROUP BY region, product
)
SELECT region, product, revenue, position, share_pct
FROM (
  SELECT *, ROUND(100.0*revenue /
    NULLIF(SUM(revenue) OVER (PARTITION BY region),0), 2) AS share_pct
  FROM ranked
)
WHERE position<=1+$alternate
ORDER BY region, position, product;

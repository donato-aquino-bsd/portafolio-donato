-- Importe en centavos. Comparar eventos crudos y pagos vigentes.
WITH orders(id, region, due) AS (
  VALUES (1,'N',10000),(2,'N',7000),(3,'S',5000),(5,'S',4000)
), payments(seq, payment, order_id, revision, amount) AS (
  VALUES (1,10,1,1,9000),(2,10,1,2,10000),(3,10,1,2,10000),
         (4,11,2,1,3000),(5,12,2,1,1000),(6,13,3,1,5500)
), ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY payment ORDER BY revision DESC, seq DESC
  ) AS rn FROM payments
), ledger AS (
  SELECT o.id, o.region, o.due, COALESCE(SUM(r.amount),0) AS paid
  FROM orders o LEFT JOIN ranked r
    ON o.id=r.order_id AND ($alternate=1 OR r.rn=1)
  GROUP BY o.id, o.region, o.due
)
SELECT id, region, due, paid, due-paid AS balance,
       SUM(MAX(due-paid,0)) OVER (PARTITION BY region) AS region_due,
       CASE WHEN due>paid THEN 'COLLECT'
            WHEN due<paid THEN 'REVIEW' ELSE 'CLOSED' END AS action
FROM ledger ORDER BY id;

-- SQL Server. Ejecutar en una conexión nueva. Importes en centavos.
SET NOCOUNT ON;
DECLARE @start date='20260101', @end date='20260201';
CREATE TABLE #Orders(id int PRIMARY KEY, region char(1), created datetime2, due int);
INSERT #Orders VALUES (1,'N','20260102',10000),(2,'N','20260111',7000),
 (3,'S','20260131 23:59:59',5000),(4,'S','20260201',8000),(5,'S','20260128',4000);
CREATE TABLE #Events(seq int PRIMARY KEY, payment int, orderId int, revision int, amount int);
INSERT #Events VALUES (1,10,1,1,9000),(2,10,1,2,10000),(3,10,1,2,10000),
 (4,11,2,1,3000),(5,12,2,1,1000),(6,13,3,1,5500),(7,14,4,1,8000);
CREATE INDEX ix_payment ON #Events(payment,revision DESC,seq DESC) INCLUDE(orderId,amount);

-- 1. Pedidos en un periodo semiabierto, sin convertir la columna de fecha.
SELECT id,region,due FROM #Orders WHERE created>=@start AND created<@end ORDER BY id;

-- 2. Conservar la última versión de cada pago antes de sumar por pedido.
WITH Ranked AS (
 SELECT *,ROW_NUMBER() OVER(PARTITION BY payment ORDER BY revision DESC,seq DESC) AS rn
 FROM #Events
), Paid AS (
 SELECT orderId,SUM(CAST(amount AS bigint)) AS paid FROM Ranked WHERE rn=1 GROUP BY orderId
)
SELECT o.id,o.region,o.due,COALESCE(p.paid,0) AS paid,o.due-COALESCE(p.paid,0) AS balance
INTO #Ledger FROM #Orders o LEFT JOIN Paid p ON p.orderId=o.id
WHERE o.created>=@start AND o.created<@end;
SELECT *,CASE WHEN balance>0 THEN 'collect' WHEN balance<0 THEN 'review' ELSE 'closed' END AS actionCode
FROM #Ledger ORDER BY id;

-- 3. No compensar un exceso de pago con la deuda de otro pedido.
SELECT region, SUM(CASE WHEN balance>0 THEN balance ELSE 0 END) AS collectible,
 SUM(CASE WHEN balance<0 THEN -balance ELSE 0 END) AS excess
FROM #Ledger GROUP BY region ORDER BY region;
IF (SELECT COUNT(*) FROM #Ledger)<>4 OR EXISTS(
 SELECT id,balance FROM #Ledger EXCEPT SELECT * FROM (VALUES(1,0),(2,3000),(3,-500),(5,4000)) v(id,balance)
) THROW 51000,'Unexpected reconciliation',1;

-- 4. Contrastar la suma cruda con la conciliación, para medir el sesgo.
SELECT l.id,COALESCE(SUM(e.amount),0) AS raw_total,l.paid AS valid_total,
       COALESCE(SUM(e.amount),0)-l.paid AS overstatement
FROM #Ledger l LEFT JOIN #Events e ON e.orderId=l.id
GROUP BY l.id,l.paid ORDER BY l.id;

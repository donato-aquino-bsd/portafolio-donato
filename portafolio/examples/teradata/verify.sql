-- Control equivalente en SQL Server, reemplazando QUALIFY por CTE.
SET NOCOUNT ON;
WITH sales AS (
 SELECT * FROM (VALUES ('N',1,101,1,50),('N',1,101,2,90),('N',2,102,1,90),
 ('N',3,103,1,40),('S',2,104,1,70),('S',1,105,1,20)) v(region,product_id,receipt,revision_id,net_amount)
), versions AS (
 SELECT *,ROW_NUMBER() OVER(PARTITION BY receipt ORDER BY revision_id DESC) AS rn FROM sales
), ranked AS (
 SELECT region,product_id,SUM(net_amount) AS revenue,
 DENSE_RANK() OVER(PARTITION BY region ORDER BY SUM(net_amount) DESC) AS pos
 FROM versions WHERE rn=1 GROUP BY region,product_id
)
SELECT * INTO #Leaders FROM ranked WHERE pos=1;
SELECT * FROM #Leaders ORDER BY region,product_id;
IF (SELECT COUNT(*) FROM #Leaders)<>3 OR EXISTS(
 SELECT * FROM (VALUES ('N',1,90,1),('N',2,90,1),('S',2,70,1)) v(region,id,amount,pos)
 EXCEPT SELECT * FROM #Leaders) THROW 51005,'Rank failed',1;

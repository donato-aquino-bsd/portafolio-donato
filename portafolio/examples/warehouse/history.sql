-- SQL Server. Dimensión de tipo 2. Intervalos [inicio, fin).
SET QUOTED_IDENTIFIER ON;
SET NOCOUNT ON;
SET XACT_ABORT ON;
CREATE TABLE #Dim(sk int IDENTITY PRIMARY KEY,code char(1),tier varchar(8),since date,until date,
 CHECK(since<until), UNIQUE(code,since));
CREATE UNIQUE INDEX ux_current ON #Dim(code) WHERE until IS NULL;
INSERT #Dim VALUES('A','Basic','20250101',NULL),('B','Plus','20250101',NULL);
CREATE TABLE #Batch(code char(1) PRIMARY KEY,tier varchar(8) NOT NULL);
INSERT #Batch VALUES('A','Plus'),('B','Plus'),('C','Basic');
DECLARE @cut date='20260201',@pass int=1;
WHILE @pass<=2
BEGIN
 BEGIN TRANSACTION;
 -- Rechazar cambios retroactivos que invalidarían el historial.
 IF EXISTS(SELECT 1 FROM #Dim d JOIN #Batch b ON d.code=b.code
 WHERE d.until IS NULL AND (d.since>@cut OR (d.since=@cut AND d.tier<>b.tier)))
 THROW 51003,'Out of order batch',1;
 UPDATE d SET until=@cut FROM #Dim d JOIN #Batch b ON b.code=d.code
 WHERE d.until IS NULL AND d.tier<>b.tier;
 INSERT #Dim(code,tier,since)
 SELECT b.code,b.tier,@cut FROM #Batch b WHERE NOT EXISTS
 (SELECT 1 FROM #Dim d WHERE d.code=b.code AND d.until IS NULL);
 SELECT @pass AS pass,@@ROWCOUNT AS added;
 COMMIT;
 SET @pass+=1;
END;
-- Asignar hechos tardíos a la versión válida el día de la venta.
WITH Sales AS (
 SELECT * FROM (VALUES('A','20260131',80),('A','20260201',20),
 ('B','20260201',70),('C','20260203',40),('X','20260203',10)) s(code,sold,amount)
)
SELECT COALESCE(d.tier,'Unknown') AS tier,SUM(s.amount) AS amount
INTO #Totals FROM Sales s LEFT JOIN #Dim d ON s.code=d.code AND s.sold>=d.since
 AND (s.sold<d.until OR d.until IS NULL)
GROUP BY COALESCE(d.tier,'Unknown');
SELECT * FROM #Totals ORDER BY tier;
IF (SELECT COUNT(*) FROM #Dim)<>4 OR EXISTS(
 SELECT * FROM (VALUES('Basic',120),('Plus',90),('Unknown',10)) v(tier,amount)
 EXCEPT SELECT * FROM #Totals) THROW 51004,'History failed',1;

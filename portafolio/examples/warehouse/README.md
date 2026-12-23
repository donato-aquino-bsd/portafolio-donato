# Data Warehouse · Historial de segmentos

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Un cambio de categoría no debe trasladar ventas antiguas al segmento nuevo. El lote cambia A de Basic a Plus, conserva B y agrega C. Una venta X aún no tiene dimensión.

[Carga](#carga) · [Consulta histórica](#consulta) · [Código completo](history.sql)

![Ventas por segmento histórico](comparison.svg)

## Carga

```sql

 UPDATE d SET until=@cut FROM #Dim d JOIN #Batch b ON b.code=d.code
 WHERE d.until IS NULL AND d.tier<>b.tier;
 INSERT #Dim(code,tier,since)
 SELECT b.code,b.tier,@cut FROM #Batch b WHERE NOT EXISTS
 (SELECT 1 FROM #Dim d WHERE d.code=b.code AND d.until IS NULL);
 SELECT @pass AS pass,@@ROWCOUNT AS added;
```

| Pasada | Versiones nuevas | Registros históricos totales |
|---|---:|---:|
|1|2|4|
|2|0|4|

La dimensión SCD de tipo 2 cierra la versión vigente cuando cambia la categoría y guarda otra con la fecha de corte. Un índice único filtrado limita a una fila vigente por clave. El ejercicio procesa lotes secuenciales y rechaza cambios retroactivos.

## Consulta

```sql
WITH Sales AS (
 SELECT * FROM (VALUES('A','20260131',80),('A','20260201',20),
 ('B','20260201',70),('C','20260203',40),('X','20260203',10)) s(code,sold,amount)
)
SELECT COALESCE(d.tier,'Unknown') AS tier,SUM(s.amount) AS amount
INTO #Totals FROM Sales s LEFT JOIN #Dim d ON s.code=d.code AND s.sold>=d.since
 AND (s.sold<d.until OR d.until IS NULL)
GROUP BY COALESCE(d.tier,'Unknown');
SELECT * FROM #Totals ORDER BY tier;
```

| Segmento | Importe |
|---|---:|
|Basic|120|
|Plus|90|
|Unknown|10|

La venta de A del 31 de enero pertenece a Basic y la del 1 de febrero a Plus. La clave desconocida queda visible para corregirla después. El total sigue siendo 220. Ejecutado dos veces dentro de la misma prueba en SQL Server LocalDB.

# Teradata · Líderes por región con empates

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

El área comercial necesita el producto con mayor importe por región, después de corregir ventas revisadas. La revisión 2 del recibo 101 sustituye 50 por 90.

[Consulta](#consulta) · [Resultado](#resultado) · [Control equivalente](verify.sql)

![Líderes regionales](comparison.svg)

## Consulta

[Abrir rank.sql](rank.sql)

```sql
-- Teradata. Una sesión de laboratorio, tablas volátiles.
CREATE MULTISET VOLATILE TABLE lab_sales (
 region CHAR(1), product_id INTEGER, receipt INTEGER, revision_id INTEGER, net_amount INTEGER
) PRIMARY INDEX(receipt) ON COMMIT PRESERVE ROWS;
INSERT INTO lab_sales VALUES ('N',1,101,1,50);
INSERT INTO lab_sales VALUES ('N',1,101,2,90);
INSERT INTO lab_sales VALUES ('N',2,102,1,90);
INSERT INTO lab_sales VALUES ('N',3,103,1,40);
INSERT INTO lab_sales VALUES ('S',2,104,1,70);
INSERT INTO lab_sales VALUES ('S',1,105,1,20);
-- Una revisión por operación. receipt y revision_id forman una clave lógica.
WITH latest AS (
 SELECT region,product_id,net_amount FROM lab_sales
 QUALIFY ROW_NUMBER() OVER (PARTITION BY receipt ORDER BY revision_id DESC)=1
), totals AS (
 SELECT region,product_id,SUM(net_amount) AS revenue FROM latest GROUP BY region,product_id
)
SELECT region,product_id,revenue,
 CAST(100.00 * revenue / NULLIF(SUM(revenue) OVER(PARTITION BY region),0)
      AS DECIMAL(6,2)) AS share_pct,
 DENSE_RANK() OVER(PARTITION BY region ORDER BY revenue DESC) AS position_id
FROM totals
QUALIFY DENSE_RANK() OVER(PARTITION BY region ORDER BY revenue DESC)=1
ORDER BY region,product_id;
```
## Resultado

| Región | Producto | Ingreso | Participación regional (%) | Posición |
|---|---:|---:|---:|---:|
|N|1|90|40,91|1|
|N|2|90|40,91|1|
|S|2|70|77,78|1|

La participación incluye las ventas de toda la región antes del filtro. Por ejemplo, ambos líderes del norte representan 90 de 220 cada uno. El porcentaje se comprueba con la [consulta SQLite del visor](../../api/Studio/teradata.sql).

ROW_NUMBER elige una revisión por recibo antes de sumar. DENSE_RANK preserva el empate del norte. QUALIFY filtra después de calcular las funciones de ventana. Se presupone una única fila por recibo y revisión.

<details><summary>Distribución y validación</summary>

El índice primario distribuye por recibo para la primera partición. Agrupar por región y producto puede redistribuir datos. Revisar EXPLAIN, sesgo por clave y estadísticas antes de escalar. Las filas de salida se verificaron con [una versión equivalente en SQL Server](verify.sql). El dialecto nativo está pendiente de ejecución en Teradata.

</details>

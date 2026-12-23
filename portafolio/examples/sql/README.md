# SQL Server · Conciliación de cobros

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

¿Qué pedidos del mes tienen deuda y cuáles requieren revisar un pago en exceso? Los importes se expresan en centavos.

[Comparar resultados](#comparativa) · [Consulta inicial](#periodo) · [Cruce avanzado](#conciliación) · [Cierre regional](#cierre) · [Script con aserciones](reconcile.sql)

## Comparativa

![Suma de eventos y pagos conciliados](comparison.svg)

[Ver cálculo de la diferencia](#diferencia) · [Revisar los pagos de entrada](#movimientos)

## Periodo

```sql
SELECT id,region,due FROM #Orders
WHERE created>=@start AND created<@end ORDER BY id;
```

| Pedido | Región | Importe |
|---|---|---:|
|1|N|10000|
|2|N|7000|
|3|S|5000|
|5|S|4000|

El intervalo incluye el último segundo del 31 de enero. El pedido 4 entra el 1 de febrero y queda fuera. El filtro se aplica a la fecha del pedido. Los pagos se concilian con la última revisión disponible al ejecutar el informe.

## Conciliación

```sql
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

```

| Pedido | Importe | Pagado | Saldo | Acción |
|---|---:|---:|---:|---|
|1|10000|10000|0|Cerrar|
|2|7000|4000|3000|Cobrar|
|3|5000|5500|−500|Revisar|
|5|4000|0|4000|Cobrar|

El primer pago apareció tres veces. La versión y la secuencia deciden cuál conservar. El pedido 2 combina dos pagos distintos. LEFT JOIN mantiene el pedido 5 aunque carezca de movimientos.

## Cierre

```sql
SELECT region, SUM(CASE WHEN balance>0 THEN balance ELSE 0 END) AS collectible,
 SUM(CASE WHEN balance<0 THEN -balance ELSE 0 END) AS excess
FROM #Ledger GROUP BY region ORDER BY region;
```

| Región | Pendiente | Exceso |
|---|---:|---:|
|N|3000|0|
|S|4000|500|

Restar el exceso de un pedido a la deuda de otro ocultaría 500 centavos. Los totales se presentan por separado.

<details><summary>Comprobación e índices</summary>

El índice agrupa por identificador del pago y ordena por revisión y secuencia. Conviene contrastar su coste de escritura con el plan real de la carga. El script verifica cuatro saldos con EXCEPT y ejecuta THROW 51000 ante una diferencia. Probado en SQL Server LocalDB con datos temporales.

</details>

## Diferencia

```sql
SELECT l.id,COALESCE(SUM(e.amount),0) AS raw_total,l.paid AS valid_total,
       COALESCE(SUM(e.amount),0)-l.paid AS overstatement
FROM #Ledger l LEFT JOIN #Events e ON e.orderId=l.id
GROUP BY l.id,l.paid ORDER BY l.id;
```

| Pedido | Suma directa | Conciliado | Exceso contable |
|---|---:|---:|---:|
|1|29000|10000|19000|
|2|4000|4000|0|
|3|5500|5500|0|
|5|0|0|0|

## Movimientos

| Pedido | Pago | Revisión | Centavos | Decisión |
|---|---:|---:|---:|---|
|1|10|1|9000|Sustituido|
|1|10|2|10000|Repetido|
|1|10|2|10000|Conservar la secuencia más reciente|
|2|11|1|3000|Conservar|
|2|12|1|1000|Conservar|
|3|13|1|5500|Conservar|
|4|14|1|8000|Pedido fuera de periodo|

[Volver a comparar](#comparativa)

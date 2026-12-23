# SQL Server · Auditoría de inventario

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Cuando una actualización afecta varias existencias, la auditoría debe conservar todos los cambios efectivos. Una prueba dentro de la transacción modifica el inventario y luego revierte solo esa operación.

[Trigger](#trigger) · [Cambios](#cambios) · [Prueba completa](audit.sql)

![Inventario · Operaciones auditadas](comparison.svg)

## Trigger

```sql
CREATE TRIGGER dbo.Lab32Record ON dbo.Lab32Stock AFTER INSERT,UPDATE,DELETE AS
 BEGIN
   SET NOCOUNT ON;
   INSERT dbo.Lab32Audit(sku,operation,beforeQty,afterQty)
   SELECT COALESCE(i.sku,d.sku),
          CASE WHEN i.sku IS NULL THEN 'D' WHEN d.sku IS NULL THEN 'I' ELSE 'U' END,
          d.qty,i.qty
   FROM inserted i FULL JOIN deleted d ON i.sku=d.sku
   WHERE i.sku IS NULL OR d.sku IS NULL OR i.qty<>d.qty;
 END;
```

INSERTED aporta el saldo nuevo y DELETED el anterior. FULL JOIN conserva las altas y las bajas. Un cambio sin efecto queda fuera por la condición final. El identificador SKU se trata como inmutable.

## Cambios

```sql

 INSERT dbo.Lab32Stock VALUES (10,8),(20,4),(30,2);
 UPDATE dbo.Lab32Stock SET qty=qty-2 WHERE sku IN(10,20);
 UPDATE dbo.Lab32Stock SET qty=qty WHERE sku=10;
 DELETE dbo.Lab32Stock WHERE sku=30;
 SAVE TRANSACTION before_test;
 UPDATE dbo.Lab32Stock SET qty=0;
 ROLLBACK TRANSACTION before_test;
 SELECT sku,operation,beforeQty,afterQty FROM dbo.Lab32Audit ORDER BY sku,operation;
```

| SKU | Acción | Antes | Después |
|---|---|---:|---:|
|10|Alta|—|8|
|10|Actualización|8|6|
|20|Alta|—|4|
|20|Actualización|4|2|
|30|Baja|2|—|
|30|Alta|—|2|

El resultado se ordena por SKU y código de operación, no por fecha. Hay seis filas. El descuento de dos unidades afectó dos artículos en una sola sentencia. La puesta a cero se revirtió junto con sus eventos de auditoría.

<details><summary>Seguridad y reproducción</summary>

Abrir una sesión dedicada en SQL Server de laboratorio. El script crea tablas y trigger en tempdb dentro de una transacción, verifica el conjunto y revierte el DDL al terminar. El código de prueba incluye TRY/CATCH y XACT_ABORT. Probado en LocalDB.

</details>

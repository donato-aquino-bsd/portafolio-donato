-- Solo en una instancia de laboratorio. La transacción se revierte al finalizar.
USE tempdb;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF @@TRANCOUNT<>0 THROW 51001,'Use a dedicated session',1;
BEGIN TRY
 BEGIN TRANSACTION;
 CREATE TABLE dbo.Lab32Stock(sku int PRIMARY KEY,qty int NOT NULL CHECK(qty>=0));
 CREATE TABLE dbo.Lab32Audit(sku int,operation char(1),beforeQty int,afterQty int,
   loggedAt datetime2 DEFAULT SYSUTCDATETIME());
 -- Un trigger por sentencia, incluso si cambian varias filas del lote.
 EXEC(N'CREATE TRIGGER dbo.Lab32Record ON dbo.Lab32Stock AFTER INSERT,UPDATE,DELETE AS
 BEGIN
   SET NOCOUNT ON;
   INSERT dbo.Lab32Audit(sku,operation,beforeQty,afterQty)
   SELECT COALESCE(i.sku,d.sku),
          CASE WHEN i.sku IS NULL THEN ''D'' WHEN d.sku IS NULL THEN ''I'' ELSE ''U'' END,
          d.qty,i.qty
   FROM inserted i FULL JOIN deleted d ON i.sku=d.sku
   WHERE i.sku IS NULL OR d.sku IS NULL OR i.qty<>d.qty;
 END;');
 INSERT dbo.Lab32Stock VALUES (10,8),(20,4),(30,2);
 UPDATE dbo.Lab32Stock SET qty=qty-2 WHERE sku IN(10,20);
 UPDATE dbo.Lab32Stock SET qty=qty WHERE sku=10;
 DELETE dbo.Lab32Stock WHERE sku=30;
 SAVE TRANSACTION before_test;
 UPDATE dbo.Lab32Stock SET qty=0;
 ROLLBACK TRANSACTION before_test;
 SELECT sku,operation,beforeQty,afterQty FROM dbo.Lab32Audit ORDER BY sku,operation;
 IF (SELECT COUNT(*) FROM dbo.Lab32Audit)<>6 OR EXISTS(
 SELECT sku,operation,beforeQty,afterQty FROM dbo.Lab32Audit EXCEPT
 SELECT * FROM (VALUES(10,'I',NULL,8),(20,'I',NULL,4),(30,'I',NULL,2),
 (10,'U',8,6),(20,'U',4,2),(30,'D',2,NULL)) v(sku,op,b,a))
 THROW 51002,'Audit failed',1;
 ROLLBACK TRANSACTION;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;

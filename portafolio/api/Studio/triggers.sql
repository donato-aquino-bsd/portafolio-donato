CREATE TABLE stock (sku INTEGER PRIMARY KEY, qty INTEGER CHECK(qty>=0));
CREATE TABLE audit (sku INTEGER, old_qty INTEGER, new_qty INTEGER);
CREATE TRIGGER track AFTER UPDATE OF qty ON stock
WHEN NEW.qty <> OLD.qty
BEGIN
  INSERT INTO audit VALUES (NEW.sku, OLD.qty, NEW.qty);
END;
INSERT INTO stock VALUES (10,8),(20,4),(30,2);
UPDATE stock SET qty=qty-2 WHERE sku IN (10,20);
UPDATE stock SET qty=qty WHERE sku=10;
UPDATE stock SET qty=qty+5 WHERE $alternate=1 AND sku=30;
-- Una operación revertida debe desaparecer también de la auditoría.
SAVEPOINT simulation;
UPDATE stock SET qty=0;
ROLLBACK TO simulation;
RELEASE simulation;
SELECT sku, old_qty, new_qty, new_qty-old_qty AS delta,
       ROUND(100.0*(new_qty-old_qty)/NULLIF(old_qty,0),1) AS change_pct
FROM audit ORDER BY sku;

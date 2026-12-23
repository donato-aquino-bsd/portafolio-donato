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
SELECT sku, old_qty, new_qty, new_qty-old_qty AS delta
FROM audit ORDER BY sku;

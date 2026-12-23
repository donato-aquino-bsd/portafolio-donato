-- [source]
CREATE TABLE staging (
  seq INTEGER PRIMARY KEY, sale TEXT, rev INTEGER,
  product TEXT, qty INTEGER, price_cents INTEGER
);
INSERT INTO staging VALUES
 (1,'V101',1,' a1 ',2,1250),
 (2,'V102',1,'b2',1,3200),
 (3,'V101',2,'A1',3,1250),
 (4,'V103',1,'X9',4,2100),
 (5,'V104',1,'B2',-1,3200),
 (6,'V105',1,' c3',2,1050),
 (7,'V106',1,'A1',1,1250),
 (8,'V102',1,'B2',1,3200);

-- [transform]
CREATE TABLE products (sku TEXT PRIMARY KEY, product_key INTEGER UNIQUE);
INSERT INTO products VALUES ('A1',11),('B2',12),('C3',13);
CREATE TEMP TABLE enriched AS
SELECT s.*, UPPER(TRIM(product)) AS sku, p.product_key,
       qty * price_cents AS cents,
       ROW_NUMBER() OVER (
          PARTITION BY sale ORDER BY rev DESC, seq DESC
       ) AS priority
FROM staging s LEFT JOIN products p
  ON p.sku=UPPER(TRIM(s.product));

-- [classify]
CREATE TEMP TABLE decisions AS
SELECT *, CASE
  WHEN product_key IS NULL THEN 'UNKNOWN_SKU'
  WHEN qty <= 0 OR price_cents < 0 THEN 'INVALID_AMOUNT'
  WHEN priority > 1 THEN 'SUPERSEDED'
  ELSE 'READY'
END AS status
FROM enriched;

-- [load]
CREATE TABLE fact_sales (
  sale TEXT PRIMARY KEY, rev INTEGER NOT NULL,
  product_key INTEGER NOT NULL, cents INTEGER NOT NULL
);
-- Preload the same accepted rows to reproduce a retry in isolation.
INSERT INTO fact_sales
SELECT sale, rev, product_key, cents
FROM decisions WHERE status='READY' AND $alternate=1;

INSERT INTO fact_sales
SELECT sale, rev, product_key, cents
FROM decisions WHERE status='READY'
ON CONFLICT(sale) DO UPDATE SET
  rev=excluded.rev, product_key=excluded.product_key, cents=excluded.cents
WHERE excluded.rev > fact_sales.rev;

-- [audit]
SELECT d.*, changes() AS writes,
       f.sale AS destination, f.cents AS loaded_cents
FROM decisions d LEFT JOIN fact_sales f
  ON f.sale=d.sale AND d.status='READY'
ORDER BY d.seq;

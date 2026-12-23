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

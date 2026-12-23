-- Equivalente relacional de las dos etapas de Streaming.
WITH events(region, day, event_id, cents) AS (
  VALUES ('N',1,1,1000),('N',1,1,1000),('N',1,2,-150),('N',2,3,600),
         ('S',1,4,450),('S',1,5,200),('S',1,5,250),('X',1,6,120)
), clean AS (
  SELECT region, day, event_id, MIN(cents) AS amount
  FROM events WHERE region IN ('N','S') AND day BETWEEN 1 AND 31
  GROUP BY region, day, event_id HAVING MIN(cents)=MAX(cents)
), selected AS (
  SELECT region, day, amount FROM clean WHERE $alternate=0
  UNION ALL
  SELECT region, day, cents FROM events WHERE $alternate=1
)
SELECT region, day, COUNT(*) AS events, SUM(amount) AS cents
FROM selected GROUP BY region, day ORDER BY region, day;

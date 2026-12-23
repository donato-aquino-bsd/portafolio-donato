# IA · Recuperación de contexto con presupuesto

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Elegir fragmentos públicos para una pregunta sobre SQL y ETL sin incluir notas internas ni superar el espacio disponible.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| doc | terms | cost | visible |
| --- | --- | --- | --- |
| A | SQL ETL | 60 | True |
| B | SQL | 50 | True |
| C | ETL | 30 | True |
| D | SQL ETL | 20 | False |

## Procesamiento

El filtro de visibilidad precede a la clasificación. Con igual relevancia se prioriza el fragmento más corto. El límite de 100 unidades es ilustrativo. Esta prueba determinista evalúa la selección de contexto sin invocar un modelo.

```ts
export function processBatch(input: typeof rows) {
  const query = new Set(["SQL", "ETL"]);
  let left = 100;
  return input
    .filter((row) => row.visible)
    .map((row) => ({
      ...row,
      score: [...new Set(row.terms.split(" "))].filter((t) => query.has(t))
        .length,
    }))
    .sort((a, b) => b.score - a.score || a.cost - b.cost)
    .map(({ doc, cost, score }) => {
      const keep = score > 0 && cost <= left;
      if (keep) left -= cost;
      return { doc, score, keep, left };
    });
}
```

## Resultado

| doc | score | keep | left |
| --- | --- | --- | --- |
| A | 2 | True | 40 |
| C | 1 | True | 10 |
| B | 1 | False | 10 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=ai tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

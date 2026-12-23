# ETL · Consolidación de un lote incremental

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Un archivo trae revisiones desordenadas, códigos con espacios y registros inválidos.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| code | rev | amount |
| --- | --- | --- |
|  a  | 2 | 45 |
| A | 1 | 60 |
| B | 2 | -1 |
| C | 1 | 80 |

## Procesamiento

Se normaliza la clave y se compara con la mayor revisión recibida. Se supone una fila por clave y revisión. Una actualización inválida se separa para revisión. [Carga dimensional con reejecución](../warehouse/README.md).

```ts
export function processBatch(input: typeof rows) {
  const latest = new Map<string, number>();
  for (const { code, rev } of input) {
    const id = code.trim().toUpperCase();
    latest.set(id, Math.max(rev, latest.get(id) ?? 0));
  }
  return input.map(({ code, rev, amount }) => {
    const id = code.trim().toUpperCase();
    const state =
      !id || amount < 0 ? "reject" : rev !== latest.get(id) ? "stale" : "load";
    return { id, rev, state };
  });
}
```

## Resultado

| id | rev | state |
| --- | --- | --- |
| A | 2 | load |
| A | 1 | stale |
| B | 2 | reject |
| C | 1 | load |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=etl tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

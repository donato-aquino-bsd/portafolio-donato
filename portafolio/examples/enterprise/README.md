# Operaciones · Incidentes fuera de SLA

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Medir el tiempo efectivo sin cobrar dos veces una pausa superpuesta. Los intervalos están expresados en minutos desde la apertura.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| ticket | start | end |
| --- | --- | --- |
| P1 | 10 | 30 |
| P1 | 20 | 45 |
| P2 | 20 | 25 |

## Procesamiento

Los dos incidentes duraron 120 minutos. Al avanzar el cursor solo se resta la parte nueva de cada pausa. El objetivo de servicio es de 90 minutos.

```ts
export function processBatch(input: typeof rows) {
  return [...new Set(input.map((r) => r.ticket))].map((ticket) => {
    const pauses = input
      .filter((r) => r.ticket === ticket)
      .sort((a, b) => a.start - b.start);
    let cursor = 0,
      elapsed = 120;
    for (const { start, end } of pauses) {
      elapsed -= Math.max(0, end - Math.max(cursor, start));
      cursor = Math.max(cursor, end);
    }
    return { ticket, elapsed, overdue: Math.max(0, elapsed - 90) };
  });
}
```

## Resultado

| ticket | elapsed | overdue |
| --- | --- | --- |
| P1 | 85 | 0 |
| P2 | 115 | 25 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=enterprise tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

# Tareas programadas · Reanudación después de un fallo

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Al reiniciar un servicio, hay tareas repetidas, fallos transitorios y trabajos que ya agotaron sus intentos.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| job | attempt | status |
| --- | --- | --- |
| A | 1 | 503 |
| A | 2 | 200 |
| B | 2 | 429 |
| C | 4 | 503 |
| D | 1 | 400 |

## Procesamiento

Se toma el intento más reciente por clave. Solo los fallos recuperables entran en espera exponencial. El cuarto intento y los errores de validación requieren revisión.

```ts
export function processBatch(input: typeof rows) {
  const latest = new Map<string, (typeof input)[number]>();
  for (const row of input) {
    if (row.attempt > (latest.get(row.job)?.attempt ?? 0))
      latest.set(row.job, row);
  }
  return [...latest.values()].map(({ job, attempt, status }) => {
    const retry = (status === 429 || status >= 500) && attempt < 4;
    const queue =
      status >= 200 && status < 300 ? "done" : retry ? "retry" : "review";
    return { job, queue, seconds: retry ? 30 * 2 ** (attempt - 1) : 0 };
  });
}
```

## Resultado

| job | queue | seconds |
| --- | --- | --- |
| A | done | 0 |
| B | retry | 60 |
| C | review | 0 |
| D | review | 0 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=automation tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

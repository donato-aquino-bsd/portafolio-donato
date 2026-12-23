# Correo · Clasificación de entregas por destinatario

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Un lote contiene entregas aceptadas, errores permanentes y reintentos pendientes.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| recipient | attempt | smtp |
| --- | --- | --- |
| A | 1 | 451 |
| A | 2 | 250 |
| B | 1 | 550 |
| C | 2 | 421 |
| D | 3 | 450 |

## Procesamiento

Se toma la última respuesta de cada destinatario. Una aceptación SMTP no garantiza que el correo llegue a la bandeja de entrada. El tercer fallo temporal se deriva a revisión.

```ts
export function processBatch(input: typeof rows) {
  const last = new Map<string, (typeof input)[number]>();
  for (const row of input) {
    if ((last.get(row.recipient)?.attempt ?? 0) < row.attempt)
      last.set(row.recipient, row);
  }
  return [...last.values()].map(({ recipient, smtp, attempt }) => {
    const family = Math.floor(smtp / 100);
    const state =
      family === 2
        ? "accepted"
        : family === 5
          ? "permanent"
          : family === 4 && attempt < 3
            ? "retry"
            : "review";
    return {
      recipient,
      state,
      waitMinutes: state === "retry" ? 5 * 2 ** (attempt - 1) : 0,
    };
  });
}
```

## Resultado

| recipient | state | waitMinutes |
| --- | --- | --- |
| A | accepted | 0 |
| B | permanent | 0 |
| C | retry | 10 |
| D | review | 0 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=email tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

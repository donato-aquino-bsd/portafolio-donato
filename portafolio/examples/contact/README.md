# Contacto · Bandeja de salida idempotente

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Evitar que dos clics generen dos mensajes y detectar una clave reutilizada con otro contenido.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| key | payload | consent |
| --- | --- | --- |
| a | CV | True |
| a | CV | True |
| a | SQL | True |
| b | ETL | False |

## Procesamiento

Primero se comprueba el consentimiento y luego la identidad del mensaje. El mapa simula una restricción única en una tabla de salida. No se envían mensajes.

```ts
export function processBatch(input: typeof rows) {
  const outbox = new Map<string, string>();
  return input.map(({ key, payload, consent }) => {
    const state = !consent
      ? "blocked"
      : !outbox.has(key)
        ? "queued"
        : outbox.get(key) === payload
          ? "duplicate"
          : "conflict";
    if (state === "queued") outbox.set(key, payload);
    return { key, state, queued: outbox.size };
  });
}
```

## Resultado

| key | state | queued |
| --- | --- | --- |
| a | queued | 1 |
| a | duplicate | 1 |
| a | conflict | 1 |
| b | blocked | 1 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=contact tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

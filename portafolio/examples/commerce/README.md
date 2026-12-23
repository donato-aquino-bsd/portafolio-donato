# Inventario · Reservas parciales por prioridad

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Dos pedidos compiten por las últimas unidades. ¿Qué se puede prometer sin vender dos veces la misma existencia?

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| sku | priority | demand |
| --- | --- | --- |
| A | 2 | 4 |
| A | 1 | 5 |
| B | 3 | 3 |

## Procesamiento

La prioridad menor se atiende primero. El saldo por artículo se actualiza después de cada reserva. El lote usa una sola instantánea. En concurrencia, la escritura requiere una operación transaccional con control de versión.

```ts
export function processBatch(input: typeof rows) {
  const stock = new Map([
    ["A", 7],
    ["B", 1],
  ]);
  return [...input]
    .sort((a, b) => a.priority - b.priority)
    .map(({ sku, demand }) => {
      const available = stock.get(sku) ?? 0;
      const reserved = Math.min(available, demand);
      stock.set(sku, available - reserved);
      return { sku, reserved, backorder: demand - reserved };
    });
}
```

## Resultado

| sku | reserved | backorder |
| --- | --- | --- |
| A | 5 | 0 |
| A | 2 | 2 |
| B | 1 | 2 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=commerce tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

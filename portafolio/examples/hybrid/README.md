# Móvil · Sincronización sin conexión

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Una edición local puede llegar después de una actualización remota o repetirse al recuperar la conexión.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| op | base | change |
| --- | --- | --- |
| a | 2 | 5 |
| a | 2 | 5 |
| b | 2 | 3 |
| c | 3 | -2 |

## Procesamiento

La operación se identifica antes de comparar versiones. Solo una escritura aceptada cambia el saldo. La versión inicial es 2 y el saldo inicial es 10.

```ts
export function processBatch(input: typeof rows) {
  let version = 2,
    total = 10;
  const seen = new Set<string>();
  return input.map(({ op, base, change }) => {
    const state = seen.has(op)
      ? "duplicate"
      : base !== version
        ? "conflict"
        : "saved";
    if (state === "saved") {
      seen.add(op);
      version++;
      total += change;
    }
    return { op, state, version, total };
  });
}
```

## Resultado

| op | state | version | total |
| --- | --- | --- | --- |
| a | saved | 3 | 15 |
| a | duplicate | 3 | 15 |
| b | conflict | 3 | 15 |
| c | saved | 4 | 13 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=hybrid tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

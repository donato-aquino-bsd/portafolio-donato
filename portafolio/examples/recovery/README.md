# Recuperación · Selección de una cadena válida

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Una copia incremental solo sirve si existe una cadena íntegra desde una copia completa. Los indicadores representan verificaciones previas.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| id | parent | valid |
| --- | --- | --- |
| 1 | 0 | True |
| 2 | 1 | True |
| 3 | 2 | False |
| 4 | 3 | True |
| 5 | 2 | True |

## Procesamiento

Cada padre precede al hijo por número de copia. La corrupción de la tercera bloquea la cuarta. La quinta usa una rama válida desde la segunda. No se escriben archivos.

```ts
export function processBatch(input: typeof rows) {
  const chains = new Map<number, string>([[0, ""]]);
  return [...input]
    .sort((a, b) => a.id - b.id)
    .map(({ id, parent, valid }) => {
      if (valid && chains.has(parent))
        chains.set(id, [chains.get(parent), id].filter(Boolean).join(" → "));
      return { id, path: chains.get(id) ?? "blocked" };
    });
}
```

## Resultado

| id | path |
| --- | --- |
| 1 | 1 |
| 2 | 1 → 2 |
| 3 | blocked |
| 4 | blocked |
| 5 | 1 → 2 → 5 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=recovery tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

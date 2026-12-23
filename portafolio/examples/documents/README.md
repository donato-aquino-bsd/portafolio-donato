# Catálogo · Índice de páginas por capítulo

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Calcular qué páginas se deben preparar al solicitar un rango de un catálogo formado por varios documentos.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| section | pages |
| --- | --- |
| A | 3 |
| B | 4 |
| C | 5 |

## Procesamiento

Las páginas globales 4 a 9 se convierten en posiciones locales por intersección de intervalos. El lector puede omitir capítulos fuera de pantalla.

```ts
export function processBatch(input: typeof rows) {
  let offset = 0;
  return input.flatMap(({ section, pages }) => {
    const first = Math.max(4 - offset, 1);
    const last = Math.min(9 - offset, pages);
    offset += pages;
    return first <= last ? [{ section, first, last }] : [];
  });
}
```

## Resultado

| section | first | last |
| --- | --- | --- |
| B | 1 | 4 |
| C | 1 | 2 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=documents tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

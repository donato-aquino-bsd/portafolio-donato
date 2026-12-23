# Interfaz · Respuestas asíncronas fuera de orden

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Una consulta lenta puede sobrescribir el resultado de la búsqueda más reciente.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| query | start | latency |
| --- | --- | --- |
| S | 0 | 500 |
| SQ | 100 | 280 |
| SQL | 200 | 70 |

## Procesamiento

El reloj simulado usa milisegundos. Al llegar una respuesta se comprueba si se inició otra búsqueda. Es una forma de probar el comportamiento esperado al usar switchMap en una interfaz Angular.

```ts
export function processBatch(input: typeof rows) {
  const events = input.map((r) => ({ ...r, end: r.start + r.latency }));
  return events
    .sort((a, b) => a.end - b.end)
    .map(({ query, start, end }) => {
      const outdated = input.some((r) => r.start > start && r.start <= end);
      return { query, end, action: outdated ? "ignore" : "render" };
    });
}
```

## Resultado

| query | end | action |
| --- | --- | --- |
| SQL | 270 | render |
| SQ | 380 | ignore |
| S | 500 | ignore |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=angular tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

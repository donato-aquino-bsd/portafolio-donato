# API · Control optimista de concurrencia

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Dos consumidores intentan editar el mismo recurso a partir de la misma versión.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| client | etag | qty |
| --- | --- | --- |
| A | 3 | 7 |
| B | 3 | 9 |
| B | 4 | -1 |
| B | 4 | 9 |

## Procesamiento

Se simula If-Match con una versión numérica. Una versión antigua devuelve 412 y una cantidad negativa devuelve 422. Solo las operaciones aceptadas avanzan la versión. [Ejecutable C# complementario](../ConsultaExperiencia/Program.cs).

```ts
export function processBatch(input: typeof rows) {
  let version = 3,
    stock = 4;
  return input.map(({ client, etag, qty }) => {
    const status = etag !== version ? 412 : qty < 0 ? 422 : 200;
    if (status === 200) {
      version++;
      stock = qty;
    }
    return { client, status, version, stock };
  });
}
```

## Resultado

| client | status | version | stock |
| --- | --- | --- | --- |
| A | 200 | 4 | 7 |
| B | 412 | 4 | 7 |
| B | 422 | 4 | 7 |
| B | 200 | 5 | 9 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=dotnet tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

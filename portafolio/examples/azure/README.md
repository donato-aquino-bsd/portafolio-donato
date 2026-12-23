# Capacidad · Escalado con histéresis

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Evitar que una caída breve de tráfico reduzca la capacidad durante un pico.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| minute | rps |
| --- | --- |
| 1 | 310 |
| 2 | 80 |
| 3 | 290 |
| 4 | 60 |
| 5 | 70 |

## Procesamiento

Cada instancia admite 100 peticiones por segundo. El aumento es inmediato hasta seis instancias. Para quitar una se exigen dos mediciones consecutivas por debajo de la capacidad actual. No se crean recursos en la nube.

```ts
export function processBatch(input: typeof rows) {
  let instances = 2,
    quiet = 0;
  return input.map(({ minute, rps }) => {
    const target = Math.min(6, Math.max(1, Math.ceil(rps / 100)));
    quiet = target < instances ? quiet + 1 : 0;
    if (target > instances) instances = target;
    if (quiet >= 2) {
      instances = Math.max(target, instances - 1);
      quiet = 0;
    }
    return { minute, target, instances };
  });
}
```

## Resultado

| minute | target | instances |
| --- | --- | --- |
| 1 | 4 | 4 |
| 2 | 1 | 4 |
| 3 | 3 | 3 |
| 4 | 1 | 3 |
| 5 | 1 | 2 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=azure tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

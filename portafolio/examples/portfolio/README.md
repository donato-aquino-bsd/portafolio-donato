# Asistente · Planificación de audio en caché

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Distinguir una reproducción inmediata, una descarga pendiente y una voz distinta. La antigüedad está en minutos.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| text | voice | age |
| --- | --- | --- |
| cv | a | 2 |
| sql | a | 90 |
| sql | a | 90 |
| sql | b | 90 |

## Procesamiento

El lote representa peticiones concurrentes antes de completar la primera descarga. Se consideran caducados los audios de 60 minutos o más. En el visor real se puede conversar desde Especialidades. Esta prueba no consume servicios de voz.

```ts
export function processBatch(input: typeof rows) {
  const pending = new Set<string>();
  return input.map(({ text, voice, age }) => {
    const key = JSON.stringify([text, voice]);
    const action = age < 60 ? "cache" : pending.has(key) ? "join" : "fetch";
    if (action === "fetch") pending.add(key);
    return { text, voice, action };
  });
}
```

## Resultado

| text | voice | action |
| --- | --- | --- |
| cv | a | cache |
| sql | a | fetch |
| sql | a | join |
| sql | b | fetch |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=portfolio tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

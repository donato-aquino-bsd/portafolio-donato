# Capacitación · Certificación con prerrequisitos

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Un reintento aprobado debe sustituir un fallo, pero completar dos veces un módulo no acredita el siguiente.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| user | unit | score |
| --- | --- | --- |
| A | 1 | 50 |
| A | 1 | 85 |
| A | 2 | 90 |
| B | 1 | 100 |
| B | 1 | 100 |

## Procesamiento

Se agrupan los intentos por persona y módulo antes de aplicar el mínimo de 80 puntos. La salida identifica qué módulo bloquea la certificación.

```ts
export function processBatch(input: typeof rows) {
  const best = new Map<string, Map<number, number>>();
  for (const { user, unit, score } of input) {
    const marks = best.get(user) ?? new Map<number, number>();
    marks.set(unit, Math.max(score, marks.get(unit) ?? 0));
    best.set(user, marks);
  }
  return [...best].map(([user, marks]) => {
    const missing = [1, 2].filter((unit) => (marks.get(unit) ?? 0) < 80);
    return {
      user,
      missing: missing.join(",") || "-",
      certified: !missing.length,
    };
  });
}
```

## Resultado

| user | missing | certified |
| --- | --- | --- |
| A | - | True |
| B | 2 | False |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=learning tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

# MVC · Proyección según ámbito y permisos

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Construir una vista de pedidos sin exponer importes a usuarios sin permiso ni datos de otro ámbito.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Entrada

| scope | role | owner | total |
| --- | --- | --- | --- |
| A | reader | A | 300 |
| A | finance | B | 700 |
| B | finance | B | 800 |

## Procesamiento

La política decide el acceso antes de construir la proyección. El ámbito y el rol deben proceder del servidor. El ejemplo usa identidades de prueba ya evaluadas.

```ts
export function processBatch(input: typeof rows) {
  function policy(row: (typeof input)[number]) {
    return row.scope !== row.owner
      ? "deny"
      : row.role === "finance"
        ? "full"
        : "limited";
  }
  return input.map((row) => {
    const view = policy(row);
    return {
      view,
      status: view === "deny" ? 403 : 200,
      amount: view === "full" ? String(row.total) : "-",
    };
  });
}
```

## Resultado

| view | status | amount |
| --- | --- | --- |
| limited | 200 | - |
| deny | 403 | - |
| full | 200 | 800 |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=mvc tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

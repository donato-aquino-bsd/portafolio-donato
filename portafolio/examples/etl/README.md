# Ventas desde Excel

[Excel](../../public/ejemplos/ventas.xlsx) → [Carga reproducible](excel_to_sql.py) → [SQL](../../api/Studio/etl.sql)

Desde portafolio, con Python y openpyxl instalados, ejecuta `python examples/etl/excel_to_sql.py`. Ocho filas de prueba producen cuatro ventas por 10 300 centavos. En el navegador SQLite usa la copia de las filas incluida en el SQL.

En un diseño SSIS, el flujo de control del paquete Ventas.dtsx inicia Data Flow. Excel Source lee Ventas, Derived Column normaliza el SKU y Lookup consulta el catálogo. Conditional Split desvía las cantidades inválidas. En staging se ordenan las revisiones antes de actualizar la tabla de hechos. El diagrama describe el diseño, sin ejecutar un paquete SSIS.

## Ejercicio adicional en TypeScript

# ETL · Consolidación de un lote incremental

[Inicio](../README.md) · [SQL Server](../sql/README.md) · [Triggers](../triggers/README.md) · [Teradata](../teradata/README.md) · [Data Warehouse](../warehouse/README.md) · [Hadoop](../hadoop/README.md)

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

Un archivo trae revisiones desordenadas, códigos con espacios y registros inválidos.

[Entrada](#entrada) · [Procesamiento](#procesamiento) · [Resultado](#resultado) · [Prueba automatizada](../../tests/cases.test.mjs)

## Flujo de ventas en el portafolio

[Abrir la ficha ETL / SSIS](https://portafolio.donato-aquino-barrios.com/?ejemplo=etl) y elegir **Ejemplo interactivo**. El visor representa un flujo de datos SSIS. La [consulta ejecutable](../../api/Studio/etl.sql) utiliza SQLite en memoria para reproducir las decisiones de cada etapa sin depender de un servidor SSIS.

```mermaid
flowchart TD
  A[Origen · 8 movimientos] --> B[Normalizar SKU y consultar catálogo]
  B --> C[Validar y ordenar revisiones]
  C --> D[Destino · 4 ventas, 103 MXN]
  C --> E[Excepciones · 4 filas]
  E --> F[2 revisiones desplazadas]
  E --> G[1 producto desconocido]
  E --> H[1 cantidad inválida]
```

En SSIS, el flujo de control coordina la extracción, el procesamiento y las comprobaciones finales. En el flujo de datos, Derived Column normaliza las claves, Lookup consulta el catálogo y Conditional Split distribuye las filas. El orden de revisión y secuencia determina qué registro prevalece. Las filas inválidas se conservan para revisar la causa.

El destino usa el identificador de venta como clave y solo actualiza una revisión posterior. Cada petición está aislada. Al reprocesar, se precarga el destino con las ventas válidas y se vuelve a ejecutar la sentencia de carga. Las [pruebas de integración](../../tests/studio.test.mjs) comprueban el total, los motivos de exclusión y las cero escrituras del reintento.

## Entrada

| code | rev | amount |
| --- | --- | --- |
|  a  | 2 | 45 |
| A | 1 | 60 |
| B | 2 | -1 |
| C | 1 | 80 |

## Procesamiento

Se normaliza la clave y se compara con la mayor revisión recibida. Se supone una fila por clave y revisión. Una actualización inválida se separa para revisión. [Carga dimensional con reejecución](../warehouse/README.md).

```ts
export function processBatch(input: typeof rows) {
  const latest = new Map<string, number>();
  for (const { code, rev } of input) {
    const id = code.trim().toUpperCase();
    latest.set(id, Math.max(rev, latest.get(id) ?? 0));
  }
  return input.map(({ code, rev, amount }) => {
    const id = code.trim().toUpperCase();
    const state =
      !id || amount < 0 ? "reject" : rev !== latest.get(id) ? "stale" : "load";
    return { id, rev, state };
  });
}
```

## Resultado

| id | rev | state |
| --- | --- | --- |
| A | 2 | load |
| A | 1 | stale |
| B | 2 | reject |
| C | 1 | load |

<details><summary>Reproducir y cambiar los datos</summary>

Desde `portafolio` ejecuta `node --experimental-strip-types --test --test-name-pattern=etl tests/cases.test.mjs` con Node.js 22.22. Modifica las filas en [case.ts](case.ts) y compara la salida con [expected.json](expected.json). La prueba compara todas las columnas, el orden y la cantidad de filas. La ejecución está aislada en memoria.

</details>

[Implementación completa](case.ts) · [Ejercicio inicial](baseline.ts)

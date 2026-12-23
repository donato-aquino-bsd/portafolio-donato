# Laboratorio de ingeniería · Donato Aquino Barrios

> Por seguridad, estos casos no identifican empresas ni clientes. Todos los datos son sintéticos. Los escenarios reproducen problemas habituales de ingeniería.

[SQL Server](./sql/README.md) · [Triggers](./triggers/README.md) · [Teradata](./teradata/README.md) · [Data Warehouse](./warehouse/README.md) · [Hadoop](./hadoop/README.md)

## Datos

| Tecnología | Problema | Validación |
|---|---|---|
|[SQL Server](sql/README.md)|Cobros, revisiones y deuda por región|LocalDB|
|[Triggers](triggers/README.md)|Auditoría por lote y reversión parcial|LocalDB|
|[Teradata](teradata/README.md)|Clasificación regional con QUALIFY|Consulta equivalente en LocalDB|
|[Data Warehouse](warehouse/README.md)|Dimensión histórica SCD 2 e idempotencia|LocalDB|
|[Hadoop](hadoop/README.md)|Dos etapas de Hadoop Streaming|Python local|

## Aplicaciones y tecnologías

| Área | Abrir caso |
| --- | --- |
| Comercio electrónico | [Inventario · Reservas parciales por prioridad](commerce/README.md) |
| Capacitación y gestión | [Capacitación · Certificación con prerrequisitos](learning/README.md) |
| Automatización de procesos | [Tareas programadas · Reanudación después de un fallo](automation/README.md) |
| Sistemas empresariales y datos | [Operaciones · Incidentes fuera de SLA](enterprise/README.md) |
| Asistente y experiencia interactiva | [Asistente · Planificación de audio en caché](portfolio/README.md) |
| Desarrollo web y móvil híbrido | [Móvil · Sincronización sin conexión](hybrid/README.md) |
| Catálogos y documentos interactivos | [Catálogo · Índice de páginas por capítulo](documents/README.md) |
| Sincronización y recuperación de datos | [Recuperación · Selección de una cadena válida](recovery/README.md) |
| Contacto y notificaciones | [Contacto · Bandeja de salida idempotente](contact/README.md) |
| Angular | [Interfaz · Respuestas asíncronas fuera de orden](angular/README.md) |
| .NET / C# | [API · Control optimista de concurrencia](dotnet/README.md) |
| MVC | [MVC · Proyección según ámbito y permisos](mvc/README.md) |
| SQL Server | [SQL Server · Conciliación de cobros](sql/README.md) |
| Teradata / Data Warehouse | [Teradata · Líderes por región con empates](teradata/README.md) |
| ETL / SSIS | [ETL · Consolidación de un lote incremental](etl/README.md) |
| Microsoft Azure / Cloud | [Capacidad · Escalado con histéresis](azure/README.md) |
| Inteligencia artificial aplicada | [IA · Recuperación de contexto con presupuesto](ai/README.md) |
| Correo e integraciones | [Correo · Clasificación de entregas por destinatario](email/README.md) |

## Reproducir las pruebas

Desde `portafolio` ejecuta `npm run test:examples` con Node.js 22.22. Las pruebas de TypeScript comprueban resultados, entradas vacías y repetición de los escenarios avanzados. Para los ejercicios SQL abre una conexión nueva por script en un SQL Server aislado y ejecuta reconcile.sql, audit.sql, verify.sql e history.sql desde sus respectivas carpetas. Estos scripts contienen sus propias comprobaciones. Para Hadoop ejecuta `python examples/hadoop/stream.py`.

[Diagrama SVG animado del portafolio](../public/arquitectura.svg) · [Interfaz Angular](../src/app/portfolio/specialties.component.html) · [Asistente](../src/app/app.component.ts)

## C# / .NET 10: consulta del mismo catálogo

Desde la carpeta `portafolio`:

```powershell
dotnet run --project examples/ConsultaExperiencia -- Angular
dotnet run --project examples/ConsultaExperiencia -- Teradata
```

El programa carga `api/professional-experience.json`, combina tecnologías y casos, filtra por nombre o experiencia y devuelve JSON. El archivo se copia al compilar; no se modifica el original.

## SQL Server: búsqueda acotada

Abrir `consulta-referencias.sql` en SSMS o una herramienta compatible con SQL Server. Se puede cambiar `@Tipo` y `@Termino` al inicio. El script trabaja exclusivamente con una variable de tabla y filas públicas del portafolio; no crea tablas persistentes ni cambia datos de una aplicación.

Se filtra primero por tipo y después por el texto buscado. Es un ejemplo de consulta sobre un conjunto pequeño; no demuestra el rendimiento de una base productiva ni sustituye la revisión del plan de ejecución y los índices con datos reales.

## Restauración

El código y los ejemplos forman parte del mismo repositorio. Para el portal: `npm ci`, `npm run build`; para la API: `dotnet build api`. Las instrucciones completas y la configuración privada del asistente se describen en `../README.md`.

## Visor integrado

En [Especialidades](https://portafolio.donato-aquino-barrios.com/#proyectos) se pueden modificar reservas en Angular y ejecutar consultas de demostración en la API ASP.NET MVC. Cada petición crea una base SQLite independiente en memoria. Las pestañas de referencia incluyen los scripts originales de SQL Server, Teradata y Python.

Para desarrollar, usa `npm start` o `npm run build`. El script previo prepara los archivos del visor desde las fuentes públicas. Vuelve a ejecutar el comando al cambiar el código de un ejemplo. Para probar la API de forma independiente, ejecuta `dotnet run --project api --no-launch-profile --urls http://127.0.0.1:53733` y en otra terminal `node --test tests/studio.test.mjs`.

## Diagramas de las fichas

Cada recorrido muestra una entrada de prueba, una operación y una salida. Los datos son sintéticos. Las pestañas identifican la implementación local y las referencias para otros motores.

Referencias de diseño de los esquemas originales:
- [Origen, transformación y destino en SSIS](https://learn.microsoft.com/en-us/sql/integration-services/data-flow/data-flow)
- [Separación de responsabilidades en MVC](https://learn.microsoft.com/en-us/aspnet/core/mvc/overview?view=aspnetcore-10.0)
- [MapReduce](https://hadoop.apache.org/docs/stable/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html)
- [Dimensiones y hechos](https://learn.microsoft.com/en-us/power-bi/guidance/star-schema)
- [RxJS switchMap](https://rxjs.dev/api/operators/switchMap)

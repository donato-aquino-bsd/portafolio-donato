# Laboratorio de Donato Aquino Barrios

Cada ficha abre una demostración con tres entradas y sus resultados. Las funciones de TypeScript ilustran reglas de negocio y conceptos técnicos con datos ficticios. Se ejecutan en el navegador sin conectarse a sistemas de clientes, bases de datos, servicios de IA ni proveedores de correo. Los umbrales son ilustrativos.

| Abrir demostración | Leer la implementación |
| --- | --- |
| [Comercio electrónico](https://portafolio.donato-aquino-barrios.com/?ejemplo=commerce) | [Descuento por volumen](../src/app/lab/scenarios/commerce.ts) |
| [Capacitación y gestión](https://portafolio.donato-aquino-barrios.com/?ejemplo=learning) | [Progreso del curso](../src/app/lab/scenarios/learning.ts) |
| [Automatización de procesos](https://portafolio.donato-aquino-barrios.com/?ejemplo=automation) | [Reintentos con espera creciente](../src/app/lab/scenarios/automation.ts) |
| [Sistemas empresariales y datos](https://portafolio.donato-aquino-barrios.com/?ejemplo=enterprise) | [Ventas por región](../src/app/lab/scenarios/enterprise.ts) |
| [Asistente y experiencia interactiva](https://portafolio.donato-aquino-barrios.com/?ejemplo=portfolio) | [Atajos del asistente por palabra clave](../src/app/lab/scenarios/portfolio.ts) |
| [Desarrollo web y móvil híbrido](https://portafolio.donato-aquino-barrios.com/?ejemplo=hybrid) | [Cola de sincronización móvil](../src/app/lab/scenarios/hybrid.ts) |
| [Catálogos y documentos interactivos](https://portafolio.donato-aquino-barrios.com/?ejemplo=documents) | [Paginación de un catálogo](../src/app/lab/scenarios/documents.ts) |
| [Sincronización y recuperación de datos](https://portafolio.donato-aquino-barrios.com/?ejemplo=recovery) | [Detección de archivos faltantes](../src/app/lab/scenarios/recovery.ts) |
| [Contacto y notificaciones](https://portafolio.donato-aquino-barrios.com/?ejemplo=contact) | [Validación de un mensaje](../src/app/lab/scenarios/contact.ts) |
| [Angular](https://portafolio.donato-aquino-barrios.com/?ejemplo=angular) | [Filtrado de una lista](../src/app/lab/scenarios/angular.ts) |
| [.NET / C#](https://portafolio.donato-aquino-barrios.com/?ejemplo=dotnet) | [Respuesta de una API por ID](../src/app/lab/scenarios/dotnet.ts) |
| [MVC](https://portafolio.donato-aquino-barrios.com/?ejemplo=mvc) | [Selección de vista por rol](../src/app/lab/scenarios/mvc.ts) |
| [SQL Server](https://portafolio.donato-aquino-barrios.com/?ejemplo=sql) | [Intervalo de fechas semiabierto](../src/app/lab/scenarios/sql.ts) |
| [Teradata / Data Warehouse](https://portafolio.donato-aquino-barrios.com/?ejemplo=teradata) | [Clasificación con empates](../src/app/lab/scenarios/teradata.ts) |
| [ETL / SSIS](https://portafolio.donato-aquino-barrios.com/?ejemplo=etl) | [Limpieza y deduplicación](../src/app/lab/scenarios/etl.ts) |
| [Microsoft Azure / Cloud](https://portafolio.donato-aquino-barrios.com/?ejemplo=azure) | [Escalado por carga](../src/app/lab/scenarios/azure.ts) |
| [Inteligencia artificial aplicada](https://portafolio.donato-aquino-barrios.com/?ejemplo=ai) | [Selección de contexto por coincidencias](../src/app/lab/scenarios/ai.ts) |
| [Correo e integraciones](https://portafolio.donato-aquino-barrios.com/?ejemplo=email) | [Clasificación de respuestas SMTP](../src/app/lab/scenarios/email.ts) |

## Reproducir las pruebas

Desde la carpeta `portafolio`, con Node.js 22.22, ejecuta `npm run test:examples`. Las [pruebas](../tests/examples.test.mjs) comparan cada resultado con un valor esperado independiente. Para ejecutar la interfaz, sigue el [README principal](../../README.md).

También puedes consultar el ejemplo en [C#](ConsultaExperiencia/Program.cs) y la [consulta SQL](consulta-referencias.sql).

## Angular: filtro interactivo

En cada ficha de tecnología o experiencia se puede filtrar el catálogo público por nombre o experiencia aplicada. El componente utiliza `signal` y `computed`; el resultado se calcula en el navegador sin consumir una API de IA. La implementación está en `src/app/app.component.ts`, en `exampleQuery` y `exampleResults`.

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

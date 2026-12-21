# Ejemplos de desarrollo

Estos ejemplos consultan las referencias públicas de este portafolio. No contienen datos de clientes, secretos ni conexiones a servicios externos. Los proyectos privados se describen de forma general y no se redistribuyen.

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

## Organización del código

La aplicación se inicia en `src/main.ts`. El componente raíz coordina la navegación, los diálogos y el estado compartido. Cada sección conserva su propia plantilla. Los componentes que abren una ficha emiten el identificador al componente raíz.

| Ruta | Responsabilidad |
| --- | --- |
| `src/app/portfolio/` | Especialidades, trayectoria, herramientas, valores y catálogo de documentos |
| `src/app/contact/` | Perfiles y formulario por pasos |
| `src/app/assistant/` | Voz, caché de audio, visualizador y botón flotante |
| `src/app/cv/` | Visor de PDF |
| `src/app/shared/` | Idiomas, selector y fondo |
| `src/styles/` | Estilos globales por área. El orden de importación se define en `src/styles.css` |
| `public/i18n/` | Diccionarios de interfaz |
| `api/Assistant/` | Contratos, rutas y respuestas del asistente |
| `api/Contact/` | Validación y canales de contacto |
| `api/Configuration/` | Lectura de configuración local |
| `tests/` | Comprobaciones de API con datos de prueba |

Los hechos profesionales utilizados por el asistente se mantienen en `api/professional-knowledge.json`. Las fichas visibles y los enlaces al código proceden de `api/professional-experience.json`. Al mover un archivo enlazado, actualiza también el destino de su ficha.

### Comprobaciones

Desde la carpeta `portafolio`, con las dependencias instaladas, ejecuta las pruebas antes de publicar.

```sh
npm run verify:locales
node scripts/verify-voice.mjs
node scripts/verify-keyboard.mjs
npm run build
dotnet build api
dotnet run --project tests/AssistantChecks
dotnet run --project tests/ContactChecks
```

Para revisar la interfaz, prueba los dos idiomas del CV, recorre las secciones en ambos sentidos y verifica los perfiles al final de Contacto. Comprueba también el foco al cambiar de paso y que el texto se conserve al volver atrás.

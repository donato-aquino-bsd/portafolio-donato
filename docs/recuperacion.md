# Recuperación e instalación

El repositorio contiene el código de la interfaz, la API, los recursos públicos, los dos currículums y los archivos de dependencias. Descargarlo completo mediante Git; conservar `package-lock.json` y los archivos de proyecto para reconstruir las dependencias.

1. Crear una carpeta para el proyecto y clonar el repositorio. Si ya existe una copia, revisar sus cambios antes de actualizarla.
2. Instalar las versiones de Node.js y .NET indicadas en el README. Ejecutar `npm ci` dentro de `portafolio` y restaurar los paquetes de la API.
3. Crear la configuración del entorno a partir de los ejemplos. Las claves de IA, correo y acceso al alojamiento se aprovisionan por separado y nunca se versionan.
4. Restaurar desde el respaldo privado autorizado las instrucciones del entorno, el directorio de cuentas y las evidencias necesarias. Verificar su manifiesto SHA256 antes de integrar archivos y conservar los cambios únicos.
5. Compilar la web y la API, comprobar los idiomas y los dos CV, y validar el asistente y la disponibilidad de contacto. Los envíos reales se prueban de forma controlada.
6. Seguir la guía de publicación para instalar el conjunto con HTTPS. Mantener la versión anterior hasta verificar la nueva.

El portafolio no necesita una base de datos persistente. Los datos de otras aplicaciones se recuperan mediante sus propios repositorios, bases y manifiestos; no pertenecen a este proyecto.

Después de un cambio, publicar únicamente los archivos afectados en GitHub y actualizar el respaldo privado de materiales e instrucciones. Comprobar el commit remoto y la integridad y privacidad de la copia de respaldo. Este procedimiento se ejecuta en cada cierre de trabajo; no supone una sincronización automática en segundo plano.

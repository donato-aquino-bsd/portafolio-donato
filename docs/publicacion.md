# Publicación del portafolio

La imagen reúne la interfaz y la API bajo un mismo origen HTTPS. El asistente y el formulario requieren configuración privada del servidor; no necesitan una base de datos.

## Preparación

Ejecutar las comprobaciones del README y construir desde la raíz:

```sh
docker build -t portafolio-donato:release .
```

Configurar mediante variables de entorno `PortfolioAi__ApiKey`, modelos de conversación, transcripción y voz, así como `PortfolioContact__Enabled`, remitente, destinatario, autenticación SMTP y `PortfolioContact__AllowedOrigins__0`. Los nombres completos se consultan en `appsettings.example.json`. Los valores reales pertenecen al archivo privado del servidor y no a la imagen ni al repositorio.

## Instalación y comprobación

1. Ejecutar una sola instancia y conectar el puerto 8080 únicamente al proxy local del servidor.
2. Configurar el dominio HTTPS en el proxy y el mismo origen en la API. Mantener las credenciales fuera del directorio público.
3. Comprobar `/api/health`, `/api/contact/options`, ambos CV, imágenes, documentos y recursos de idiomas.
   Revisar también el primer acceso: el icono del navegador, el icono táctil y la vista previa deben usar los recursos tecnológicos de `public/brand`; la pantalla inicial utiliza el loader SVG/CSS. La fotografía pertenece a la presentación profesional.
4. Probar texto y voz del asistente. El micrófono requiere permiso del visitante y HTTPS.
5. Probar el formulario sin duplicar envíos reales ya comprobados. Confirmar la entrega con el titular cuando corresponda.
6. Registrar el commit, el identificador de imagen, la configuración privada y el estado observado. Conservar la imagen previa para volver a ella si falla la nueva.

Los dominios, destinos y verificaciones del entorno del titular se documentan en el respaldo privado. La configuración de publicación no modifica el entorno de desarrollo ni otras aplicaciones.

## Traslado entre servidores

Referencia: #Donato-nato9297. Para conservar una publicación existente, exportar la imagen con `docker save`, transferirla y comprobar su SHA-256 antes de `docker load`. Registrar también la configuración externa, montajes y versión de la imagen; no incluir secretos en la imagen o en Git.

Conservar la raíz del contenedor de solo lectura, `cap_drop: [ALL]`, las opciones de seguridad y un directorio temporal limitado. Publicar el puerto de la API sólo en loopback, detrás del proxy HTTPS. Validar la nueva instancia antes de cambiar DNS; detener la anterior y conservarla hasta confirmar el corte. No mantener dos instancias procesando solicitudes durante una reversión.

Los accesos, Compose del titular, evidencia de migración y cadena cifrada de recuperación se guardan únicamente en el respaldo privado. Antes de arrancar una copia, aplicar todos sus suplementos vigentes. Este procedimiento no crea una sincronización continua ni copia externa programada.

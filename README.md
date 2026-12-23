# Portafolio de Donato Aquino Barrios

Presentación profesional de desarrollo Full Stack, datos e integración de inteligencia artificial. Incluye experiencia, especialidades, laboratorios técnicos en GitHub, currículum en español e inglés y formulario de contacto.

[Visitar portafolio](https://portafolio.donato-aquino-barrios.com)

[Recuperación e instalación](docs/recuperacion.md) · [Publicación](docs/publicacion.md) · [Organización y pruebas](docs/estructura.md)

[CV por secciones](https://portafolio.donato-aquino-barrios.com/#cv) · [Casos técnicos y pruebas reproducibles](portafolio/examples/README.md)

## Funciones

- Diseño adaptable a escritorio, tablet y móvil.
- Interfaz disponible en seis idiomas.
- Currículum de dos páginas por idioma, con visor integrado.
- Asistente Donato con consultas escritas o por micrófono, preguntas sugeridas, transcripción editable y preferencias de voz adaptables.
- Contacto por correo o WhatsApp, con validaciones.

Para dictar una consulta, mantén pulsado el micrófono y suéltalo, o toca una vez para comenzar y otra para terminar. Durante la grabación, Enviar también la termina y transcribe. Revisa el texto antes de enviarlo al asistente.

## Requisitos

Node.js 22 y .NET 10 SDK.

## Configuración

Dentro de `portafolio`, copia `proxy.conf.example.json` como `proxy.conf.json` y configura el destino de la API. En `api`, copia `appsettings.example.json` como `appsettings.json` y define los hosts y orígenes permitidos. Los valores del entorno del titular se recuperan del respaldo privado.

## Ejecución

Entra en la carpeta de la aplicación e instala las dependencias:

```sh
cd portafolio
npm ci
```

Inicia el frontend y la API en terminales separadas:

```sh
npm start
```

```sh
dotnet run --project api
```

Configura el destino del proxy y las variables de entorno del backend para tu instalación. La documentación privada del proyecto contiene los valores del entorno del titular y los pasos completos de recuperación. Las funciones de correo y del asistente requieren sus credenciales de servidor.

## Comprobaciones

```sh
npm run build
npm run verify:locales
node scripts/verify-voice.mjs
dotnet build api
dotnet run --project tests/ContactChecks
```

## Descarga y recuperación

El repositorio contiene código, recursos públicos y los PDF vigentes. Para restaurar la configuración del titular, utiliza también el respaldo privado de desarrollo, que incluye un manifiesto de integridad y una guía de recuperación. Las credenciales se aprovisionan por separado y nunca forman parte del repositorio ni de los respaldos de archivos.

## Autor

Donato Aquino Barrios.

## Perfiles y currículum

[GitHub](https://github.com/donato-aquino-bsd) · [LinkedIn](https://www.linkedin.com/in/donato-aquino-barrios-82096a58/) · [Torre AI](https://torre.ai/donatoaquinobarrios) · [Workana](https://www.workana.com/freelancer/5fcfcebb6b9312049c8748bb80bacdef) · [Directorio completo](docs/perfiles-profesionales.md).

[CV 2027 · Español](cv/CV_2027_Donato_Aquino_Barrios.pdf) · [CV 2027 · English](cv/CV_2027_Donato_Aquino_Barrios_EN.pdf).

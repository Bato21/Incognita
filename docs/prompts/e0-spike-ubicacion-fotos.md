# Spike E0: ubicación de las fotos elegidas

Lee antes `docs/prompts/README.md` (reglas de los spikes), `docs/brain/00-norte.md` y las secciones 2.4 y 2.5 de `docs/plan-mvp.md`.

## Pregunta

Cuando la persona elige fotos con el selector del sistema, ¿la app puede leer dónde y cuándo se tomaron? De esto depende "Importar viajes pasados" (E3) y el pin por foto (D12).

## Lo que ya se sabe

- En la documentación de `expo-image-picker` (SDK 58), el campo `exif` existe solo en Android y iOS, no en web. En la PWA hay que leer el EXIF del archivo original en el navegador.
- Android puede borrar la ubicación si falta `ACCESS_MEDIA_LOCATION`. El proyecto corre hoy en Expo Go, cuyo manifiesto no controlamos: un "no" en Expo Go no prueba nada. Hace falta un build de desarrollo.
- El selector de iOS tiene un menú de opciones donde se decide si se incluye la ubicación, y puede convertir de HEIC a JPEG. Comprueba qué llega en cada caso.

## Qué construir

Una pantalla de prueba, solo en la rama del spike: elegir varias fotos y mostrar por cada una el nombre, el tipo, el tamaño, la fecha de captura y si trae GPS. Las coordenadas se muestran solo en pantalla.

Todo se procesa en el teléfono. No se sube ninguna foto (P2).

Para el build de Android usa EAS en la nube (`npx eas-cli@latest build`), en el plan gratis; el PC no tiene memoria para compilar. Si pide tarjeta, detente y avisa. La persona hace los logins.

## Qué probar

| Dispositivo | Casos |
|---|---|
| iPhone, PWA instalada | JPEG y HEIC; con y sin ubicación en las opciones del selector; foto recibida por WhatsApp (normalmente sin GPS); 50 fotos a la vez |
| Android, build de desarrollo | Selector del sistema con y sin `ACCESS_MEDIA_LOCATION`; con `legacy: true`; 50 fotos a la vez |

Usa una foto de control con GPS conocido y comprueba con `exiftool` en el PC que el original lo trae. Ninguna foto entra al repo, ni siquiera de prueba.

Si no hay un Android físico, prueba en el emulador con una foto cargada por `adb` y márcalo como probado solo en emulador.

## Pasa si

En cada plataforma, la app lee fecha y GPS de las fotos que los traen, sin pedir acceso a toda la galería (política de fotos de Google Play).

## Listo cuando

`docs/spikes/ubicacion-fotos.md` responde por plataforma, sin coordenadas reales, y dice qué instrucciones hay que darle al usuario (por ejemplo, activar la ubicación en el selector), qué permiso se declara en Play y si el flujo de 2.4 cambia.

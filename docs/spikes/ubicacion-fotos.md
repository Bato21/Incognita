# Spike E0: ubicación de las fotos elegidas

**Estado: en curso.** Android respondido en emulador; falta el iPhone (pasos al final).

Probado el 25 de diciembre de 2026. Código en la rama `spike/ubicacion-fotos`, que no se mergea.

## Pregunta

Cuando la persona elige fotos con el selector del sistema, ¿la app puede leer dónde y cuándo se tomaron, sin acceso a toda la galería?

## Respuesta

- **Android: pasa con condiciones.** La fecha llega siempre. El GPS llega si la app lo pide de forma explícita y la persona acepta. `expo-image-picker` 58 con sus opciones normales no lo pide, así que nunca lo recibe. Probado solo en emulador.
- **iPhone (PWA): pendiente.** Falta la prueba en el dispositivo.

## Pruebas en Android

Emulador, APK release compilado en EAS y tres JPEG sintéticos: uno con fecha y GPS, uno solo con fecha y uno sin EXIF. La tabla dice si se leyó el GPS del que lo traía.

| Cómo se eligen las fotos | `ACCESS_MEDIA_LOCATION` | Android 16 (API 36, extensión 17) | Android 17 (API 37.2, extensión 24) |
|---|---|---|---|
| `expo-image-picker` | No concedido | No | No |
| `expo-image-picker` | Concedido | No | No |
| Selector del sistema pidiendo la ubicación, acepta | Sin declarar | No probado | **Sí** |
| Selector del sistema pidiendo la ubicación, acepta | Declarado, no concedido | No: ignora la petición | **Sí** |
| Selector del sistema pidiendo la ubicación, rechaza | Sin declarar | No aplica: no pregunta | No |
| `expo-image-picker` con `legacy: true` | No concedido | No | No |
| `expo-image-picker` con `legacy: true` | Concedido | **Sí** | **Sí** |

- **Volumen:** 47 fotos a la vez en Android 17. Se leyó el GPS de las 46 que lo traían, en 3 s como máximo después de tocar "Done".
- **`MediaStore.setRequireOriginal`** no sirve para recuperar el GPS de una foto del selector: falla con `UnsupportedOperationException`.

### Por qué

El selector borra el GPS de lo que entrega, salvo que la app envíe el extra [`EXTRA_REQUEST_LOCATION_METADATA_ACCESS`](https://developer.android.com/reference/android/provider/MediaStore#EXTRA_REQUEST_LOCATION_METADATA_ACCESS). Existe [desde la API 37.1, y desde Android 13 con la extensión 23 del SDK](https://developer.android.com/training/data-storage/shared/photo-picker/standard). `expo-image-picker` 58.0.10 no lo envía.

`legacy: true` usa `ACTION_GET_CONTENT`. Android muestra la misma interfaz, pero ahí la redacción depende del permiso.

### Qué ve la persona

- **Camino nuevo:** "Include location info?", con el nombre de la app. Se pregunta una vez y se recuerda, también si rechaza. Después se cambia con un botón flotante dentro del selector.
- **Camino de respaldo:** "Allow Incógnita to access photos and videos on this device?". No menciona la ubicación, y parece pedir toda la galería aunque la app no declare `READ_MEDIA_IMAGES`. Tanto "Allow all" como "Allow limited access" conceden el permiso.

## Qué cambia en el plan

- **Sección 9, riesgo de la ubicación de las fotos:** pedir `ACCESS_MEDIA_LOCATION` no alcanza con el selector normal. Solo sirve con `legacy: true`.
- **Sección 2.4, flujo de importar en Android:** los pasos se mantienen, con tres ajustes.
  1. La explicación previa dice que Android va a preguntar por la ubicación y que hay que elegir "Incluir ubicación".
  2. Si todas las fotos llegan sin GPS, la pantalla explica cómo activarla con el botón del selector.
  3. Asignar el lugar a mano deja de ser un caso raro: es la salida cuando la persona rechaza.
- **Implementación en la E3:** un módulo local de Expo que abre el selector con el extra. El del spike tiene unas 130 líneas y no usa dependencias nuevas. Antes de escribirlo, revisar si `expo-image-picker` ya lo incluye.
- **Permisos en Play:** el camino nuevo no necesita ninguno. El respaldo necesita declarar `ACCESS_MEDIA_LOCATION`. La [política de fotos de Play](https://support.google.com/googleplay/android-developer/answer/14115180) apunta a `READ_MEDIA_IMAGES` y `READ_MEDIA_VIDEO`, que no se usan, y no menciona `ACCESS_MEDIA_LOCATION`.
- **Permisos de más:** `expo-image-picker` agrega `CAMERA` y `RECORD_AUDIO` por su cuenta. Se quitan con `cameraPermission: false` y `microphonePermission: false` en su plugin.

**Por decidir en la E3:** si los teléfonos sin la extensión 23 usan el respaldo, con su pregunta confusa, o asignan el lugar a mano.

## Sin probar

- Android en un teléfono físico, incluidos los selectores que cada fabricante modifica.
- Android 13 a 15, y cuántos teléfonos reales tienen ya la extensión 23.
- HEIC y fotos reales de cámara en Android.
- Fotos que están solo en la nube de Google Fotos.
- iPhone: todo.

## Prueba pendiente en el iPhone

Tres fotos: una HEIC y una JPEG con ubicación (JPEG: Ajustes → Cámara → Formatos → Más compatible), y una recibida por WhatsApp. En Fotos, las dos primeras deben mostrar un mapa.

1. Abrir https://ubicacion-fotos-incognita.incognita.workers.dev en Safari, agregarla a inicio y abrirla desde el ícono.
2. "Prueba de fotos" → **accept image/\***. En **Opciones**, dejar la ubicación activada y elegir las tres.
3. Repetir con los otros tres botones.
4. Repetir **accept image/\*** con la ubicación desactivada.
5. Repetir **accept image/\*** con 50 fotos.

Se entrega el **resumen para copiar** y la versión de iOS. Nada de capturas de la lista: muestran coordenadas. Con poco tiempo, alcanza con los pasos 1 y 2.

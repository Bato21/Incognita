# Plan MVP · Incógnita

Versión 3.0 · 25 dic 2026 · Baptiste Vial

Este archivo es el **qué** (producto, técnica, etapas). El polo norte, los principios P1–P10 y los no-objetivos están en [brain/00-norte.md](brain/00-norte.md). El **cómo trabajo** (decisiones D1–D14, iPhone como PWA, /debatir, técnicas de IA por etapa) está en [plan-decisiones.md](plan-decisiones.md). Si algo choca, manda plan-decisiones.md.

No quedan preguntas de producto abiertas. Lo cerrado está en [Decisiones cerradas](#decisiones-cerradas); lo que falta comprobar son los spikes de la E0.

**Identidad:** nombre **Incógnita** (de *terra incognita*, el mapa por descubrir), igual en es/en. Título en tiendas: "Incógnita: tu mapa de viajes" / "Incógnita: Travel Map", para no confundirse con el modo incógnito. Bundle id y package de Android: `io.github.bato21.incognita`. Esquema de deep links: `incognita://`. El repo también se llama `Incognita` (antes Around-the-World).

**Estado del repo:** en [brain/estado.md](brain/estado.md).

---

## 1. Resumen

App gratis para Android (Play Store) y iPhone (web instalable, PWA): desbloqueas lugares del mundo **estando ahí** y en cada lugar guardas fotos ordenadas por mes y año. Tu perfil es un globo con lo que has descubierto, más un álbum por lugar, y lo ven tus amigos u otros usuarios según tu privacidad.

- **Desbloquear:** al abrir la app se lee la ubicación una vez. Si estás en un lugar nuevo, aparece un aviso y tienes 24 h para registrarlo, con o sin foto. No hay GPS en segundo plano (P1).
- **Viajes pasados:** se marcan como recuerdo, a mano o a partir de la ubicación guardada en tus fotos. Se ven distintos y no cuentan en las estadísticas verificadas (P4, D1).
- **Modo de juego:** Viajero (países) o Explorador (regiones/estados) define qué se desbloquea en el globo. Se elige al registrarse y se cambia en el perfil.
- **Social:** perfil privado por defecto, seguidores con solicitud, feed y página pública de cada lugar.
- **Meta:** publicada en Play Store e instalable en iPhone como PWA, con al menos 200 usuarios activos un mes después de publicar, y que yo pueda explicar cada parte sin mirar.

## 2. Decisiones de producto

### 2.1 Desbloquear un lugar (flujo "estoy aquí")

1. Al abrir la app se pide ubicación **solo mientras se usa** y se toma una lectura.
2. La RPC `detectar` valida la lectura, busca el país y la región, y descarta las coordenadas (P2).
3. Si hay algo nuevo, crea un **desbloqueo pendiente** que vence en 24 h y aparece un aviso tipo notificación dentro de la app: **"Lugar desbloqueable aquí"**, con el contador.
4. El aviso ofrece **Registrar** o **Descartar para más tarde**.
5. **Descartar para más tarde:** el aviso se encoge a un **globito flotante con el contador** en una esquina de la pantalla. Al tocarlo se vuelve a abrir. Si hay varios pendientes, muestra cuántos son y el contador del que vence primero.
6. **Registrar** abre un panel con lo que se desbloquea ("país nuevo", "región nueva") y tres opciones: **Tomar foto**, **Elegir de la galería** o **Sin foto**. La foto es opcional y se puede agregar después.
7. **Confirmar zona:** muestra la foto, un minimapa y la zona por niveles, indicando qué ya es tuyo y qué es nuevo.
8. **"No es aquí":** solo propone zonas que limitan con la detectada y caen dentro del margen de precisión. Se calculan en el paso 2 y se guardan en el pendiente.
9. Al confirmar, la RPC `confirmar` crea el desbloqueo. Desbloquear una región desbloquea también su país.
10. Pantalla de éxito con el botón "Ver en mi globo".

**Reglas del contador**
- Las 24 h parten en la primera detección. Volver a abrir la app en la misma zona no lo reinicia ni crea otro pendiente.
- **Se puede registrar aunque ya te hayas ido**, porque estar ahí se validó al detectar. No rompe P1.
- La fecha del desbloqueo es la de la detección, no la del registro.
- Al vencer, el pendiente se borra. Para desbloquear hay que volver, o marcar la zona como recuerdo. Si abres la app otra vez en esa zona, empieza uno nuevo.
- El contador se calcula con la hora del servidor.

El botón **+** de la barra ofrece dos caminos: "Estoy aquí ahora" e "Importar viajes pasados desde mis fotos".

**Antitrampa.** Ninguna medida es perfecta; juntas bastan para un proyecto personal.
- Se rechazan las lecturas con precisión peor que unos 100 m.
- En Android se rechazan las ubicaciones simuladas, usando el campo `mocked` de expo-location. **En la PWA ese dato no existe**, así que en iPhone el control es más débil y depende de las demás medidas.
- Se marcan los viajes imposibles comparando el centroide de la última zona con el de la nueva y el tiempo entre ambas, sin guardar coordenadas.
- Hay un límite de desbloqueos por hora.
- Si el usuario solo concede ubicación aproximada, solo se desbloquean las zonas que contienen el círculo de precisión completo; si toca un borde regional, solo el país.
- La ubicación simulada para probar existe solo en builds de desarrollo.

### 2.2 Modos de juego

El modo define la **unidad desbloqueable** del mapa.

| Modo | Unidad desbloqueable | Qué se ve | Contadores del perfil |
|---|---|---|---|
| Viajero | País | Las divisiones internas se dibujan como líneas, pero no son áreas por desbloquear | Países, continentes y fotos |
| Explorador (recomendado) | Primer nivel administrativo: regiones de Chile y Francia, estados de EE. UU. | Países y regiones/estados | Países, regiones y fotos |

- Se elige en el paso 2 de 3 del registro ("¿Cómo quieres explorar?") y se cambia en el perfil. Una etiqueta sobre el globo muestra el modo actual y lleva al perfil.
- **Implementación:** siempre se guarda el desbloqueo al nivel más fino disponible en ese punto, sea cual sea el modo. El modo decide qué unidad se pinta y se cuenta. Así, un Viajero que pasa a Explorador ya tiene sus regiones, y cambiar de modo nunca borra nada.
- **Argonauta** (máximo detalle: comunas, pueblos, islas) queda para después del MVP.

### 2.3 Zonas

- **MVP:** países y primer nivel administrativo (regiones/estados) de todo el mundo. Las comunas de Chile llegan con Argonauta, después del MVP.
- **Fuentes: geoBoundaries como base y Natural Earth como complemento.** Comparadas el 25 dic 2026 en el primer nivel administrativo:
  - geoBoundaries tiene más detalle en 176 de los 195 países comparables, con una mediana de 17 veces más vértices (Chile: 3,2 millones contra 19 mil).
  - Natural Earth tiene más o igual detalle en 19, entre ellos Argentina, Reino Unido, China, Bélgica y Perú, y cubre territorios que geoBoundaries no trae en este nivel.
  - Más vértices no garantiza que el límite sea correcto: es un indicador de detalle.
  - geoBoundaries no siempre trae el nivel que la gente espera (Italia: 5 zonas, no sus 20 regiones), y Natural Earth trae Francia por departamentos. Por eso la fuente se elige **por país** en una tabla `fuentes_zonas`, revisada en la E1.
  - En las dos fuentes hay puntos de costa que caen fuera del polígono (Ushuaia, Alcatraz). `detectar` acepta la zona más cercana si está a menos de 2 km y no hay otra candidata; los casos peores se corrigen a mano.
- **Licencias de los mapas:** varían por país. De los 199 países con primer nivel en geoBoundaries, 84 usan ODbL, y el resto son sobre todo CC BY y dominio público. Hay que mostrar una pantalla de créditos con la fuente de cada país. ODbL y CC BY-SA además piden compartir los datos de mapa derivados con la misma licencia; se cumple publicando los contornos procesados. GADM sigue descartado porque no permite uso comercial sin permiso.
- **Peso:** los originales no caben en el plan gratis (Chile solo pesa 141 MB en GeoJSON). Simplificado a unos 50 m, Chile baja a unos 6 MB. La meta total sigue siendo menos de 200 MB.
- **Buscar y dibujar van separados:**
  - En la base solo van las geometrías de búsqueda, partidas con `ST_Subdivide` en `zone_parts` con índice GIST.
  - Los contornos que se dibujan son archivos estáticos simplificados en R2, en dos niveles de detalle según el zoom (país y región).
  - La base solo devuelve los IDs desbloqueados. Así ya no hace falta un endpoint de contornos.
- **Después del MVP:** ciudades del mundo, pueblos, recintos e hitos, desde OpenStreetMap.

### 2.4 Recuerdos y viajes pasados

- **Modo recuerdo (D1):** se puede marcar en cualquier momento una zona del pasado. Se ve con otro estilo en el globo y no cuenta en las estadísticas verificadas. Evita empezar con el mapa vacío y cubre las veces en que olvidaste tocar el botón.
- **Importar desde fotos (entra al MVP):** se importan las fotos que el usuario **elige** con el selector del sistema, en selección múltiple, sin recorrer toda la galería, para cumplir la política de fotos de Play. Leer la ubicación de esas fotos se valida con un spike en la E0: en Android probablemente requiera `ACCESS_MEDIA_LOCATION` y en la PWA de iPhone depende de si Safari conserva ese dato al elegir la foto. El flujo ya diseñado se ajusta así:
  1. Un permiso que explica que solo se leen la ubicación y la fecha de las fotos, y que nada se desbloquea sin tu confirmación.
  2. Elegir las fotos (selección múltiple) y una barra de progreso mientras se revisan.
  3. Los resultados ("Encontramos 6 lugares nuevos"), con fotos, fecha y qué desbloquea cada uno; se pueden desmarcar.
  4. Las fotos que se suman a lugares que ya tienes, y las fotos sin ubicación, para asignarlas a mano.
  5. Un resumen final.
- La ubicación de cada foto se lee **en el teléfono** y solo se envía a `zona_en` para saber su zona; no se guarda (P2). Lo importado entra como **recuerdo** (`metodo = 'foto_exif'`), porque los EXIF se pueden editar.

### 2.5 Fotos por lugar y mes/año

- Solo se suben fotos a zonas desbloqueadas o marcadas como recuerdo.
- El mes y el año se sugieren desde la fecha de la foto y se pueden editar.
- Antes de subir, la foto se comprime a unos 1.600 px y se le **quitan los metadatos**, sobre todo el GPS. Se comprueba con exiftool.
- Se usa el selector de fotos del sistema, porque Google Play restringe el permiso de acceso a toda la galería. La importación también lo usa.
- Tope inicial de 10 fotos por zona y mes, para controlar costos.
- **Pin por foto:** cada foto subida deja un pin en el globo, en la ubicación de la foto (EXIF o la lectura al desbloquear). Al tocarlo se abre el álbum de esa zona. La ubicación se extrae en el teléfono antes de quitar el EXIF.
  - **El dueño** ve el punto exacto.
  - **Los demás** lo ven redondeado a ~1 km, y nunca el mismo día de la foto.
  - Se guarda solo con consentimiento. El punto exacto va en una tabla aparte (`photo_pins`), porque RLS protege filas y no columnas.

### 2.6 Social

- Perfil público o privado, con seguidores mediante solicitud.
- Feed simple de las personas que sigues, con sus desbloqueos y fotos nuevas, sobre la tabla `actividad`.
- Página pública de cada lugar con las fotos de todos, filtrables por mes y año.
- Solo "me gusta" y notificaciones push de solicitudes y me gusta.
- Tarjeta para compartir en stories.
- **Fuera del MVP, pero planeado:** grupos y globos compartidos. Ya están diseñados y son lo primero después de publicar (sección 10).
- **Fuera del MVP:** comentarios, mensajes, perfil web y monetización.

### 2.7 Privacidad y cumplimiento

- La cuenta es privada por defecto. Al hacerla pública, cualquiera ve tu globo y tus fotos.
- Lo público se muestra por mes y año, nunca en tiempo real (P3).
- Desde la app se puede reportar, bloquear y borrar la cuenta. Para Play también hace falta una página web de borrado.
- Edad mínima de 16 años, según la Ley 21.719. Su vigencia es el 1 de dic de 2026, con un proyecto de ley en trámite para aplazarla a dic de 2027; hay que revisar su estado antes de la E5.
- La política de privacidad, los términos y el correo de contacto se publican en Cloudflare Workers, junto con la PWA.

## 3. Diseño

- **Herramienta (D4):** Claude Design. El lienzo ya existe con las filas Acceso, App, Desbloquear lugares y Niveles de detalle.
- **Pantallas diseñadas:**
  - Acceso: Bienvenida, Ingresar, Registro (3 pasos: cuenta, modo de juego y permisos), Permisos.
  - App: Main (globo personal), Lugar (detalle con filtros), Fotos, Perfil (con modo de juego y estadísticas por continente), Modo.
  - Desbloqueo: aviso, panel, Confirmar, Importar.
  - También Compartido y "Tus globos", que quedan fuera del MVP.
- **Globo:** 3D, gira solo, se arrastra y hace zoom (pellizco y doble toque), con dos niveles de detalle (país y región). Ver 4.1.
- **Paleta: 2 neutros y 1 acento, en ambos temas.**

  | | Oscuro | Claro |
  |---|---|---|
  | Fondo | Carbón cálido #161513 | Papel crema #F6F3EC |
  | Texto | Blanco hueso #ECE8E1 | Tinta #1E1D1A |
  | Acento salvia | #9CC5A8 | #4E8A66 |
  | Botón principal | Blanco hueso con texto oscuro | Tinta con texto claro |

  El verde se usa casi solo en lo desbloqueado y en las selecciones. El globo no lleva halo y tiene meridianos y fronteras tenues.
- **Movimiento:** estilo sobrio con animaciones fluidas, hechas con react-native-reanimated en el hilo nativo. La fluidez real se logra en Claude Code, no en el prototipo HTML.
- **Pendiente en diseño:** el aviso con contador y el globito flotante, la guía para instalar la PWA en iPhone, la pantalla de créditos de mapas, la pantalla de feed, la tabla de modos con la nueva definición, el paso "elegir fotos" de la importación, los estados vacíos y de error, y pasar la paleta a un DESIGN.md con tokens que use la app.

## 4. Stack y arquitectura

| Capa | Herramienta | Nota |
|---|---|---|
| App | Expo (React Native + TypeScript, Expo Router), i18n es/en desde E0 | Un solo código para Android y web |
| iPhone | PWA: la versión web de Expo, instalable desde Safari | Sin cuenta de Apple ni Mac |
| Hosting web | Cloudflare Workers | PWA, privacidad, términos y borrado de cuenta |
| Backend | Supabase: Auth, Postgres + PostGIS, RLS | `zona_en`, `detectar` y `confirmar` como **RPC de Postgres**, porque las llamadas a la API son ilimitadas |
| Edge Functions | Solo para la URL firmada de R2 y SafeSearch | |
| Fotos y contornos | Cloudflare R2 | No cobra la salida de datos |
| Globo 3D | `react-globe.gl` (MIT, sobre Three.js) en un componente DOM de Expo | Ver 4.1 |
| Moderación | Google Cloud Vision SafeSearch | Filtro automático para el contenido de usuarios |
| Errores | Expo Observe | |
| Respaldos | `supabase db dump` semanal con GitHub Actions hacia R2 | El plan Free no trae backups |

### 4.1 Globo 3D

- **Requisito:** 3D sí o sí, en Android y en iPhone. No hay plan B en 2D.
- **Base:** `react-globe.gl`, un globo abierto (MIT) que ya trae rotación, zoom, polígonos y pines. Claude Code lo rediseña con la paleta, el material, la luz y las animaciones de la sección 3.
- **Un solo globo:** en la PWA corre directo; en Android, dentro de un webview con un componente DOM de Expo (`'use dom'`).
- **Blender:** no dibuja las zonas, porque tienen que cambiar de color según lo desbloqueado y salir de los mismos límites que usa la base. Es opcional, para texturas o relieve decorativos.
- **Alternativa:** MapLibre GL JS, también 3D en web, si el rendimiento falla o si hace falta un zoom tipo mapa de calles.
- **Spike (E0):** pintar unas 4.000 regiones y 200 pines en un Android de gama media y en mi iPhone. Pasa si gira a 30 fps o más y carga en menos de 3 s.
- **Skills:** plugin oficial de Expo (`claude plugin install expo@claude-plugins-official`, incluye `expo-dom`) y `cloudai-x/threejs-skills`, que es de la comunidad y hay que leer antes de instalar.

**Flujos clave**
- **Desbloqueo:** la app envía lat, lng, precisión y simulada a la RPC `detectar`, que valida, crea el pendiente y descarta las coordenadas. `confirmar` lo convierte en `unlocks` y `actividad`.
- **Subida de foto:**
  1. La app comprime la foto y le quita el EXIF.
  2. Una Edge Function entrega una URL firmada de R2.
  3. La app sube la foto directo a R2.
  4. La Edge Function corre SafeSearch y cambia el `estado` a visible u oculta.
- **Lectura del globo:** contornos estáticos desde R2 (con caché) e IDs desbloqueados desde la base.

## 5. Modelo de datos (Postgres)

| Tabla | Campos clave | Nota |
|---|---|---|
| profiles | id, username, nombre, avatar, es_privado, modo_juego, idioma | modo_juego: viajero o explorador |
| zones | id, nombre_es, nombre_en, nivel, padre_id, pais, centroide | nivel: pais o region (comuna después del MVP) |
| zone_parts | zone_id, geom | Viene de `ST_Subdivide`; índice GIST; solo para búsqueda |
| unlocks | user_id, zone_id, metodo, fecha | PK (user_id, zone_id); metodo: gps, recuerdo o foto_exif |
| pendientes | user_id, zone_id, alternativas, detectado_en, expira_en | PK (user_id, zone_id); solo lo ve su dueño; vence a las 24 h y se borra con una tarea programada |
| photos | id, user_id, zone_id, periodo, key_r2, estado, likes_count, pin_publico, visible_desde | periodo = primer día del mes; estado: pendiente, visible u oculta |
| photo_pins | photo_id, user_id, punto | Punto exacto; RLS solo para el dueño |
| fuentes_zonas | pais, fuente, licencia, credito, url | Alimenta la pantalla de créditos |
| follows | seguidor_id, seguido_id, estado | estado: pendiente o aceptado |
| likes | user_id, photo_id | |
| actividad | id, actor_id, tipo, zone_id, ref_id, fecha | Feed; índice (actor_id, fecha) |
| profile_stats | user_id, contadores por nivel y verificados/recuerdo | Se mantiene con triggers |
| blocks, reports | autor, objetivo, motivo, estado | Moderación |

**Funciones y reglas**
- `zona_en(lat, lng)` devuelve país y región con `ST_Contains` sobre `zone_parts`.
- `detectar(lat, lng, precision, simulada)` aplica las validaciones de 2.1, crea el pendiente y no guarda coordenadas.
- `confirmar(zone_id)` exige un pendiente vigente y solo acepta su zona o una de sus alternativas.
- `puede_ver(dueño)` es verdadera si el contenido es tuyo, si la cuenta es pública o si sigues al dueño con la solicitud aceptada, y nunca si hay un bloqueo. La usan **todas** las reglas RLS.
- `likes_count` y los contadores por nivel se mantienen con triggers.
- El esquema cambia solo con migraciones (D7).

**Medidas (Postgres 16, con datos de prueba e índices):** una foto ocupa unos 310 B, un desbloqueo unos 170 B y un me gusta unos 175 B. Eso da unos 9 KB por usuario activo al mes. Las geometrías se estimaron en 130 MB fijos; hay que **medirlas en la E1** con `pg_total_relation_size`.

## 6. Etapas

Las etapas avanzan por hitos, sin fecha. Las semanas son estimaciones a unas 8 h por semana. Cada etapa termina cuando cumple su "listo cuando" (P9). Las técnicas de IA de cada etapa están en plan-decisiones.md.

### E0 · Preparación (~1 sem)
- [x] Cerrar las preguntas abiertas de este archivo
- [ ] Escribir los ADR de lo decidido el 25 dic, con mis palabras
- [x] Aviso de derechos reservados en el README (repo sin licencia)
- [x] Proyecto Expo con TypeScript, Expo Router e i18n es/en; `name: Incógnita`, `slug: incognita`, `ios.bundleIdentifier` y `android.package` = `io.github.bato21.incognita`, `scheme: incognita`
- [x] Cerebro `docs/brain/`, CLAUDE.md/AGENTS.md, hook de sesión, estilo mentor, /debatir y guardian-norte
- [x] Secret scanning y push protection en GitHub
- [x] Proyecto Supabase **dev** con PostGIS (el bucket R2 pasa a la E3)
- [x] DESIGN.md con los tokens de la paleta
- [x] PWA mínima en Cloudflare Workers, instalada en mi iPhone
- [ ] Spike del globo 3D (4.1)
- [x] Spike de ubicación en la PWA instalada: pasa con condiciones ([resultado](spikes/ubicacion-pwa.md))
- [ ] Spike de lectura de ubicación en las fotos elegidas (PWA en iPhone y Android)

Listo cuando: la app vacía corre en el emulador Android y en mi iPhone como PWA, y los tres spikes tienen su conclusión escrita.

### E1 · Zonas (~2 sem)
- [ ] Elegir la fuente de cada país (`fuentes_zonas`) y revisar que el nivel sea el esperado
- [ ] Descargar los límites, simplificarlos y cargar `zones` y `zone_parts` con índice GIST
- [ ] Generar los contornos estáticos por nivel y subirlos a R2
- [ ] TDD: escribir los 20 puntos de prueba (incluidos bordes entre regiones y entre países) **antes** que `zona_en`
- [ ] Medir el tamaño real de las geometrías
- [x] MCP de Supabase solo contra dev, en solo lectura

Listo cuando: cualquier punto del mundo devuelve su país y región en menos de 0,5 s y las geometrías pesan menos de 200 MB.

### E2 · Desbloquear (~3 sem)
- [ ] Primer APK de desarrollo con las dependencias nativas del MVP
- [ ] Login con email y Google
- [ ] Registro de 3 pasos: cuenta, modo de juego y permisos
- [ ] Flujo completo de 2.1 (aviso, contador de 24 h, globito, confirmar y corregir) con antitrampa
- [ ] Globo con zonas pintadas según el modo y contadores
- [ ] Modo recuerdo manual

Listo cuando: desbloqueo 3 regiones reales sin falsos positivos (con ubicación simulada en dev para las lejanas) y cambiar de modo no pierde datos, y un pendiente se puede registrar fuera de la zona antes de 24 h y no después.

### E3 · Fotos (~3 sem)
- [ ] Selector del sistema y cámara; mes y año sugeridos
- [ ] Comprimir y quitar EXIF, verificado con exiftool (primera skill)
- [ ] Bucket R2, URL firmada, miniaturas y SafeSearch
- [ ] Página de lugar con fotos por mes y año; perfil-portafolio
- [ ] Importar viajes pasados desde las fotos elegidas, como recuerdo

Listo cuando: subo 30 fotos de 5 zonas, no queda GPS en ninguna, el portafolio carga rápido con datos móviles, y al importar 50 fotos con ubicación se detectan bien sus zonas en Android y en la PWA (o según lo que concluya el spike de la E0).

### E4 · Social (~3 sem)
- [ ] Perfil público o privado, seguir y solicitudes
- [ ] Feed simple sobre `actividad`
- [ ] Página pública de cada lugar, me gusta, push (Android y PWA instalada) y tarjeta para stories
- [ ] CI y revisión de Claude en cada PR
- [ ] Lista de 15–20 testers Android: conocidos primero y el resto en comunidades de testers

Listo cuando: 5 amigos la usan una semana y ven lo del resto.

### E5 · Seguridad y cumplimiento (~2 sem)
- [ ] Tests de RLS: nadie ve fotos privadas ajenas
- [ ] Reportar, bloquear y cola de moderación
- [ ] Borrado de cuenta en la app y en la web; política de privacidad, términos y contacto
- [ ] Edad mínima de 16 años
- [ ] Pantalla de créditos de los mapas
- [ ] Revisar que no haya marca registrada "Incógnita" en la clase de apps (INAPI en Chile) antes de pagar Google Play
- [ ] Revisar el estado de la Ley 21.719

Listo cuando: paso la checklist de la sección 7.

### E6 · Beta (~4 sem)
- [ ] Proyecto Supabase **prod**
- [ ] Beta abierta a conocidos: APK directo en Android y PWA en iPhone
- [ ] Firmar el APK con la misma clave que se registrará en Play, para que los testers no tengan que reinstalar
- [ ] Pagar Google Play (US$25) cuando la beta esté estable
- [ ] Prueba cerrada en Play con al menos 12 testers durante 14 días seguidos, subiendo al menos una actualización en ese tiempo

Listo cuando: siguen inscritos 12 o más testers tras 14 días y no hay crashes graves.

### E7 · Publicación (~2 sem)
- [ ] Ficha en es/en, capturas e ícono
- [ ] Página con la guía para instalar la PWA en iPhone
- [ ] Formulario de seguridad de datos de Play; clasificación por edad
- [ ] Cuenta demo con zonas y fotos ya cargadas, y notas para los revisores que expliquen el desbloqueo
- [ ] Solicitar acceso a producción en Play

Listo cuando: la app está gratis en Play Store y se instala en iPhone desde la web.

## 7. Publicación: checklist antes de enviar

- [ ] Reportar, bloquear y SafeSearch funcionando
- [ ] Correo de soporte visible en la app y en la ficha
- [ ] Borrado de cuenta en la app y página web de borrado declarada en Play
- [ ] Política de privacidad publicada
- [ ] Textos de los permisos de ubicación y fotos en es/en
- [ ] Créditos de los mapas visibles en la app
- [ ] Cuenta demo lista: el revisor probablemente no está en Chile
- [ ] Capturas de la app en uso

| | Google Play | iPhone (PWA) |
|---|---|---|
| Cuenta | US$25, pago único | No hace falta |
| Prueba previa | Obligatoria: 12 testers durante 14 días, más unos 7 días de revisión | No hace falta |
| Borrado de cuenta | En la app y en la web | En la app y en la web |

**APK:** se usa solo en la beta. En 2027 Google extiende la verificación de desarrolladores a todos los países, también para APK; la cuenta gratis llega a 50 dispositivos y la completa cuesta US$25.

## 8. Costos

**MVP en planes gratis:** US$25 una sola vez, por la cuenta de Google Play. Claude Pro ya lo pago.

**Escenarios** (costo del mes 12; supuestos: 20% de usuarios diarios, 6 fotos y 20 me gusta por usuario al mes):

| Usuarios activos al mes | 30 | 1.000 | 3.000 | 10.000 |
|---|---|---|---|---|
| Base de datos | 134 MB | 253 MB | 498 MB | 1,4 GB |
| Plan Supabase | Free | Free | Free | Pro (US$25) |
| R2 | US$0 | US$0,27 | US$1,12 | US$4,07 |
| SafeSearch | US$0 | US$7,50 | US$25,50 | US$88,50 |
| **Total** | **US$0** | **~US$8** | **~US$27** | **~US$118** |

- **Free** sirve para desarrollo, beta y lanzamiento. Ojo: se pausa tras una semana sin actividad.
- **Pasar a Pro** cuando la base supere ~400 MB o el egress ~4 GB al mes, sin esperar al límite, porque al pasarlo la base queda en solo lectura. Hay que dejar activado el tope de gasto.
- **El riesgo de costo es SafeSearch**, no la base. Si crece, conviene filtrar solo las fotos públicas o las de cuentas nuevas, revisando que siga cumpliendo con Play. Como la foto es opcional al desbloquear, este costo no crece con cada desbloqueo.

## 9. Riesgos

| Riesgo | Mitigación |
|---|---|
| El alcance crece (modos, importar, grupos, hitos) | MVP congelado; cada idea nueva va a la sección 10 |
| El globo 3D no rinde en React Native | Spike en E0; menos detalle en los contornos lejanos y, si no basta, MapLibre GL JS (también 3D) |
| No se puede leer la ubicación de las fotos elegidas | Spike en E0; si Android la redacta, pedir `ACCESS_MEDIA_LOCATION` y justificarlo en el formulario de Play |
| La PWA falla con la ubicación o la gente no sabe instalarla | Spike en E0 y guía de instalación dentro de la web; si no funciona, reevaluar TestFlight (US$99 al año) |
| Ubicación falsa, sobre todo en la PWA | Validaciones de 2.1 y reportes; aceptar que no será perfecto |
| Revelar dónde está alguien | Solo mes y año, sin EXIF; pin redondeado a ~1 km y nunca el mismo día |
| Fotos inapropiadas | SafeSearch, reportes, bloqueo y respuesta a cada reporte en menos de 48 h |
| La base se llena por las geometrías | Medir en E1 y simplificar más si pasan de 200 MB |
| Supabase se pausa o no hay backups | Dump semanal y Pro al lanzar si hace falta |
| Un límite de región mal dibujado | Fuente por país, 20 puntos de prueba, "No es aquí" y correcciones a mano |
| Faltan testers Android | Reclutar desde la E4 |
| Ley 21.719 | Consentimiento explícito, borrado real y edad mínima de 16; revisar la vigencia en E5 |
| Rechazo en las tiendas | Checklist y cuenta demo |

## 10. Después del MVP (en orden sugerido)

1. **Grupos y globos compartidos.** Ya prototipados; es lo primero después de publicar.
2. Modo Argonauta: comunas de Chile, segundo nivel administrativo del mundo y luego pueblos, islas, recintos e hitos desde OSM.
3. Comentarios con moderación.
4. Perfil web público.
5. Resumen anual para compartir.
6. Retos (16 regiones, 346 comunas) y alianzas con municipios.
7. Monetización opcional sin anuncios ni suscripción obligatoria (P6), por ejemplo pósters o libros impresos.

## Decisiones cerradas

**25 dic 2026**

| # | Tema | Decisión |
|---|---|---|
| Q5 | Grupos y globos compartidos | Fuera del MVP, pero planeados como lo primero después |
| Q7 | Globo | 3D sí o sí; base `react-globe.gl` rediseñada, sujeta al spike de la E0 |
| Q8 | Límites del mundo | El más preciso por país: geoBoundaries de base, Natural Earth de complemento, con créditos en la app |
| Q9 | Licencia del repo | Sin licencia: se puede ver, pero no reutilizar |
| Q11 | Aviso descartado | Pendiente de 24 h con contador; al descartarlo queda un globito flotante |
| Q12 | Pin por foto | Exacto para el dueño, ~1 km para los demás, nunca el mismo día |
| Q14 | iPhone | PWA, sin App Store |
| Q15 | Android | APK en la beta y Play Store al lanzar |
| Q16 | Backend y hosting | Supabase, Cloudflare R2 y Cloudflare Workers |

**7 nov 2026:** Q1 (foto opcional), Q2 (el modo define la unidad desbloqueable y se guarda siempre lo más fino), Q3 (sin Argonauta en el MVP), Q4 (importar entra al MVP, con fotos elegidas), Q6 (feed simple), Q10 (nombre: Incógnita) y Q13 (bundle id: `io.github.bato21.incognita`).

## Fuentes

- [Google: verificación de desarrolladores Android](https://support.google.com/android-developer-console/answer/16561738)
- [react-globe.gl](https://github.com/vasturiano/react-globe.gl) · [MapLibre: globo solo en web](https://maplibre.org/roadmap/maplibre-gl-js/globe-view)
- [Skills de Expo](https://docs.expo.dev/skills/) · [threejs-skills](https://github.com/cloudai-x/threejs-skills)
- [geoBoundaries](https://github.com/wmgeolab/geoBoundaries) · [Natural Earth](https://github.com/nvkelso/natural-earth-vector)
- [Reporte de fallas de ubicación en PWA con iOS 26](https://developer.apple.com/forums/thread/804381)
- [Google Play: requisitos de prueba para cuentas personales nuevas](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB)
- [Google Play: permisos de fotos y videos](https://support.google.com/googleplay/android-developer/answer/14115180)
- [Google Play: borrado de cuenta](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Precios de Supabase](https://supabase.com/pricing) · [Tope de gasto](https://supabase.com/docs/guides/platform/billing-faq)
- [Precios de Cloudflare R2](https://developers.cloudflare.com/r2/pricing/)
- [Precios de Expo (EAS)](https://expo.dev/pricing)
- [Precios de Cloud Vision](https://cloud.google.com/vision/pricing)
- [expo-location: campo mocked](https://unpkg.com/expo-location@55.1.8/build/Location.types.d.ts)
- [geoBoundaries frente a GADM](https://atlas.co/data-sources/geo-boundaries/)
- [chilemapas: comunas con datos INE y SUBDERE](https://search.r-project.org/CRAN/packages/chilemapas/chilemapas.pdf)
- [Ley 21.719 (BCN)](https://www.bcn.cl/leychile/navegar?i=1209272)
- [Proyecto de prórroga de la Ley 21.719 (Diario Constitucional)](https://www.diarioconstitucional.cl/estudios-juridicos/alerta-legal-proyecto-posterga-entrada-en-vigencia-de-ley-de-proteccion-de-datos-personales-por-carla-illanes/)
- [Heatmap de Strava y bases militares (CNBC)](https://www.cnbc.com/2018/01/28/global-heat-map-for-joggers-exposing-sensitive-us-military-information.html)
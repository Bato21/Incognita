# Plan · decisiones de la entrevista (28 oct 2026, actualizado el 25 dic 2026)

Complementa docs/plan-mvp.md. Si algo choca, manda este archivo.

## Polo norte (borrador de 00-norte.md)

**Para qué:** una app publicada en Google Play e instalable en iPhone como PWA, construida por mí solo con agentes de IA, que mis amigos usan y que entiendo al 100%. Es una pieza de portafolio.

**Para quién, primero:** Para futuros usuarios, jovenes de 18 a 40 años, personas viajeras que quieran dejar plasmado sus viajes y ver a lo largo del tiempo que partes  del mundo han descubierto.

**Desempate:** entender todo no se negocia. Si algo no alcanza, cede el plazo, no el entendimiento.

**Éxito**
- Publicada en Play Store e instalable en iPhone.
- Al menos 200 personas la usan un mes después de publicar. 
- Puedo explicar sin mirar cualquier parte: arquitectura, RLS, antitrampa y subida de fotos.

**Plazo:** por hitos, sin fecha. Las semanas del plan son estimaciones a ~8 h por semana; mis horas son variables.

**Principios del producto**
- P1. Desbloquear exige haber estado ahí: una lectura al abrir la app, sin GPS en segundo plano, y 24 h para registrarlo.
- P2. Nunca se guarda tu ubicación en vivo: solo usuario, zona y fecha. La de tus fotos se guarda solo con tu consentimiento, y el punto exacto lo ves solo tú.
- P3. Privado por defecto; lo público se muestra por mes y año, nunca en tiempo real.
- P4. Los recuerdos se ven distintos y no cuentan en las estadísticas verificadas.
- P5. Bilingüe es/en desde el día 1.
- P6. Gratis de operar hasta tener usuarios reales. La app debe ser gratuita, de ninguna manera puede ser obligatorio ver anuncios o una suscripción. 

**Principios del proceso**
- P7. Nada entra a main si no lo puedo explicar.
- P8. Toda decisión cara de revertir pasa por /debatir y queda en un ADR.
- P9. Una etapa a la vez; termina cuando cumple su "listo cuando".
- P10. Repo público: cero secretos en git.

**No-objetivos del MVP:** grupos (planeados como lo primero después), comentarios, mensajes, pueblos y localidades, perfil web, monetización.

## Decisiones nuevas (cada una será un ADR)

| # | Decisión | Por qué |
|---|---|---|
| D1 | Modo recuerdo en cualquier momento, con estilo propio y fuera de las estadísticas verificadas | Evita el mapa vacío y cubre cuando olvidé tocar el botón |
| D2 | Código en inglés; app en es/en con i18n desde E0; cerebro en español | Las tiendas y los permisos piden inglés igual |
| D3 | Repo público desde el primer commit | Portafolio desde el día 1 |
| D4 | Diseño en Claude Design: sistema de diseño + 5 pantallas; Claude Code lo implementa | Diseño resuelto antes de codificar pantallas |
| D5 | iPhone como PWA, sin App Store, sin cuenta de Apple y sin Mac (reemplaza el plan del Mac de un amigo) | US$0 y un solo código; a cambio, antitrampa más débil en iPhone |
| D6 | Modelo opusplan: Opus en plan mode, Sonnet al implementar | Plan Pro: estirar límites compartidos con claude.ai |
| D7 | Supabase: proyecto dev ahora, prod en E6; el esquema cambia solo con migraciones; MCP solo contra dev y en solo lectura | Nunca exponer datos reales al agente |
| D8 | Android: APK en la beta y Play Store al lanzar (US$25, una vez) | Se paga solo cuando la app ya funciona |
| D9 | Globo 3D sí o sí, con `react-globe.gl` como base rediseñada | Un solo globo para Android y web; se confirma con el spike de la E0 |
| D10 | Mapas: la fuente más precisa por país (geoBoundaries y Natural Earth), con créditos | Ninguna gana en todos los países |
| D11 | Repo público sin licencia | Sirve de portafolio y se puede abrir después; al revés es difícil |
| D12 | Pin de foto exacto para el dueño y a ~1 km para los demás, nunca el mismo día | Precisión sin revelar dónde está alguien |
| D13 | Aviso de desbloqueo con contador de 24 h y globito flotante | No se pierde un lugar por estar ocupado al llegar |
| D14 | Supabase, Cloudflare R2 y Cloudflare Workers | Login, PostGIS y permisos por fila en US$0; es Postgres, se puede migrar |

D8 a D14 se decidieron el 25 dic 2026 (ese mismo día D14 cambió de Cloudflare Pages a Workers, porque `wrangler deploy` publica ahí y los archivos estáticos también son gratis); falta escribir sus ADR con mis palabras (E0). Nombre: **Incógnita** · bundle id `io.github.bato21.incognita` (decidido el 7 nov 2026; ver plan-mvp.md). El repo también se llama Incognita.

## iPhone como PWA

- **Día a día:** emulador Android en mi PC, y mi iPhone abriendo una vista previa en Cloudflare Workers. Tiene que ser HTTPS, porque la ubicación no funciona sin eso.
- **Instalación:** Safari → Compartir → Agregar a inicio. La web muestra una guía con esos pasos.
- **Qué cambia frente a Android:** no se detecta la ubicación simulada, y las push solo llegan con la app instalada en la pantalla de inicio.
- **Qué hay que probar en la E0:** la ubicación con la PWA instalada y si se puede leer la ubicación de las fotos elegidas.
- **Si no funciona:** reevaluar TestFlight (US$99 al año).

## Cómo trabajo con el agente

- **Estilo mentor:** output style propio, basado en Explanatory. Explica el porqué de cada decisión y patrón, no es complaciente, discute cuando mi razonamiento es débil y me manda a fuentes primarias.
- **/debatir:** obligatorio en decisiones que van a ADR; a pedido en el resto. Protocolo:
  1. Claude plantea la decisión y qué está en juego.
  2. Doy mi postura antes de ver la suya.
  3. Claude presenta 2–3 alternativas con fuentes y hace de abogado del diablo.
  4. Investigo y defiendo.
  5. Se decide. El ADR lleva el porqué en mis palabras y qué nos haría cambiar de opinión.
- **Sesión:** un ítem por sesión. Plan mode → implementar → evidencia → guardian-norte → /cerrar-sesion.
- **Git:** una rama y un PR por ítem; desde E4, CI y revisión de Claude en cada PR; yo apruebo y mergeo.

## Etapas: cambios y técnica de IA

| Etapa | Cambios al plan | Técnica de IA |
|---|---|---|
| E0 | i18n es/en; diseño en Claude Design; secret scanning y push protection en GitHub; PWA mínima en mi iPhone; ADR de D8 a D14; spikes de globo, ubicación y fotos | Context engineering: cerebro, hook de sesión, estilo mentor, /debatir, guardian-norte |
| E1 | MCP de Supabase solo contra dev, en solo lectura | Subagentes de investigación; TDD: los 20 puntos se escriben antes que zona_en |
| E2 | Login con email y Google; primer APK de desarrollo; emulador Android; ubicación simulada solo en desarrollo | Verificación determinista: hook Stop que no deja cerrar con tests en rojo |
| E3 | Sin cambios | Mi primera skill (pipeline de fotos: comprimir, quitar EXIF, verificar) evaluada con claude plugin eval contra una línea base sin ella |
| E4 | Push probadas en Android y en la PWA instalada; lista de 15–20 testers Android con su correo de Google | GitHub Actions: CI y revisión de Claude en cada PR con el token de mi plan Pro |
| E5 | Pantalla de créditos de mapas; revisar la marca en INAPI | Evals del guardián: diffs con trampas sembradas (guardar coordenadas, tabla sin RLS, GPS en segundo plano) y medir cuántas detecta; subagente de seguridad |
| E6 | Beta con APK y PWA; pagar Google Play; prueba cerrada en Play; proyecto Supabase prod | Workflow programado que resume el feedback de testers y abre issues |
| E7 | Sin cambios | Retro: podar instrucciones con aprendizajes-ia.md y /doctor prompt-audit |

## Costos y riesgos que cambian

**Costos**
- Claude Pro ya lo pago. Claude Code, la revisión en GitHub y las evals gastan el mismo límite que el chat; revisar /usage.
- Google Play (US$25, una vez) en E6. Apple ya no se paga.

**Riesgos**
- La PWA falla con la ubicación o las fotos en iPhone: se comprueba en la E0, antes de construir encima.
- Faltan testers Android: reclutar 15–20 desde E4.
- El debate frena demasiado: solo es obligatorio en decisiones que van a ADR.
- Repo público con un agente en CI: la acción solo se dispara con mis PRs y comentarios; los forks no reciben secretos.
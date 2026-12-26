# Estado

Lo lee cada sesión al empezar (hook `SessionStart`). Lo actualiza `/cerrar-sesion`. Máximo unas 40 líneas: lo viejo se borra, git lo recuerda.

**Etapa:** E0 · Preparación

**Hecho**
- App mínima en el emulador Android y como PWA en el iPhone: https://incognita.incognita.workers.dev
- Supabase `incognita-dev` con PostGIS; MCP en solo lectura
- Subagentes, estilo mentor, `/debatir`, `/cerrar-sesion`, cerebro y `DESIGN.md`

**Falta para cerrar la E0**
1. Spike de ubicación en la PWA: `docs/prompts/e0-spike-ubicacion-pwa.md`
2. Spike de ubicación en las fotos: `docs/prompts/e0-spike-ubicacion-fotos.md`
3. Spike del globo: `docs/prompts/e0-spike-globo.md`
4. El porqué de los ADR D8 a D14, en palabras de la persona: `docs/brain/adr/`

**Ojo**
- El PC tiene 7,4 GB de RAM: no correr a la vez el emulador, Metro y otras cosas pesadas.
- El emulador no sirve para medir los fps del globo: hace falta un Android físico.
- La cuenta de Claude tiene otro conector de Supabase que puede escribir. No usarlo (D7).

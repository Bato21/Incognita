# Estado

Lo lee cada sesión al empezar (hook `SessionStart`). Lo actualiza `/cerrar-sesion`. Máximo unas 50 líneas: lo viejo se borra, git lo recuerda. Mapa del cerebro: `docs/brain/README.md`.

**Al 30 dic 2026. Etapa: E0 · Preparación.** El desarrollo sigue en el PC con Windows: `docs/brain/entorno-windows.md`.

**Hecho**
- App mínima en el emulador Android y como PWA en el iPhone: https://incognita.incognita.workers.dev
- Supabase `incognita-dev` (Ohio) con PostGIS; MCP en solo lectura
- Subagentes, estilo Mentor, `/debatir`, `/cerrar-sesion`, cerebro y `DESIGN.md`

**Falta para cerrar la E0.** El código de los spikes está listo; falta lo que solo puede hacer la persona. Pasos exactos en cada archivo.
1. `docs/spikes/ubicacion-pwa.md`: pruebas hechas, 36 de 36 lecturas. Falta una respuesta: en la apertura de las 7:56, ¿Mapas marcó donde la persona estaba o donde estaba antes de salir? Con eso se decide D5.
2. `docs/spikes/ubicacion-fotos.md`: prueba en el iPhone. Android pasa con condiciones, solo en emulador.
3. `docs/spikes/globo.md`: medir en el iPhone y en un Android físico. Decide D9.
4. `docs/brain/adr/`: el porqué de D8 a D14, en palabras de la persona (`/debatir D8`).

Cuando llegue un resultado: completar ese archivo, cambiar su estado a cerrado, ajustar los planes y abrir un PR.

**Por decidir**
- R2: el plan crea el bucket en la E3, pero la E1 sube ahí los contornos y la E2 los usa. Recomendación: crearlo en la E1.
- iPhone: el permiso de ubicación no se puede quitar solo para Incógnita. Recomendación: un interruptor propio dentro de la app (P2).
- E3: en los Android sin la función nueva del selector, usar el respaldo con su pregunta confusa o asignar el lugar a mano.

**Errores conocidos**
- Pantalla en blanco justo después de publicar: si el navegador pide un `.js` de la versión anterior, Cloudflare responde la página HTML con código 200. Lo causa `not_found_handling` en `wrangler.jsonc`. Afecta a la app publicada. Arreglar antes de la beta.

**Ojo**
- Las ramas `spike/*` no se mergean.
- El emulador no sirve para medir los fps del globo.
- La cuenta de Claude tiene otro conector de Supabase que puede escribir. No usarlo (D7).
- Supabase Free se pausa tras una semana sin actividad; se reactiva en el panel.

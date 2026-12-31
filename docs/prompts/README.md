# Prompts por sesión

Un archivo por ítem de desarrollo. Se abre una sesión nueva en el repo y se le dice: "Sigue `docs/prompts/<archivo>`".

## Reglas de los spikes

- Un spike responde una pregunta con evidencia. No construye la feature.
- El código vive en una rama `spike/<tema>` que se sube y **no** se mergea.
- La conclusión va en `docs/spikes/<tema>.md`, en otra rama desde `main`, con su propio PR.
- La conclusión trae: pregunta, respuesta en una línea (pasa, no pasa o pasa con condiciones), tabla de pruebas (dispositivo, versión del sistema, resultado), qué cambia en el plan y qué quedó sin probar.
- Lo que no se probó en un dispositivo real se marca como no probado.
- Para probar en el iPhone se usa una URL de versión, sin reemplazar la app publicada: `npm run build:web && npx wrangler@4 versions upload --preview-alias <tema>`. La URL es pública: nada de datos personales en el código.
- El avance se guarda en ese mismo archivo, con "Estado: en curso", y se sube. Las notas fuera del repo se pierden al cambiar de PC.
- En un PC con poca memoria, de a un spike por vez.
- Antes de usar una API de Expo, se busca con `npx @expo/agent-cli docs:search`. Las dependencias se instalan con `npx @expo/agent-cli install`.

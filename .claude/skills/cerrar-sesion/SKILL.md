---
name: cerrar-sesion
description: Cierra la sesión de trabajo con evidencia, cerebro al día y PR listo.
disable-model-invocation: true
---

1. **Evidencia.** Corre `npm run check` y muestra el resultado. Si algo falla, arréglalo o di qué queda roto.
2. **Guardián.** Si hay cambios frente a `main`, pasa el diff por `guardian-norte`. Con BLOQUEA no se sigue: se corrige o se debate.
3. **Entender (P7).** Haz dos preguntas sobre lo que se construyó y espera las respuestas. Si una falla, explícalo antes de seguir.
4. **Cerebro.** Actualiza `docs/brain/estado.md`: qué quedó hecho, qué sigue y qué hay que saber. Borra lo que ya no sirve. Marca en `docs/plan-mvp.md` solo lo que tenga evidencia. Si hubo un aprendizaje real sobre trabajar con IA, agrega una línea en `docs/brain/aprendizajes-ia.md`.
5. **PR.** Haz commit, sube la rama y abre el PR con qué cambió, cómo se comprobó y qué falta. Una rama y un PR por ítem. El merge lo hace la persona.

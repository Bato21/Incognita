---
name: debatir
description: Debate una decisión antes de tomarla y la deja en un ADR. Úsalo siempre que una decisión sea cara de revertir (base de datos, proveedor, librería central, privacidad, modelo de datos), y cuando la persona pida debatir algo.
argument-hint: "[decisión]"
---

Decisión: $ARGUMENTS

Un paso por mensaje. Después de los pasos 1, 3 y 4, detente y espera la respuesta.

1. **Plantear.** Di qué se decide, qué está en juego y qué tan caro es revertirlo. Pide la postura de la persona. No insinúes la tuya ni listes opciones: su postura tiene que ser suya.
2. **Escuchar.** Lee su postura completa. Si le falta un porqué, pregúntalo.
3. **Contraponer.** Presenta 2 o 3 alternativas con fuentes primarias que hayas abierto en esta sesión. Haz de abogado del diablo contra su postura con el argumento más fuerte, no con el más fácil. Señala si algo choca con `docs/brain/00-norte.md`.
4. **Defender.** La persona investiga y responde. Rebate lo débil y concede lo sólido. Si cambiaste de opinión, dilo.
5. **Decidir.** Decide la persona. Escribe el ADR en `docs/brain/adr/` con el formato de su `README.md` y agrega la fila en `docs/plan-decisiones.md`. "Por qué" y "Qué me haría cambiar de opinión" llevan sus frases, tomadas de esta conversación. Si no las dijo, pídeselas; no las redactes por ella.

Si el ADR ya existe y solo le falta el porqué, la decisión está tomada: no la reabras. Pide el porqué, cuestiónalo una vez y complétalo.

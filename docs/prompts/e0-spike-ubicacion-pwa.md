# Spike E0: ubicación en la PWA instalada

Lee antes `docs/prompts/README.md` (reglas de los spikes), `docs/brain/00-norte.md` y las secciones 2.1 y 9 de `docs/plan-mvp.md`.

## Pregunta

¿La PWA instalada en la pantalla de inicio del iPhone entrega una ubicación usable al abrirla, de forma confiable? Hay [reportes de fallas en iOS 26](https://developer.apple.com/forums/thread/804381). Si no funciona, el plan de iPhone sin App Store (D5) se reevalúa.

## Qué construir

Una pantalla de prueba, solo en la rama del spike, que con un botón pida la ubicación una vez y muestre: permiso, latitud, longitud, precisión en metros, tiempo de respuesta, si corre instalada o en Safari, y el error completo si falla. Más un historial de intentos en pantalla que se pueda copiar.

Usa `expo-location` (incluye web). Si falla en la PWA, compara con `navigator.geolocation` directo para saber si el problema es de la librería o de iOS.

Nada se envía a ningún servidor ni se guarda en disco (P2).

## Qué probar en el iPhone

La persona hace las pruebas; dale los pasos de a uno y espera el resultado.

1. En Safari, sin instalar.
2. Instalada: primera vez, aceptando el permiso.
3. Instalada: cerrar del todo y volver a abrir, 5 veces. ¿Vuelve a pedir permiso?
4. Instalada: volver desde segundo plano.
5. Instalada: con "Ubicación exacta" apagada.
6. Instalada: permiso rechazado. ¿Se puede volver a pedir o hay que ir a Ajustes?
7. Al aire libre y bajo techo.

La URL de versión es otro origen: tiene su propio permiso y se instala aparte de la app publicada.

## Pasa si

Instalada, responde en al menos 9 de cada 10 intentos, en menos de 10 s, y al aire libre con precisión de 100 m o mejor (el corte de 2.1).

## Listo cuando

`docs/spikes/ubicacion-pwa.md` tiene la conclusión con la tabla de intentos, sin coordenadas reales (el repo es público), y dice si D5 se mantiene. Si no pasa, no elijas la salida: propón `/debatir`.

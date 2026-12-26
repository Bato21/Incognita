# Spike E0: globo 3D

Lee antes `docs/prompts/README.md` (reglas de los spikes), `DESIGN.md` y las secciones 2.3 y 4.1 de `docs/plan-mvp.md`. Usa las skills `expo-dom`, `threejs-performance` y `threejs-geometry`.

## Pregunta

¿`react-globe.gl` puede pintar el mundo por regiones con fluidez en Android y en el iPhone, con un solo código? Confirma o descarta D9. El globo es 3D sí o sí: no hay plan B en 2D.

## Qué construir

Una pantalla de prueba, solo en la rama del spike, con un globo que:

- dibuje unas 4.000 regiones (Natural Earth, primer nivel administrativo, simplificado) y 200 pines inventados;
- pinte unas 50 regiones como desbloqueadas y permita cambiar su color al tocarlas;
- gire solo, se arrastre y haga zoom con los dedos;
- use los colores de `DESIGN.md`, sin halo;
- muestre en pantalla los fps (promedio y peor segundo), el tiempo de carga y la cantidad de draw calls.

En la web corre directo. En Android va dentro de un componente DOM de Expo (`'use dom'`), que en el SDK 58 usa `@expo/dom-webview`; comprueba en la documentación si Expo Go alcanza.

El archivo de regiones se genera con un script que descarga y simplifica los datos. Anota su peso comprimido: cuenta para el tiempo de carga.

## Cómo medir

1. Empieza con pocas regiones y sube: 200, 1.000, 4.000. Así se ve dónde se rompe.
2. Mide 30 s girando solo y 30 s arrastrando, con un build de producción, no de desarrollo.
3. Mide carga en frío, desde abrir hasta ver el globo pintado.

**Dispositivos:** el iPhone de la persona y un Android físico de gama media. El emulador sirve para ver que funciona, no para medir fps. Si no hay un Android físico, dilo al empezar y deja esa parte como no probada.

## Pasa si

Gira a 30 fps o más y carga en menos de 3 s, en ambos teléfonos, con las 4.000 regiones y los 200 pines.

Si no pasa, prueba en este orden y mide cada cambio: contornos más simples, unir geometrías para bajar los draw calls, y mostrar solo países de lejos y regiones de cerca. Si aun así no pasa, haz la misma prueba con MapLibre GL JS.

## Listo cuando

`docs/spikes/globo.md` tiene la tabla de mediciones por teléfono y cantidad de regiones, una captura, y dice si D9 se confirma y con qué nivel de detalle. Si D9 cambia, propón `/debatir`.

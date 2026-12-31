# Spike E0: globo 3D

**Estado: en curso.** Falta medir en teléfonos. Código en la rama `spike/globo`, que no se mergea. Encargo: [e0-spike-globo.md](../prompts/e0-spike-globo.md).

## Pregunta

¿`react-globe.gl` pinta unas 4.000 regiones y 200 pines a 30 fps o más, cargando en menos de 3 s, en Android y en el iPhone?

## Respuesta hasta ahora

D9 sin confirmar. La librería tal cual va lenta, pero uniendo todas las regiones en una sola malla dentro del mismo globo va fluida en el PC y en el emulador. La duda es la carga en Android.

## Lo medido (ninguno es un teléfono)

4.596 regiones de Natural Earth 10m (v5.1.2) y 200 pines.

| Dónde | Modo | Draw calls | fps | CPU por cuadro | Carga |
|---|---|---|---|---|---|
| Navegador del PC | Librería tal cual | 9.766 | 18 | 45 ms | 2,66 s |
| Navegador del PC | Una sola malla | 5 | 60 | 0,4 ms | – |
| Emulador Android 16 | Una sola malla | 5 | 58 | 0,4 ms | **5,52 s** |

En el emulador, 4,15 de los 5,52 s pasan antes de que el código del globo empiece a correr. Si un teléfono muestra lo mismo, simplificar contornos no basta: hay que acortar el arranque del webview.

| Contorno | Archivo de la librería | Malla unida |
|---|---|---|
| Simple (15 km) | 299 KB | 834 KB |
| Fino (5 km) | 735 KB | 2.169 KB |

![El globo en el emulador](globo-emulador.png)

## Qué tiene que saber el código

- **Una malla para todas las regiones.** Cada vértice lleva el número de su región y el color sale de una tabla; pintar una región cambia una celda. A cambio, el toque sobre una región se programa a mano (ya hecho en el spike).
- **El globo no guarda nada.** El webview de Expo no activa `localStorage` en Android. Las zonas desbloqueadas y la última posición le llegan como propiedades.
- **Orden de los vértices:** mapshaper escribe RFC 7946 y d3-geo espera el sentido contrario (opción `gj2008`).
- **Parpadeo de superficies de lejos:** lo causa el `near = 0,05` de globe.gl.

## Pruebas pendientes

**iPhone**, unos 10 minutos, sin modo de bajo consumo y con las demás apps cerradas:
1. Abrir https://globo-incognita.incognita.workers.dev/globo en una pestaña privada de Safari.
2. Tocar **4. unida simple 4596**, esperar la carga y tocar **Medir**: 30 s sin tocar y 30 s arrastrando.
3. Tocar dos o tres regiones y probar el zoom con dos dedos.
4. Repetir con las pruebas 5, 1, 2 y 3, en ese orden. La 3 puede cerrar la página: volver a abrirla.
5. **Copiar resultados**, y una captura.
6. Carga en frío: en Safari normal, elegir la prueba 4, agregar a inicio, cerrarla del todo y abrirla desde el ícono. Anotar la línea "carga en frío".

**Android físico de gama media**, sin ahorro de batería:
1. Instalar [este APK](https://expo.dev/artifacts/eas/4aD6zb-_35qCidkX9-wibtNta2KVFlwYEO6kPe3FCjw.apk). Si el enlace venció, compilar otro desde `spike/globo` con el perfil `spike` de EAS.
2. Elegir la prueba 4. Cerrar del todo y reabrir tres veces: cada una anota su carga en frío.
3. **Medir**, tocar regiones y probar el zoom. Ninguna de las dos últimas se ha comprobado en Android.
4. Repetir con 5, 1, 2 y 3, y **Compartir resultados**.

Sin un Android físico, D9 solo podría confirmarse para el iPhone.

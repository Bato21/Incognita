# Spike E0: ubicación en la PWA instalada

**Estado: casi cerrado.** Pruebas hechas; falta una respuesta de la persona (al final de la prueba 7). Código en la rama `spike/ubicacion-pwa`, que no se mergea. Encargo: [e0-spike-ubicacion-pwa.md](../prompts/e0-spike-ubicacion-pwa.md).

## Pregunta

¿La PWA instalada en el iPhone entrega una ubicación usable al abrirla, de forma confiable?

## Respuesta hasta ahora

**Pasa con condiciones, salvo un punto abierto.** Con el permiso concedido, 36 de 36 lecturas en la app instalada, todas en menos de 10 s. Al aire libre, 9 de 10 con 100 m o mejor. Condiciones: reintentar si la precisión es mala y aceptar que iOS puede volver a pedir permiso. Falta confirmar que la primera lectura tras moverse no sea la del lugar anterior; hasta entonces D5 no se da por confirmada.

## Pruebas

iPhone 11, iOS 26.6.1, del 25 al 26 de diciembre de 2026. Bajo techo. La prueba 7 tiene su propia sección.

| Prueba | Resultado | Precisión (m) |
|---|---|---|
| 1. Safari, sin instalar | 2 de 2; pidió permiso solo la primera vez | 35, 5 |
| 2. Instalada, primera vez | 3 de 3 | 4, 5, 5 |
| 3. Cerrar del todo y reabrir | 5 de 5, sin volver a pedir permiso; una tras 9 min cerrada | 28, 5, 17, 22, 96 |
| 4. Volver de segundo plano | 4 de 4 | 8, 26, 5, 5 |
| 5. "Ubicación exacta" apagada en Sitios web de Safari | No afecta a la instalada; a Safari sí | Instalada: 54, 5, 45, 5. Safari: 4368 |
| 6a. "Sitios web de Safari" en Nunca | La instalada sigue leyendo, 3 de 3 | 23, 5, 5 |
| 6b. Borrar y reinstalar | 3 de 3 sin pedir permiso: el permiso sobrevive a borrar la app | 46, 5, 5 |
| 6c. Apagar "Navegación por Internet dentro de apps" | 3 de 3 denegado; al encenderlo se recupera sola | 24 |
| 6d. Rechazar en el cuadro | No vuelve a preguntar en esa apertura; al cerrar y reabrir pregunta y funciona, 2 de 2 | 5, 5 |

## Qué tiene que hacer la app

- **Pasar `maximumAge` y un tiempo límite.** En web, `expo-location` acepta por defecto lecturas guardadas de cualquier antigüedad y no corta nunca.
- **Revisar la hora de cada lectura.** Aun pidiendo `maximumAge: 0`, iOS entregó lecturas de hasta 57 s.
- **Reintentar antes de rechazar.** Al aire libre, una lectura dio 120 m y la siguiente, 5 s después, 40 m. El corte del plan es 100 m.
- **No mirar la Permissions API para decidir qué mostrar.** Dice "falta preguntar" aunque el permiso ya esté dado. Hay que pedir la ubicación y ver qué pasa.
- **Tras un rechazo, decir "Cierra Incógnita y vuelve a abrirla".**
- **Explicar dónde se quita el permiso:** Localización → Servicios del sistema → Navegación por Internet dentro de apps. Vale para todas las páginas dentro de apps, no solo para Incógnita, y borrar la app no lo quita. Toca a P2.

## Prueba 7: al aire libre

Hecha en el mismo iPhone, días después de la 6d y sin reinstalar. 11 de 11 lecturas funcionaron, todas en menos de 1 s una vez dado el permiso.

| Hora | Momento | Precisión al abrir (m) | Al tocar el botón (m) | ¿Pidió permiso? |
|---|---|---|---|---|
| 7:53 | Antes de salir | 30 | – | Sí |
| 7:56 | Aire libre, apertura 1 | 25 | 25 | **Sí, otra vez** |
| 8:06 | Aire libre, apertura 2 | 17 | 17 | No |
| 8:10 | Aire libre, apertura 3 | 23 | 15 | No |
| 8:13 | Aire libre, apertura 4 | **120** | 40, a los 5 s | No |
| 8:18 | Aire libre, apertura 5 | 20 | 26 | No |

- **Precisión:** 9 de 10 lecturas al aire libre fueron de 100 m o mejor. La única mala se arregló sola a los 5 s. Reintentar deja de ser una sugerencia: sin eso, la app habría rechazado 1 de 5 aperturas.
- **Permiso:** no es permanente. iOS volvió a preguntar tras varios días, y otra vez 3 minutos después aunque la persona había aceptado. Luego dejó de preguntar. No se sabe por qué, ni cada cuánto lo repite. La app tiene que tratar ese cuadro como algo normal.

### Lo que falta: una respuesta

En la apertura de las 7:56, ¿el punto de Mapas cayó donde la persona estaba en ese momento, o donde estaba a las 7:53, antes de salir?

Esa lectura llegó en 0,0 s y con 0,0 s de antigüedad. Los datos no distinguen una ubicación nueva de una vieja con hora nueva; solo la persona lo sabe.

- **Donde estaba en ese momento:** el spike pasa y D5 se mantiene, con las condiciones de arriba.
- **Donde estaba antes:** revisar la hora no basta (P1). La app tendría que esperar una segunda lectura y comparar, y hay que debatirlo antes de cerrar.

La respuesta va sin coordenadas ni enlaces de Mapas: el repo es público.

## Sin probar

- Varios rechazos seguidos del permiso.
- Otros modelos de iPhone y otras versiones de iOS. En [este hilo](https://developer.apple.com/forums/thread/804381) reportan fallas en 26.0.1 y 27.

# Diseño

Fuente de los tokens visuales. En el código viven en [src/theme/colors.ts](src/theme/colors.ts); si cambia uno, cambia el otro. Las pantallas están en Claude Design.

## Color

Dos neutros y un acento, en ambos temas.

| Rol | Token | Oscuro | Claro |
|---|---|---|---|
| Fondo | `background` | `#161513` carbón cálido | `#F6F3EC` papel crema |
| Texto | `text` | `#ECE8E1` blanco hueso | `#1E1D1A` tinta |
| Acento | `accent` | `#9CC5A8` salvia | `#4E8A66` salvia |
| Botón principal, fondo | `text` | `#ECE8E1` | `#1E1D1A` |
| Botón principal, texto | `background` | `#161513` | `#F6F3EC` |

- El verde se usa casi solo en lo desbloqueado y en las selecciones.
- Sin colores fuera de esta tabla. Un estado nuevo se resuelve primero con los neutros.

**Contraste sobre el fondo** (WCAG pide 4,5 para texto y 3 para texto grande e íconos):

| | Oscuro | Claro |
|---|---|---|
| Texto | 14,9 | 15,2 |
| Acento | 9,5 | **3,7** |

En el tema claro el acento no alcanza para texto pequeño: solo texto grande, íconos y zonas del globo.

## Globo

3D, gira solo, se arrastra y hace zoom. Sin halo. Meridianos y fronteras tenues. Lo desbloqueado va en acento; los recuerdos llevan otro estilo (P4), todavía sin definir.

## Movimiento

Sobrio y fluido, con react-native-reanimated en el hilo nativo. Respeta la opción de reducir movimiento del sistema.

## Sin definir

Tipografía, espaciado, radios, el estilo de los recuerdos, y las pantallas pendientes de la sección 3 de [docs/plan-mvp.md](docs/plan-mvp.md).

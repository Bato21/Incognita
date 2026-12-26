# Incógnita

App gratuita para Android y iPhone (PWA) que desbloquea en un globo los lugares del mundo donde has estado. En preparación (etapa E0).

- Producto y etapas: [docs/plan-mvp.md](docs/plan-mvp.md)
- Principios: [docs/brain/00-norte.md](docs/brain/00-norte.md)
- Decisiones: [docs/plan-decisiones.md](docs/plan-decisiones.md)
- Diseño: [DESIGN.md](DESIGN.md)

## Desarrollo

Requiere Node 24 y, para Android, JDK 17 y Android Studio.

```bash
npm ci
npm run web       # navegador
npm run android   # emulador
npm run check     # tipos, lint y tests
```

Copia `.env.example` a `.env.local` para los valores locales. Nunca se suben claves.

## Derechos

© 2026 Baptiste Vial. Todos los derechos reservados. El código se publica solo para consulta; no se concede licencia para usarlo, copiarlo, modificarlo ni distribuirlo.

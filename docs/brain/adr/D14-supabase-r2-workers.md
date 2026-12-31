# D14. Supabase, Cloudflare R2 y Cloudflare Workers

- **Fecha:** 25 dic 2026
- **Estado:** decidido; falta el porqué en mis palabras

## Contexto

Hacen falta login, consultas geográficas, permisos por fila, fotos y hosting web, gratis hasta tener usuarios (P6).

## Decisión

Supabase para la base y el login, R2 para fotos y contornos, y Workers para la web. Al principio era Cloudflare Pages; cambió a Workers el 25 dic 2026 porque `wrangler deploy` publica ahí.

## Alternativas

Firebase; Postgres propio en un servidor; Supabase Storage en vez de R2; Cloudflare Pages.

## Por qué (en mis palabras)

_Pendiente._

## Qué me haría cambiar de opinión

_Pendiente._

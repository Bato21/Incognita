# Seguir en Windows

## Empezar

1. Instala en PowerShell lo que falte. Un comando por línea; si ya lo tienes, sáltalo:

   ```powershell
   winget install Git.Git
   winget install GitHub.cli
   winget install OpenJS.NodeJS.24
   winget install Microsoft.OpenJDK.17
   winget install Google.AndroidStudio
   ```

   Claude Code: la app de escritorio o `irm https://claude.ai/install.ps1 | iex`.

2. Abre una terminal nueva y clona en una ruta corta, sin espacios ni tildes. Las compilaciones de Android fallan con rutas largas:

   ```powershell
   git config --global core.longpaths true
   gh auth login
   git clone https://github.com/Bato21/Incognita.git C:\dev\Incognita
   cd C:\dev\Incognita
   npm ci
   npm run check
   ```

3. Abre Claude Code en esa carpeta y pega:

   > Sigue `docs/brain/entorno-windows.md` desde "Comprobar". Muéstrame primero qué falta y espera mi OK. Los logins los hago yo.

## Por qué estas versiones

- **Node 24**, no `OpenJS.NodeJS.LTS`: ese paquete instala la 26. El proyecto fija la 24 (`.nvmrc`) y con ella se probó el emulador; con la 26 solo se corrió `npm run check`, que pasa.
- **JDK 17:** es el que pide [Expo](https://docs.expo.dev/get-started/set-up-your-environment/).
- **Git for Windows:** trae Git Bash. Sin él, Claude Code usa PowerShell, y el filtro de comandos de los subagentes (`guard-bash.mjs`) solo revisa Bash.

## Variables

En "Editar las variables de entorno de esta cuenta":

| Variable | Valor |
|---|---|
| `ANDROID_HOME` | `%LOCALAPPDATA%\Android\Sdk` |
| `Path` (agregar) | `%LOCALAPPDATA%\Android\Sdk\platform-tools` |
| `JAVA_HOME` | La carpeta del JDK 17; normalmente la pone el instalador |

En Android Studio: plataforma Android 37, imagen de Android 16 (API 36) x86_64 y un emulador. Hace falta la virtualización activada en la BIOS.

## Cuentas

Los logins no viajan con el repo. Los hace la persona:

| Servicio | Comando | Cuenta |
|---|---|---|
| GitHub | `gh auth login` | `Bato21` |
| Expo | `npx eas-cli@latest login` | `bato21` |
| Cloudflare | `npx wrangler@4 login` | subdominio `incognita.workers.dev` |
| Supabase CLI | `npx supabase@latest login` y después `npx supabase@latest link --project-ref ybbqsrpiopnsiaafvbnd` | Bato's Org |
| MCP de Supabase | `/mcp` dentro de Claude Code | solo lectura, solo `incognita-dev` |

`.env.local` todavía no existe ni hace falta: la app aún no habla con Supabase. Cuando se use, se copia de `.env.example` y los valores salen del panel de Supabase.

En Supabase solo se toca `incognita-dev`. Los demás proyectos de la organización son de otras cosas.

## Comprobar

El agente corre esto y muestra la evidencia:

- [ ] `node --version` dice 24, `java -version` dice 17, y `git`, `gh` y `adb` responden
- [ ] `npm run check` pasa con 5 tests
- [ ] `npm run web` abre la app en el navegador
- [ ] `npm run android` la abre en el emulador con Expo Go
- [ ] Una sesión nueva sabe la etapa sin preguntarle (hook `SessionStart`) y usa el estilo Mentor
- [ ] `verificador` corre `npm run check` y su filtro bloquea `git push --dry-run`
- [ ] Los cuatro logins y el MCP de Supabase responden
- [ ] El conector general de Supabase de la cuenta está desactivado en este proyecto

Los hooks se escribieron para funcionar igual en Windows, pero solo se probaron en Linux.

## Lo que no se trae del otro PC

- Las sesiones de Claude de Linux. Lo que sabían está en `docs/spikes/`.
- El plugin de Expo se activa solo desde `.claude/settings.json`; si Claude Code no lo instala, `claude plugin install expo@claude-plugins-official`.
- Tu regla global de no atribuir nada a Claude vive en `~/.claude/CLAUDE.md` del otro PC. En este repo ya está en `CLAUDE.md`; para tus demás proyectos hay que crearla de nuevo en Windows.

## Referencia

- **EAS:** el proyecto es `@bato21/incognita` (`8a382919-4373-4386-acfc-e14132c6f3ae`). Su `eas.json` y el `projectId` están solo en las ramas de los spikes; `main` no los tiene hasta la E2.
- **Publicar la web:** `npm run deploy:web`. Una prueba aparte: `npm run build:web` y `npx wrangler@4 versions upload --preview-alias <tema>`.
- **Poca memoria:** la imagen de Android 37.2 usa más de 4 GB. En el PC con Linux, de 7,4 GB, cerró todo lo demás.

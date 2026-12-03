# Angular + NestJS Monorepo (Nx) on Windows

A step-by-step guide to set up Node with **nvm-windows**, then create an **Nx monorepo** containing an **Angular** frontend, a **NestJS** backend, and a shared library.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Install nvm-windows](#2-install-nvm-windows)
3. [Install and activate Node LTS](#3-install-and-activate-node-lts)
4. [Create the Nx workspace](#4-create-the-nx-workspace)
5. [Add the Angular and NestJS apps](#5-add-the-angular-and-nestjs-apps)
6. [Create a shared library](#6-create-a-shared-library)
7. [Run the apps](#7-run-the-apps)
8. [Connect Angular to the API (proxy)](#8-connect-angular-to-the-api-proxy)
9. [Project structure](#9-project-structure)
10. [Useful commands](#10-useful-commands)
11. [Troubleshooting](#11-troubleshooting)
12. [Optional: standalone Angular project](#12-optional-standalone-angular-project)

---

## 1. Prerequisites

- Windows 10/11
- Administrator access (needed for `nvm use`)
- Internet connection
- A code editor (e.g. VS Code)

---

## 2. Install nvm-windows

The original `nvm` (nvm-sh) does not work on Windows. Use **nvm-windows**, which has similar commands.

1. **Uninstall any existing Node.js.**
   Go to *Settings -> Apps*, remove Node.js and npm, and delete leftover folders such as `C:\Program Files\nodejs` and `%AppData%\npm`. This avoids PATH conflicts.

2. **Download the installer** from the official releases page:
   <https://github.com/coreybutler/nvm-windows/releases>
   Under the latest release's *Assets*, download `nvm-setup.exe`.

3. **Run `nvm-setup.exe`** and accept the defaults. Avoid install paths with spaces. The installer sets the `NVM_HOME` and `NVM_SYMLINK` environment variables and adds them to your PATH.

4. **Open a new terminal as Administrator** (PowerShell or Command Prompt, right-click -> *Run as administrator*). A fresh window is needed so the new PATH loads.

5. **Verify the install:**
   ```bash
   nvm version
   ```

### Everyday nvm commands

| Command | Purpose |
|---|---|
| `nvm list` | Show installed versions (`*` marks the active one) |
| `nvm list available` | Show versions available to install |
| `nvm install <version>` | Install a version |
| `nvm use <version>` | Switch versions |
| `nvm uninstall <version>` | Remove a version |
| `nvm current` | Show the active version |

> nvm-windows does not read `.nvmrc` automatically. Run `nvm use <version>` manually.

---

## 3. Install and activate Node LTS

```bash
nvm install lts
nvm use lts
node -v
npm -v
```

### Check Angular compatibility

Angular only supports specific Node.js versions, and newer releases are dropping older Node versions (for example, Node 20). Check the supported ranges here:
<https://angular.dev/reference/versions>

If `node -v` shows a version outside the supported range for your Angular version, install a supported one instead:

```bash
nvm install 24
nvm use 24
```

> Global npm packages are installed **per Node version**. If you switch versions with `nvm use`, reinstall any global tools you need.

---

## 4. Create the Nx workspace

[Nx](https://nx.dev) has first-party plugins for Angular and NestJS and makes it easy to share code between them.

```bash
npx create-nx-workspace@latest my-workspace --preset=apps
```

- Choose your package manager when asked (npm is fine).
- You can skip Nx Cloud for now.

Then move into the workspace:

```bash
cd my-workspace
```

No global install of `@angular/cli` or `@nestjs/cli` is needed. `npx nx ...` is enough.

---

## 5. Add the Angular and NestJS apps

### 5.1 Install the plugins

```bash
npx nx add @nx/angular
npx nx add @nx/nest
```

### 5.2 Generate the Angular app

```bash
npx nx g @nx/angular:app apps/web
```

Answer the prompts (stylesheet format, SSR, test runner). Choose **No** for SSR unless you specifically need it.

### 5.3 Generate the NestJS app

```bash
npx nx g @nx/nest:app apps/api
```

> Prompts and flags change between Nx versions. If a prompt differs from what is described here, follow it. Run `npx nx g @nx/angular:app --help` to see the current options.

---

## 6. Create a shared library

A shared library holds code both apps can use (types, DTOs, enums, utilities).

```bash
npx nx g @nx/js:lib libs/shared-types
```

### Prompt: "Which bundler would you like to use to build the library?"

| Option | Choose it when |
|---|---|
| **none** | The lib is only used inside this workspace (recommended for shared types) |
| **tsc** | You want the lib to be buildable on its own (for Nx build caching, or to publish to npm later) |
| **swc** | Same as tsc, but faster compilation, useful for larger libs |
| **rollup / vite / esbuild** | You are publishing a library that needs bundling (multiple output formats, single bundled file). This is overkill for shared types. |

**Recommendation: `none`.** The Angular and Nest apps import the library directly from TypeScript source through the path alias in `tsconfig.base.json`, and their own build tools compile it.

### Other prompts

- **Linter:** ESLint is fine.
- **Unit test runner:** Jest or Vitest, whichever you plan to use elsewhere (or none if the lib has no logic).

### Using the library

```ts
import { User } from '@my-workspace/shared-types';
```

The exact import alias is listed in `tsconfig.base.json` under `paths`.

---

## 7. Run the apps

In two separate terminals:

```bash
npx nx serve api
npx nx serve web
```

Or both together:

```bash
npx nx run-many -t serve -p web api
```

| App | Default URL |
|---|---|
| Angular (`web`) | <http://localhost:4200> |
| NestJS (`api`) | <http://localhost:3000/api> |

---

## 8. Connect Angular to the API (proxy)

This avoids CORS problems during development and lets the Angular app call `/api/...` directly.

1. Create `apps/web/proxy.conf.json`:

   ```json
   {
     "/api": {
       "target": "http://localhost:3000",
       "secure": false
     }
   }
   ```

2. In `apps/web/project.json`, add `proxyConfig` to the `serve` target options:

   ```json
   "serve": {
     "options": {
       "proxyConfig": "apps/web/proxy.conf.json"
     }
   }
   ```

3. Restart `npx nx serve web`.

---

## 9. Project structure

```
my-workspace/
├── apps/
│   ├── web/            # Angular frontend
│   └── api/            # NestJS backend
├── libs/
│   └── shared-types/   # Shared TypeScript code
├── nx.json
├── package.json
└── tsconfig.base.json
```

---

## 10. Useful commands

| Command | Purpose |
|---|---|
| `npx nx serve web` | Run the Angular dev server |
| `npx nx serve api` | Run the NestJS server |
| `npx nx build web` / `npx nx build api` | Build one app |
| `npx nx run-many -t build` | Build everything |
| `npx nx test web` | Run tests for one project |
| `npx nx graph` | Visualize project dependencies |
| `npx nx affected -t test` | Test only what your changes touched |

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| `nvm` is not recognized | Close and reopen the terminal, or check that `NVM_HOME` and `NVM_SYMLINK` exist in your environment variables |
| "Access denied", or `nvm use` does nothing | Run the terminal as Administrator |
| Wrong Node version appears | An old Node install is still on your PATH. Remove it (see step 2.1) |
| `ng` / `npm` fails with "running scripts is disabled" in PowerShell | Run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Angular CLI warns about an unsupported Node version | Switch to a supported Node version (see step 3) |
| Global CLI missing after `nvm use` | Global packages are per Node version. Reinstall them |

---

## 12. Optional: standalone Angular project

If you need a standalone Angular project (outside the monorepo) instead:

```bash
npm install -g @angular/cli
ng version
ng new my-app
cd my-app
ng serve --open
```

Or without installing the CLI globally:

```bash
npx @angular/cli new my-app
```

Prompts during `ng new`:

- **Stylesheet format:** CSS is fine to start with (or SCSS if you prefer).
- **SSR/SSG:** No, unless you need server-side rendering.

The dev server runs at <http://localhost:4200>.

---

## References

- nvm-windows: <https://github.com/coreybutler/nvm-windows>
- Angular version compatibility: <https://angular.dev/reference/versions>
- Nx documentation: <https://nx.dev>
- NestJS documentation: <https://docs.nestjs.com>

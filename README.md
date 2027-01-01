# NEXUS / ID

The customer registration app in the Nexus / ID design: Next.js for the screens, Tauri 2 for the desktop versions. It talks to the same server as the current app and sends the same data.

## Try it without a server

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:3000>. Sign in with any 10-digit ID, any password and any security code, for example `1111111111` and `Demo1234`. Typing `0000` as a password or code shows the error. **Demo tools** in the footer jumps to any screen and fills in forms. All the data is invented.

## Desktop app

Also install [Rust](https://rustup.rs) and the [Tauri requirements](https://v2.tauri.app/start/prerequisites/) for your system.

| Command | What it does |
| --- | --- |
| `npm run desktop` | Opens the demo as a desktop app |
| `npm run desktop:build:mock` | Makes demo installers |
| `npm run desktop:build` | Makes installers that use the real server |

Installers appear in `src-tauri/target/release/bundle`. Each system builds its own: Windows installers on Windows, macOS on a Mac, Linux on Linux. `.github/workflows/build.yml` makes all three on GitHub after every push to this branch.

## Use the real server

Copy `.env.example` to `.env` and set `API_URL`. Then:

- `npm run dev:server` develops against that server
- `npm run build` makes the website in `out/`. Host it at the same address as the server, as the current app is
- `npm run desktop:build` makes installers. The app can only reach the address in `API_URL`

For installers from GitHub, add `API_URL` and `APP_ENV` as repository **variables**. Without them GitHub makes demo installers.

## Where things are

| Path | Contents |
| --- | --- |
| `src/lib/api.ts` | All requests. Chooses between the demo, the browser and the desktop |
| `src/lib/convert.ts` | Turns form answers into what the server expects, and back |
| `src/lib/rules.ts` | Checks for every field, and their messages |
| `src/lib/stages.ts` | The eight stages and when each one opens |
| `src/lib/mock/server.ts` | The demo server |
| `src/components/stages/` | The screens |
| `src/content/pasargad/` | Agreements and exam questions, word for word from the current app |
| `src/components/motion.tsx` | The animated effects, all in one place |
| `src/app/globals.css` | Colours, type sizes, spacing and components |
| `src-tauri/` | The desktop app |

## Personal data

- On the desktop the sign-in is kept in the system's keychain. In a browser it is kept until the tab closes.
- Unfinished answers stay in the window's own memory until it closes, and are removed at sign-out.
- The only thing stored permanently is the chosen language.
- Fonts are part of the app. It contacts no address except the server, and the payment page when the customer pays.

## Tests

```bash
npm test
```

```bash
npm run build:mock
```

```bash
npm run test:e2e
```

The last one needs the demo build before it, and a browser once: `npx playwright install chromium`.

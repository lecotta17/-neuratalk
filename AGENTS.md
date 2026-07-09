# neuratalk

A frontend-only Next.js 15 (App Router) application — an AI assistant / tools UI ("Odyssey AI"). It is a presentational template: pages under `app/` compose reusable UI from `components/` and `templates/`. There is no backend, database, or API layer.

## Cursor Cloud specific instructions

- Package manager: use **npm** (repo has both `package-lock.json` and `yarn.lock`; npm is the create-next-app default and the update script installs via npm). Don't mix package managers.
- Standard commands (see `package.json` scripts): `npm run dev` (dev server on port 3000), `npm run build`, `npm run start`, `npm run lint`.
- The app is fully static/client-side. Most pages render immediately; there are no environment variables or secrets required to run it.
- The chat message box on the home page (`components/PanelMessage`) and several buttons are wired to no-op handlers — this is expected for the template; typing updates local state but "send" does not persist anything.

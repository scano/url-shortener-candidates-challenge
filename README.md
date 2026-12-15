# URL Shortener

This demo has a shared link list. Anyone who can access the app can read
the 10 most recent destinations. Use public test URLs.

Each successful resolution increments the click count and records the last
visit, including automated previews. Unknown codes return 404 without a
write. The home loader returns totals across all links, including those
outside the recent list.

See [the submission](CHALLENGE_SUBMISSION.md) for design decisions, verification
and limitations. The [implementation plan](PLAN.md) describes the starter.

## Tech Stack

```
url-shortener/
├── applications/web/    # React + React Router v7
└── libs/engine/         # Domain logic
```

| Technology                                    | Description                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [pnpm](https://pnpm.io/)                      | Fast, disk-efficient package manager with built-in monorepo support via workspaces                |
| [Turbo](https://turbo.build/)                 | High-performance build system for monorepos. Runs tasks in parallel and caches results            |
| [React](https://react.dev/)                   | Library for building user interfaces with components                                              |
| [React Router v7](https://reactrouter.com/)   | Full-stack React framework. Handles routing, data loading (loaders), mutations (actions), and SSR |
| [TypeScript](https://www.typescriptlang.org/) | Typed superset of JavaScript for catching errors at compile time                                  |
| [Tailwind CSS](https://tailwindcss.com/)      | Utility-first CSS framework for rapid UI development                                              |
| [Vite](https://vite.dev/)                     | Fast build tool and dev server with hot module replacement                                        |
| Prisma and SQLite | Store links and update click counts atomically |
| Nano ID | Generate eight-character alphanumeric codes |
| Vitest | Test the engine, route handlers and SQLite repository |

## Docker Setup

Run from the repository root with Docker Compose and port 3000 available.

```bash
docker compose up --build -d
docker compose logs -f web
```

Open [localhost:3000](http://localhost:3000) once React Router starts.
The image generates Prisma Client during the build. The container applies
pending migrations before starting the server. SQLite stores its database
in the named volume `links`. No local Node installation or .env file is required.

### Quick verification

1. Submit `ftp://example.org` and check for an inline validation message.
2. Shorten `https://example.org/profile?q=1#about` and copy the short URL.
3. Run `curl -i 'YOUR_COPIED_LINK'` with that URL. Expect HTTP 302,
   the full destination in `Location` and `Cache-Control: no-store`.
4. Click **Refresh statistics**. The new row should show one click.
5. Run `docker compose up -d --force-recreate web`. Reload once the server
   starts. The row and count should persist, and the same link should still
   redirect.

Stop with `docker compose down`. Removing the volume deletes the stored links.

## Local Setup

Use Node.js 22.14+ and pnpm 10.20.0. The tests use Node's built-in SQLite
module to apply migrations to temporary databases.

```bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm db:setup
pnpm dev
```

Open [localhost:5173](http://localhost:5173). Keep `PUBLIC_URL` in sync
with the development server's origin. The local database lives at
`applications/web/prisma/data/links.db` and is separate from the Docker volume.
After pulling schema changes, stop the development server, run
`pnpm db:setup` and restart `pnpm dev` to reload the generated Prisma Client.

## Checks

```bash
pnpm test
pnpm typecheck
pnpm build
```

# URL shortener implementation plan

The first thing to protect is a link someone has already shared. In the
starter at `85aa206`, two people can shorten different URLs and receive the
same code. The second write silently changes where the first link goes.

This branch starts again from the starter after an exploratory implementation
with Codex. The steps below describe the intended rebuild. Each commit will
record what changed, why we chose it and how we checked it.

The [challenge](CHALLENGE_DESCRIPTION.md) gives us roughly two hours.
Prioritize a complete flow from creating a link to checking its clicks after
a restart. Leave accounts, custom aliases and detailed analytics for later.

## Technical decisions

### Existing stack

Keep the starter's split between `libs/engine` and `applications/web`.

| Technology | Why keep it |
| --- | --- |
| TypeScript | Make the storage contract and expected outcomes explicit across workspaces. |
| React 19 and React Router v7 | Render the page on the server, read links through loaders and handle form submissions through actions. |
| Tailwind CSS v4 | Share spacing, typography and interaction styles across the form and list. |
| Vite | Keep the existing development server and production build. |
| pnpm and Turborepo | Manage workspace dependencies and run checks across both packages. |
| Docker Compose | Give reviewers a reproducible way to start the application and verify persistence. |

### New dependencies

Introduce each tool in the step that first uses it.

| Technology | First use and rationale |
| --- | --- |
| Vitest | Test link creation with a predictable generator, then run integration tests against a temporary database. |
| Nano ID | Generate short codes with a custom alphabet. Storage still enforces uniqueness. |
| Prisma | Manage schema migrations and keep typed database queries inside the repository implementation. |
| SQLite | Persist links in a file on a Docker volume. This keeps setup simple for a single instance. |
| Lucide React | Use consistent icons for actions such as copying and opening links. Give each control an accessible name. |

### Optional dependencies

Start with semantic HTML and Tailwind. A native button is enough to copy a
link. If a more complex interaction calls for keyboard navigation or focus
management, consider **shadcn/ui**. Bring only the relevant component into
the web application, keep its source in the repository and adapt its styles
to the existing interface.

## Backend

### 1. Make link creation testable

The [index action](applications/web/app/routes/_index.tsx) reads the form,
generates a code and writes directly to a shared map. The
[redirect route](applications/web/app/routes/s.$code.tsx) reads that same map.
Changing storage currently means changing both routes.

Move creation rules into `libs/engine`. Give the engine a small storage
contract and a replaceable code generator. Keep HTTP responses in the web
application. Keep `PUBLIC_URL` and short link formatting together in the
engine so the form and list share one URL builder. Start with the map behind the contract
so we can test the existing behavior before introducing a database.

**Check** that a stored code resolves to its destination and an unknown
code still returns 404.

### 2. Protect existing links

The [generator](libs/engine/src/shortened-url.ts) picks two characters from
`abc`, giving nine possible codes. A larger alphabet reduces collisions,
but a collision must still leave the first destination intact.

Generate eight alphanumeric characters with Nano ID. Ask storage to insert
only if the code is available. Retry a collision up to a fixed limit and
propagate other storage failures immediately.

**Check** by forcing a duplicate followed by a fresh code. Both original
destinations must remain reachable. Also test repeated collisions and a
failed write.

### 3. Validate destinations and limit creation

The action only checks for an empty value. A nonempty string can still be
an invalid URL or use an unsafe scheme. There is no request limit.

Parse the destination on the server. Accept absolute HTTP(S) URLs, cap
their length and reject embedded credentials and links back to our own
redirect route. Limit creation attempts in memory for the single-instance
demo. A shared limit is simple but one client can exhaust it for everyone.

**Check** that invalid input returns 400 without a write, excessive requests
return 429 with a retry time, and existing links still redirect.

### 4. Persist links across restarts

The map disappears when the process exits. Use Prisma with SQLite so the
reviewer can start the app without a separate database service. Enforce
uniqueness in the database because simultaneous requests can both pass a
prior availability check. Apply migrations at startup and mount the SQLite
directory in a named Compose volume.

**Check** that concurrent inserts for one code produce one winner. Recreate
the container with the same volume and open the original short link.

### 5. Count redirects and expose statistics

The current redirect only reads the destination. Count one click per
successful resolution, including automated previews. Increment the counter
atomically and record the last visit. Return a temporary redirect with
caching disabled so repeat visits reach the server.

**Check** that 20 concurrent requests add exactly 20 clicks. Missing codes
must leave totals unchanged. Verify that totals cover all links even when
the recent list is limited.

## Frontend

### 1. Make the form easy to use

The [current page](applications/web/app/routes/_index.tsx) combines the form,
result and errors in one component. The input relies on its placeholder,
and submitting gives no visible progress.

Use a visible label, a clear primary action and a compact layout. Keep
validation beside the input, preserve rejected values and prevent duplicate
submissions while a request is pending.

**Check** the flow with the keyboard, a slow response and an invalid URL.
The user must be able to correct the input without starting over.

### 2. Make the result easy to share

The result is a clickable URL with no copy action. Show the complete short
URL and reuse one copy button in the result and list. Confirm a successful
copy and keep the text selectable when clipboard access fails.

**Check** the copied value against the actual redirect URL. Deny clipboard
access and verify that the interface explains how to copy manually.

### 3. Show recent links and clicks

Reloading currently loses the visible result. Show recent links with their
destinations, creation dates and click counts. Provide an empty state and
a way to refresh statistics. Since the demo has no accounts, explain that
the list is public before users submit a URL.

**Check** the complete flow on desktop and mobile, including a long URL,
an empty list and a refreshed count after opening a link.

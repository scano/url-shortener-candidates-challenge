# Submission

## What I Did

I started with a failure that can break someone else's link. The starter
has nine possible codes, and storing a duplicate silently changes the first
link's destination. I wrote tests for the existing behavior, separated
creation from the routes, then forced a collision with a predictable
generator. The test showed the first link pointing to the second destination.

The engine now generates eight alphanumeric characters with Nano ID.
SQLite enforces uniqueness through the primary key. The repository attempts
the insert directly so concurrent requests cannot both claim a code. Only
a duplicate triggers a retry, with five attempts in total. Other database
errors propagate. Prisma keeps persistence details out of the engine, and
SQLite lets the reviewer run the app with one container and a named volume.

Each successful lookup updates the counter and last visit in one write.
An uncached 302 lets repeat visits reach the server. This counts resolutions,
including automated previews. It also means a failed write prevents the
redirect. The list shows the ten newest links and totals across all links.
Refresh statistics after opening a link to see the updated count.

I kept React Router and Tailwind, with native controls for the form and
clipboard action. The form preserves rejected input and gives feedback while
saving. The server validates HTTP(S) destinations before writing. A shared
limit of 30 creation attempts per minute protects the demo from bursts
without blocking redirects.

### Verification

Follow the [Docker instructions](README.md#docker-setup) to try the flow.
A clean checkout passed all 27 tests, type checking and the production
build. In an isolated Docker run, 20 concurrent requests produced 20 clicks.
The link and count survived container recreation. Invalid input returned
400, an unknown code returned 404 and the creation limit returned 429 with
a Retry-After header.

Browser checks covered keyboard submission, slow responses, mobile layout,
long URLs, refreshing counts and three locales. Clipboard success and
permission denial were simulated.

## What I Would Do With More Time

- Let people set an optional expiration date when creating a short link.
  For example, a campaign link could stop redirecting when the offer ends
  and show visitors that it has expired.
- Restrict listings by owner before accepting private links. Anyone with
  access to this demo can see recent destinations.
- Add per-client limits at a trusted gateway. One client can currently
  exhaust the shared budget, and restarting the process resets it.
- Add a way to report and disable malicious links. Valid URL syntax alone
  cannot establish whether a destination is safe.
- Automate the Docker restart and browser checks in CI.

## AI Usage

I used OpenAI Codex for an exploratory implementation, then restarted
from the template to make the decisions easier to review. The branch
documents that second pass. I directed the scope and reviewed the running
app. Codex wrote code, tests and documentation, ran the checks and helped
diagnose failures. The [plan](PLAN.md) and commit history show how the
implementation evolved.

Examples of my prompts, translated from Spanish:

- “Create a document analyzing the starting point, the problems we found and how to address them. Split the plan into backend and frontend.”
- “Why did you remove BaseUrl from the engine? I thought it made sense to centralize the base URL.”
- “Could we use an enum or constants for database errors? I don't know what P2025 means when recording a click.”

Those reviews led to keeping URL construction in the engine and naming
the Prisma error codes in the repository layer.

## Feedback

The small starter made it easy to demonstrate a refactor in steps. Two
product questions would help narrow the scope further. Who should see
created links? Should automated previews count as clicks? Both decisions
affect what the statistics mean to users.

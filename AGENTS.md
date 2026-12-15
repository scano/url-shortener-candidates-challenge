# Working on the URL shortener

Read [the brief](CHALLENGE_DESCRIPTION.md) for requirements and
[the plan](PLAN.md) for the starting point and checks. Work on the step
the user requested. A planning request ends with documentation.

## Development

- **KISS.** Start with the simplest change that satisfies the current case.
- **SOLID.** Give each function or component one responsibility. Keep
  business rules in `libs/engine`, HTTP concerns in the routes and database
  details in the storage implementation. Pass in only the operations a
  caller needs.
- Keep server-only web modules in `applications/web/app/server/` with the
  `.server.ts` suffix. Keep this directory flat until grouping related
  modules would make them easier to find.
- Write short functions with descriptive names, explicit inputs and early
  returns. Extract a helper when its name makes the caller easier to read.
  Prefer plain functions and small types over class hierarchies.
- Give opaque values such as database error codes descriptive constants.
  Keep the mapping in the module that understands the external system.
- Validate external input at the boundary. Handle expected failures
  explicitly. Keep internal errors out of user-facing messages.
- Keep the UI compact and consistent. Use semantic HTML, visible focus,
  inline field errors and feedback for pending actions. Share repeated
  controls and keep one-off layout local.
- Write code, UI text, documentation and commits in English. Use comments
  to explain a constraint or a surprising decision.

## Choosing dependencies

- Before adding a package, check the [technical decisions](PLAN.md#technical-decisions).
  Prefer the existing stack when it covers the use case. Add each dependency
  with its first use, in the workspace that needs it. Explain the benefit
  and maintenance cost in the commit.
- Start UI controls with semantic HTML and Tailwind. Use shadcn/ui only
  when a specific interaction benefits from it. Keep the selected component
  source in the web app, review its dependencies and adapt its styles to
  the project. Verify keyboard interaction, focus and accessible names.

## One decision per commit

1. Identify the problem and the observable behavior that will prove the
   change works. For a bug, reproduce it first.
2. Make one coherent change. Include the tests that demonstrate its
   behavior. Keep unrelated cleanup and local files out of the diff.
3. Run the relevant checks. For application changes, run the focused tests,
   type check and build. For UI changes, exercise desktop and mobile.
   Record any checks that could not run.
4. Review the staged diff. Give the commit a short subject describing the
   outcome. In the body, explain the original problem, the decision, its
   trade-off and the evidence. If the plan changed, explain what prompted it.

Keep the sequence of commits intact for review. Each commit should leave
the next reader able to explain why the following step matters.

## Before delivery

Follow the [README](README.md) from a clean checkout. Verify the Docker
build, creation, redirection, click count and persistence after container
recreation. Update the startup instructions and complete
[the submission](CHALLENGE_SUBMISSION.md) with actual results, limitations,
AI contributions including exploratory work, example prompts and feedback.

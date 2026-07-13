# Task 2 report: URL router and lazy project details

## Result

- Added History API navigation and location subscriptions for `popstate` and the single `projecthub:navigate` event.
- Routed `/` to the index, `/projects/:slug` to lazy project details, and other paths or missing slugs to the not-found view.
- Added one dynamic-import detail module per registry summary and integrated the shared index/detail UI interfaces.
- Project detail effects cancel stale promise completion when the slug changes.

## TDD evidence

### RED

Command:

`npm test -- --run tests/loaders.test.ts tests/routing.test.tsx`

Observed: exit code 1; both suites failed import resolution because `src/projects/loaders.ts` and `src/app/App.tsx` did not exist. No tests were collected, matching the expected missing-feature failure.

### GREEN

Command:

`npm test -- --run tests/loaders.test.ts tests/routing.test.tsx`

Observed: exit code 0; 2 files passed, 7 tests passed.

Command:

`npm run build`

Observed: exit code 0; TypeScript and Vite completed successfully. Vite emitted separate `project-hub`, `polar-os`, and `ai-boardroom` JavaScript chunks.

## Self-review

- Scope check: only routing-owned implementation/tests plus this required report were edited.
- Contract check: unknown loaders return `undefined`; every summary resolves matching detail; internal navigation uses `pushState` and exactly one custom event.
- Async check: route cleanup prevents a superseded detail promise from updating state.
- Accessibility check: loading uses `role="status"`; not-found uses a heading and index link.
- Integration check: `App` passes `navigate` into `IndexRoute`, and `ProjectRoute` passes it into the shared `ProjectDetailView`.
- No concerns found in the focused test and production-build scope.

## Review finding fixes

### RED

Command:

`npm test -- --run tests/routing.test.tsx`

Observed: exit code 1 with three intentional regressions reproduced:

- malformed percent encoding threw `URIError: URI malformed`;
- the detail view received a `polar-os` summary with the prior `project-hub` detail;
- a rejected detail import produced an unhandled rejection and remained on the loading view.

### GREEN

Command:

`npm test -- --run tests/loaders.test.ts tests/routing.test.tsx`

Observed: exit code 0; 2 files passed, 10 tests passed.

Commands:

`npm run typecheck`

`npm run build`

Observed: both exited 0. Vite retained separate lazy chunks for all three project detail modules and emitted the application CSS asset.

### Fix self-review

- Malformed encoded slugs now take the existing not-found path without throwing.
- Detail state carries its source slug, so render-time state cannot pair an old detail with a new summary.
- Effect cleanup continues to ignore completion from superseded loader promises.
- Loader rejection now produces an accessible error with an explicit retry action; retry starts a new loading attempt and can recover.

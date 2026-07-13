# Standalone Project Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an independent URL-based landing page that indexes all projects and lazy-loads one detail page per project route.

**Architecture:** A small React/Vite shell reads normalized project summaries for the homepage. Route-specific detail modules are resolved through dynamic imports, keeping project descriptions and media out of the index bundle. Search and filters are pure registry functions reflected in URL query parameters.

**Tech Stack:** React 19, TypeScript 5, Vite 7, Vitest, Testing Library, Playwright, CSS.

## Global Constraints

- Project Hub is independent; no project receives privileged product treatment.
- `/` is the project index and `/projects/:slug` is the detail route.
- The homepage imports summaries only; detail modules must be dynamically imported.
- Adding a project changes registry data and one detail module, not homepage components.
- No backend, authentication, database, or automatic repository scanning in this release.
- Keep modules focused, handoffs concise, and dependencies minimal.

## File Map

```text
package.json                     scripts and dependencies
vite.config.ts                   Vite and Vitest configuration
playwright.config.ts             browser test configuration
tsconfig*.json                   strict TypeScript configuration
index.html                       browser entry document
src/main.tsx                     React mount only
src/app/App.tsx                  route selection and application shell
src/app/useLocation.ts           History API subscription/navigation
src/projects/types.ts            summary/detail/media/link contracts
src/projects/registry.ts         summary records and query functions
src/projects/loaders.ts          slug-to-dynamic-import map
src/projects/details/*.ts        one lazy detail payload per project
src/components/*.tsx             reusable search/filter/list/detail UI
src/routes/IndexRoute.tsx        query-string driven index
src/routes/ProjectRoute.tsx      lazy detail resolution
src/routes/NotFoundRoute.tsx     unknown URL state
src/styles/*.css                 tokens, global layout, route components
tests/*.test.ts(x)               registry and route/component coverage
tests/e2e/project-hub.spec.ts    browser workflow coverage
README.md                        concise run/add-project/hosting guide
```

---

### Task 1: Standalone toolchain and typed project registry

**Ownership:** Registry/data agent. Do not create route components or edit CSS.

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.app.json`, `vite.config.ts`, `index.html`
- Create: `src/projects/types.ts`, `src/projects/registry.ts`
- Test: `tests/registry.test.ts`

**Interfaces:**
- Produces: `ProjectSummary`, `ProjectDetail`, `ProjectMedia`, `ProjectLink`, `ProjectStatus`
- Produces: `projects`, `getProjectSummary(slug)`, `queryProjects({ search, status, tag })`, `projectStatuses`, `projectTags`

- [ ] **Step 1: Write failing registry tests**

Cover unique slugs, alphabetical default ordering, case-insensitive name/summary/tag search, combined status/tag filters, and immutable returned arrays. Use three neutral sample projects such as `project-hub`, `polar-os`, and `ai-boardroom`; do not import project detail modules.

- [ ] **Step 2: Run the focused test and confirm red state**

Run: `npm test -- --run tests/registry.test.ts`

Expected: failure because `src/projects/registry.ts` does not exist.

- [ ] **Step 3: Implement strict contracts and pure registry queries**

Use these public shapes:

```ts
export type ProjectStatus = "active" | "building" | "paused" | "archived";

export interface ProjectSummary {
  readonly slug: string;
  readonly name: string;
  readonly summary: string;
  readonly status: ProjectStatus;
  readonly tags: readonly string[];
  readonly updatedAt: string;
  readonly thumbnail?: string;
}

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
  readonly kind: "launch" | "repository" | "documentation" | "other";
}

export interface ProjectMedia {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}

export interface ProjectDetail {
  readonly slug: string;
  readonly description: readonly string[];
  readonly media: readonly ProjectMedia[];
  readonly links: readonly ProjectLink[];
}
```

Validate summary records at module initialization: slug format, unique slugs, non-empty names/summaries/tags, valid ISO date, and recognized status. Freeze exported records and arrays. `queryProjects` must return a new sorted array and never mutate `projects`.

- [ ] **Step 4: Run registry tests and typecheck**

Run: `npm test -- --run tests/registry.test.ts && npm run typecheck`

Expected: all registry tests pass and TypeScript exits zero.

- [ ] **Step 5: Commit the registry foundation**

```powershell
git add package.json tsconfig.json tsconfig.app.json vite.config.ts index.html src/projects tests/registry.test.ts
git commit -m "feat: add normalized project registry"
```

---

### Task 2: URL router and lazy project details

**Ownership:** Routing agent. Consume Task 1 interfaces. Do not edit registry summary data or styles.

**Files:**
- Create: `src/app/useLocation.ts`, `src/app/App.tsx`, `src/main.tsx`
- Create: `src/projects/loaders.ts`
- Create: `src/projects/details/project-hub.ts`, `src/projects/details/polar-os.ts`, `src/projects/details/ai-boardroom.ts`
- Create: `src/routes/ProjectRoute.tsx`, `src/routes/NotFoundRoute.tsx`
- Test: `tests/loaders.test.ts`, `tests/routing.test.tsx`

**Interfaces:**
- Consumes: `ProjectDetail`, `getProjectSummary(slug)`
- Produces: `loadProjectDetail(slug): Promise<ProjectDetail | undefined>`
- Produces: `navigate(href)`, `useLocation()`, `App`, `ProjectRoute`, `NotFoundRoute`

- [ ] **Step 1: Write failing loader and route tests**

Assert that a known slug resolves a matching detail, an unknown slug returns `undefined`, every summary has a loader, `/projects/project-hub` renders its name and links after loading, and unknown paths render the not-found view.

- [ ] **Step 2: Confirm the focused tests fail**

Run: `npm test -- --run tests/loaders.test.ts tests/routing.test.tsx`

Expected: failure because loaders and routes do not exist.

- [ ] **Step 3: Implement loader map and History API routing**

The loader contract is:

```ts
type ProjectDetailLoader = () => Promise<{ default: ProjectDetail }>;

const detailLoaders: Readonly<Record<string, ProjectDetailLoader>> = {
  "project-hub": () => import("./details/project-hub"),
  "polar-os": () => import("./details/polar-os"),
  "ai-boardroom": () => import("./details/ai-boardroom"),
};
```

`App` must map `/` to the index route, `/projects/:slug` to `ProjectRoute`, and everything else to `NotFoundRoute`. Navigation uses `history.pushState` plus one `projecthub:navigate` event; browser back/forward uses `popstate`. Project detail loading shows an accessible loading message, handles missing loaders, and ignores stale promise completion after route changes.

- [ ] **Step 4: Run loader/route tests and build**

Run: `npm test -- --run tests/loaders.test.ts tests/routing.test.tsx && npm run build`

Expected: focused tests pass; Vite output contains separate detail chunks.

- [ ] **Step 5: Commit routing and lazy details**

```powershell
git add src/app src/main.tsx src/projects/loaders.ts src/projects/details src/routes/ProjectRoute.tsx src/routes/NotFoundRoute.tsx tests/loaders.test.ts tests/routing.test.tsx
git commit -m "feat: add URL routes and lazy project details"
```

---

### Task 3: Searchable index and responsive project UI

**Ownership:** UI agent. Consume registry and navigation interfaces. Do not alter loader behavior or test configuration.

**Files:**
- Create: `src/routes/IndexRoute.tsx`
- Create: `src/components/AppHeader.tsx`, `src/components/ProjectFilters.tsx`, `src/components/ProjectList.tsx`, `src/components/ProjectCard.tsx`, `src/components/StatusMark.tsx`, `src/components/ProjectDetailView.tsx`, `src/components/SmartLink.tsx`
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/components.css`
- Modify: `src/app/App.tsx`, `src/routes/ProjectRoute.tsx`, `src/main.tsx`
- Test: `tests/index-route.test.tsx`, `tests/project-detail.test.tsx`

**Interfaces:**
- Consumes: `queryProjects`, `projectStatuses`, `projectTags`, `navigate`, `ProjectSummary`, `ProjectDetail`
- Produces: accessible index filters and project cards; detail renderer shared by every project

- [ ] **Step 1: Write failing UI behavior tests**

Assert the index renders all projects, search narrows results, status and tag filters combine, query parameters initialize controls, clearing filters restores all records, project cards link to `/projects/:slug`, and detail links use safe external-link attributes.

- [ ] **Step 2: Confirm UI tests fail**

Run: `npm test -- --run tests/index-route.test.tsx tests/project-detail.test.tsx`

Expected: failure because index and components do not exist.

- [ ] **Step 3: Implement the UI and visual system**

Use semantic HTML and a restrained text-first layout. The index contains one header, one search field, compact status/tag filters, a result count, and a responsive project list. Cards show name, summary, status, tags, updated date, and canonical detail URL. Update query parameters with `history.replaceState` without a full reload.

Use CSS custom properties for color, typography, spacing, border, radius, and focus ring. Support 320px through wide desktop, keyboard focus, `prefers-reduced-motion`, dark neutral text on a light background, and no decorative asset dependency. Detail pages render optional media only when supplied and remain intentional when media is empty.

- [ ] **Step 4: Run UI tests, accessibility assertions, and build**

Run: `npm test -- --run tests/index-route.test.tsx tests/project-detail.test.tsx && npm run typecheck && npm run build`

Expected: tests, typecheck, and build pass with no console warnings.

- [ ] **Step 5: Commit the complete application UI**

```powershell
git add src/routes src/components src/styles src/app/App.tsx src/main.tsx tests/index-route.test.tsx tests/project-detail.test.tsx
git commit -m "feat: build searchable project hub interface"
```

---

### Task 4: Browser coverage, hosting fallback, and concise maintenance docs

**Ownership:** Verification/docs agent. Do not redesign production components; report defects for integration fixes.

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/project-hub.spec.ts`, `public/_redirects`
- Create: `README.md`
- Modify: `package.json`

**Interfaces:**
- Consumes: stable routes `/`, `/projects/project-hub`, and unknown-route behavior
- Produces: `npm run test:e2e` and deployment fallback guidance

- [ ] **Step 1: Add browser tests before changing production behavior**

Cover loading `/`, filtering by text, opening the Project Hub detail route, navigating back, direct-loading a detail URL, unknown slug recovery, and a 375x812 mobile viewport without horizontal overflow.

- [ ] **Step 2: Run browser tests and capture initial failures**

Run: `npm run build && npm run test:e2e`

Expected: tests fail until Playwright configuration and any discovered integration issues are completed.

- [ ] **Step 3: Complete scripts, fallback, and documentation**

Add `test:e2e` and `check` scripts. `check` runs typecheck, unit tests, and build. `public/_redirects` contains `/* /index.html 200` for compatible static hosts. README sections are limited to: purpose, commands, architecture, adding a project, and static-host direct-URL fallback.

- [ ] **Step 4: Run all project gates**

Run: `npm run check && npm run test:e2e`

Expected: typecheck, all unit/component tests, production build, and all browser tests pass.

- [ ] **Step 5: Commit verification and maintenance material**

```powershell
git add package.json playwright.config.ts tests/e2e public/_redirects README.md
git commit -m "test: verify project hub workflows"
```

---

### Task 5: Integration review and final verification

**Ownership:** Primary agent only.

**Files:**
- Review: all files changed by Tasks 1-4
- Modify only when necessary to resolve integration or review findings

- [ ] **Step 1: Review commit boundaries and cross-task contracts**

Run: `git log --oneline --decorate -8` and `git diff HEAD~4..HEAD --stat`.

Expected: isolated commits for registry, routing, UI, and verification with no unrelated files.

- [ ] **Step 2: Verify lazy-loading output**

Run: `npm run build` and inspect `dist/assets`.

Expected: the homepage bundle does not contain long project descriptions; each detail module is emitted as a separate chunk.

- [ ] **Step 3: Run the full automated gate**

Run: `npm run check && npm run test:e2e`.

Expected: all commands exit zero.

- [ ] **Step 4: Perform desktop and mobile browser review**

Verify `/`, search, combined filters, `/projects/project-hub`, browser back/forward, direct detail loading, unknown slugs, visible focus, external links, and no horizontal overflow at 375x812 and 1440x900.

- [ ] **Step 5: Commit integration fixes if any**

```powershell
git add -A
git commit -m "fix: complete project hub integration"
```

Skip this commit when review requires no changes.

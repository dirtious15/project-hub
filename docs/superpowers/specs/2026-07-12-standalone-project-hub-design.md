# Standalone Project Hub Design

## Product boundary

Project Hub is an independent web application for browsing and launching all repositories and projects. It does not belong to, embed, or prioritize MoonBase or any other project. Every project is a peer represented through registry data.

## Routes

- `/` — lightweight searchable project index with status and tag filters.
- `/projects/:slug` — project detail page resolved by slug.
- Unknown slugs and routes — compact not-found view with a link back to the index.

## Data architecture

The homepage reads a small normalized registry containing only summary fields: `slug`, `name`, `summary`, `status`, `tags`, `updatedAt`, and optional thumbnail. Registry utilities own validation, sorting, searching, and filtering.

Each project has a separate detail module containing its longer description, media, repository URL, live URL, documentation URL, and optional additional links. A slug-to-loader map uses dynamic imports so detail content is loaded only when its route is visited. UI components never duplicate project definitions.

Adding a project requires one summary record and one detail module. Homepage components and route code remain unchanged.

## Application structure

```text
src/
  app/             router and application shell
  components/      reusable project list, filter, status, media, and link UI
  projects/        normalized summaries, detail modules, loaders, and schemas
  routes/          index, project detail, and not-found pages
  styles/          compact design tokens and global responsive styles
tests/              registry, routing, filtering, and browser smoke coverage
```

The initial implementation uses React, TypeScript, and Vite. Routing remains client-side with direct-URL fallback documented for static hosting. No backend, authentication, database, or repository scanning service is included in the first release.

## User experience

The index emphasizes fast scanning rather than a dashboard: project name, short summary, status, tags, and a direct detail URL. Search matches names, summaries, and tags. Filters are represented in the URL query string so views can be bookmarked.

Detail pages show project metadata, description, screenshots or media when supplied, and explicit launch/repository/documentation links. Missing optional media produces an intentional text-first layout rather than placeholders.

## Verification

- Unit tests cover registry validation, unique slugs, sorting, search, filters, and loader resolution.
- Route tests cover the index, a valid project page, and unknown routes/slugs.
- Production build and type checking must pass.
- Browser verification covers desktop and mobile layouts, direct URL navigation, search/filter behavior, and launch links.

## Token-efficiency rules

- Summary data stays small; detail content is never imported by the homepage.
- Components and modules have one responsibility and narrow contracts.
- Agent scopes are separated into data, UI, and testing/documentation ownership.
- Handoffs report changed paths and verification results only; historical implementation narratives are excluded.

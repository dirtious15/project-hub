# Project Hub

## Purpose

Project Hub is an independent, searchable catalog for browsing projects by URL. The index treats every project as a peer and keeps longer project content on its own detail route.

## Commands

```powershell
npm install
npm run dev
npm run check
npx playwright install chromium
npm run test:e2e
```

`npm run check` runs TypeScript checks, unit and component tests, and the production build. The browser suite starts its own local Vite server.

## Architecture

The React and Vite shell maps `/` to the searchable index and `/projects/:slug` to lazy-loaded project details. `src/projects/registry.ts` owns compact summary records and query helpers. `src/projects/loaders.ts` maps slugs to dynamic imports in `src/projects/details/`, while route and component modules render the shared interface.

## Adding a project

Add one validated summary to `src/projects/registry.ts`, create its matching detail module in `src/projects/details/`, and add that module to the dynamic loader map in `src/projects/loaders.ts`. Use the same lowercase, hyphenated slug in all three places. No index component changes are required.

## Static-host direct-URL fallback

Client-side routes need the static host to serve `index.html` when a requested file is absent. `public/_redirects` supplies `/* /index.html 200` for compatible hosts and is copied into the production build. On other hosts, configure an equivalent rewrite so `/projects/:slug` can be loaded directly without a server-side 404.

`vercel.json` provides the equivalent project-route rewrite for Vercel production deployments.

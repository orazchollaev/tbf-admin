# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:

- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

## Commands

```bash
pnpm dev          # dev server (Vite)
pnpm build        # vue-tsc typecheck + Vite build
pnpm lint         # ESLint
pnpm lint:fix     # ESLint --fix
pnpm format       # Prettier write
pnpm format:check # Prettier check
```

No test runner configured. Husky + lint-staged runs ESLint + Prettier on staged files at commit time.

## Architecture

**Stack:** Vue 3 (Composition API + `<script setup>`), Pinia, Vue Router 5, PrimeVue 4, Axios, SCSS.

**Module pattern** — each feature lives in `src/modules/<feature>/`:

- `api/<feature>.api.ts` — calls `createCrudApi(ENDPOINTS.<feature>)` then spreads extra endpoints
- `store/<feature>.store.ts` — Pinia store wrapping `useListResource(api)`
- `pages/` — list page using `useCrudList` composable
- `components/<Feature>Form.vue` — create/edit form
- `mappers.ts` — bidirectional transforms: `toPayload(formModel)` and `toFormModel(apiItem)`
- `types.ts` — entity, payload, and form model types
- `index.ts` — barrel (public API of the module)
- `routes.ts` — `RouteRecordRaw[]` default export

**Auto-routing:** `src/router/index.ts` uses `import.meta.glob('../modules/*/routes.ts', { eager: true })` — adding a module with a `routes.ts` registers it automatically, no manual router edit needed.

**Shared composables:**

- `useListResource<T>(api, { pageSize })` — pagination, search, filters, remove; used inside stores
- `useCrudList<T>(options)` — modal state, create/edit orchestration, debounced search; used in list pages (template must set `ref="formRef"` on the form component)
- `useImageUpload` — file upload/delete/preview wired to `fileApi`
- `useFormValidation` — form dirty/valid state
- `useConfirmDelete` — PrimeVue confirm dialog for delete

**API layer (`src/shared/api/`):**

- `http.ts` — Axios instance, reads `VITE_API_BASE_URL` from env, attaches Bearer token
- `createCrudApi<T, P>(endpoints)` — factory returning `{ getAll, add, update, remove }`
- All backend paths live in `src/shared/constants/endpoints.ts`
- File uploads use `src/shared/constants/files.ts` (`FILE_MENU`, `FILE_TYPE`) as query params

**Multilingual content:**

- Frontend lang key is `"tk"` (Turkmen); API uses `"tm"` — mappers translate between them
- `Localized = Record<"tk"|"ru"|"en", string>` is the form model shape
- `LangField.vue` / `LangSelector.vue` render tabbed multilingual inputs

**Tournaments module is mock-only** — `src/modules/tournaments/mock/db.ts` uses `localStorage` as a fake DB. When the real API is ready, replace `tournaments.api.ts` bodies with `http` calls and delete `mock/`.

**Route meta:** `requiresAuth: true` triggers auth guard; `layout: "blank"` skips the sidebar layout. Default layout (`DefaultLayout.vue`) is a flex row with `AppSidebar` + scrollable `<main>`.

**Env:**

- `VITE_API_BASE_URL` — set in `.env.development`; production override in `.env.production`

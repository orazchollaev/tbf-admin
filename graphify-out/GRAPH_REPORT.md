# Graph Report - tbf-admin (2026-06-18)

## Corpus Check

- 127 files · ~44,595 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary

- 494 nodes · 610 edges · 84 communities (65 shown, 19 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness

- Built from commit: `14c14e0c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 73|Community 73]]
- [[_COMMUNITY_Community 74|Community 74]]
- [[_COMMUNITY_Community 75|Community 75]]
- [[_COMMUNITY_Community 76|Community 76]]
- [[_COMMUNITY_Community 77|Community 77]]
- [[_COMMUNITY_Community 78|Community 78]]
- [[_COMMUNITY_Community 79|Community 79]]

## God Nodes (most connected - your core abstractions)

1. `compilerOptions` - 16 edges
2. `compilerOptions` - 16 edges
3. `scripts` - 9 edges
4. `Match` - 9 edges
5. `generateSingleElim()` - 8 edges
6. `compilerOptions` - 8 edges
7. `compilerOptions` - 8 edges
8. `getWinnerId()` - 7 edges
9. `emptyLocalized()` - 7 edges
10. `Modüller (Feature Modules)` - 7 edges

## Surprising Connections (you probably didn't know these)

- `pickClubName()` --calls--> `pickLocalized()` [INFERRED]
  src/modules/clubs/mappers.ts → src/shared/utils/localized.ts
- `emptyFormModel()` --calls--> `emptyLocalized()` [INFERRED]
  src/modules/clubs/mappers.ts → src/shared/utils/localized.ts
- `toFormModel()` --calls--> `makeLocalized()` [INFERRED]
  src/modules/persons/mappers.ts → src/shared/utils/localized.ts
- `pickPersonFullName()` --calls--> `pickLocalized()` [INFERRED]
  src/modules/persons/mappers.ts → src/shared/utils/localized.ts
- `emptyFormModel()` --calls--> `emptyLocalized()` [INFERRED]
  src/modules/persons/mappers.ts → src/shared/utils/localized.ts

## Import Cycles

- None detected.

## Communities (84 total, 19 thin omitted)

### Community 0 - "Community 0"

Cohesion: 0.10
Nodes (20): AGE_KIND_OPTIONS, AgeCategoryKind, COURT_STATUS_OPTIONS, CourtStatus, FORFEIT_TYPE_OPTIONS, ForfeitType, FORMAT_OPTIONS, FormatChoice (+12 more)

### Community 1 - "Community 1"

Cohesion: 0.09
Nodes (25): ClubDropdownItem, ClubDropdownParams, ClubListResponse, clubsApi, GetClubsParams, nameMatches(), emptyFormModel(), pickClubName() (+17 more)

### Community 2 - "Community 2"

Cohesion: 0.14
Nodes (18): base, GetPersonsParams, PersonListResponse, personsApi, rolesOf(), toFormModel(), toPersonPayload(), routes (+10 more)

### Community 3 - "Community 3"

Cohesion: 0.08
Nodes (25): dependencies, axios, bracketry, pinia, primeicons, @primeuix/themes, primevue, vue (+17 more)

### Community 4 - "Community 4"

Cohesion: 0.10
Nodes (18): ageCategories, categories, courts, getAll(), ListLike, matches, matchesBase, teams (+10 more)

### Community 5 - "Community 5"

Cohesion: 0.10
Nodes (18): husky.sh script, devDependencies, @commitlint/cli, @commitlint/config-conventional, eslint, eslint-plugin-vue, husky, lint-staged (+10 more)

### Community 6 - "Community 6"

Cohesion: 0.11
Nodes (26): FORMAT_CTX_KEY, FormatCtx, LEG_OPTIONS, PoolGroup, SeedLabel, SeedMatch, useFormatCtx(), useTournamentStore (+18 more)

### Community 7 - "Community 7"

Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+9 more)

### Community 8 - "Community 8"

Cohesion: 0.33
Nodes (8): Match, Standing, getLoserId(), getWinnerId(), isDecided(), resolveAdvancements(), computeStandings(), StandingsConfig

### Community 9 - "Community 9"

Cohesion: 0.23
Nodes (11): createCrudApi(), CrudEndpoints, fileApi, resolveFileUrl(), UploadFileParams, UploadFileResponse, http, formatDate() (+3 more)

### Community 10 - "Community 10"

Cohesion: 0.19
Nodes (8): registerPrimeVue(), TbfPreset, moduleRoutes, modules, router, routes, app, pinia

### Community 11 - "Community 11"

Cohesion: 0.17
Nodes (11): compilerOptions, erasableSyntaxOnly, noFallthroughCasesInSwitch, noUnusedLocals, noUnusedParameters, paths, tsBuildInfoFile, types (+3 more)

### Community 12 - "Community 12"

Cohesion: 0.44
Nodes (5): authApi, routes, LoginPayload, LoginResponse, useAuthStore

### Community 13 - "Community 13"

Cohesion: 0.20
Nodes (7): rule, useFormValidation(), ValidationRule, ImageUploadMessages, ImageUploadOptions, useImageUpload(), useNotify()

### Community 14 - "Community 14"

Cohesion: 0.25
Nodes (6): API çağrıları (kural), Bildirimler (toast), Bir modülün anatomisi, Kurallar, Modüller (Feature Modules), Yeni modül nasıl eklenir

### Community 15 - "Community 15"

Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 17 - "Community 17"

Cohesion: 0.33
Nodes (5): Админ-панель ФБТ (tbf-admin), Архитектура (модульная), Запуск, Настройка, Стек

### Community 22 - "Community 22"

Cohesion: 0.50
Nodes (3): gameTypeLabel, statusMeta, TABS

### Community 23 - "Community 23"

Cohesion: 0.50
Nodes (3): Lang, LANGS, Localized

### Community 54 - "Community 54"

Cohesion: 0.20
Nodes (6): hasPodium, s, showEdit, submitting, tiles, valid

### Community 71 - "Community 71"

Cohesion: 0.14
Nodes (12): GenerateResult, PodiumEntry, fromCategoryForm(), fromCourtForm(), fromMatchForm(), fromTeamForm(), CategoryFormModel, CourtFormModel (+4 more)

### Community 72 - "Community 72"

Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+9 more)

### Community 73 - "Community 73"

Cohesion: 0.17
Nodes (11): compilerOptions, erasableSyntaxOnly, noFallthroughCasesInSwitch, noUnusedLocals, noUnusedParameters, paths, tsBuildInfoFile, types (+3 more)

### Community 74 - "Community 74"

Cohesion: 0.22
Nodes (6): pickName(), Team, BracketData, BracketMatch, BracketSide, toBracketryData()

### Community 75 - "Community 75"

Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 76 - "Community 76"

Cohesion: 0.33
Nodes (5): Админ-панель ФБТ (tbf-admin), Архитектура (модульная), Запуск, Настройка, Стек

### Community 77 - "Community 77"

Cohesion: 0.40
Nodes (3): Architecture, Commands, graphify

## Knowledge Gaps

- **216 isolated node(s):** `code-simplifier@claude-plugins-official`, `semi`, `singleQuote`, `printWidth`, `tabWidth` (+211 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `pickLocalized()` connect `Community 1` to `Community 74`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Why does `pickName()` connect `Community 74` to `Community 1`, `Community 6`, `Community 71`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Why does `pickPersonFullName()` connect `Community 1` to `Community 2`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **What connects `code-simplifier@claude-plugins-official`, `semi`, `singleQuote` to the rest of the system?**
  _216 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.09243697478991597 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.14245014245014245 - nodes in this community are weakly interconnected._

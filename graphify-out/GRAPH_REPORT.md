# Graph Report - tbf-admin (2026-07-13)

## Corpus Check

- 207 files · ~75,561 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary

- 825 nodes · 1138 edges · 128 communities (102 shown, 26 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness

- Built from commit: `b7775d2f`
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
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 72|Community 72]]
- [[_COMMUNITY_Community 73|Community 73]]
- [[_COMMUNITY_Community 74|Community 74]]
- [[_COMMUNITY_Community 75|Community 75]]
- [[_COMMUNITY_Community 76|Community 76]]
- [[_COMMUNITY_Community 77|Community 77]]
- [[_COMMUNITY_Community 78|Community 78]]
- [[_COMMUNITY_Community 79|Community 79]]
- [[_COMMUNITY_Community 84|Community 84]]
- [[_COMMUNITY_Community 85|Community 85]]
- [[_COMMUNITY_Community 86|Community 86]]
- [[_COMMUNITY_Community 87|Community 87]]
- [[_COMMUNITY_Community 88|Community 88]]
- [[_COMMUNITY_Community 89|Community 89]]
- [[_COMMUNITY_Community 90|Community 90]]
- [[_COMMUNITY_Community 91|Community 91]]
- [[_COMMUNITY_Community 93|Community 93]]
- [[_COMMUNITY_Community 94|Community 94]]
- [[_COMMUNITY_Community 95|Community 95]]
- [[_COMMUNITY_Community 96|Community 96]]
- [[_COMMUNITY_Community 97|Community 97]]
- [[_COMMUNITY_Community 98|Community 98]]
- [[_COMMUNITY_Community 99|Community 99]]
- [[_COMMUNITY_Community 102|Community 102]]
- [[_COMMUNITY_Community 103|Community 103]]
- [[_COMMUNITY_Community 104|Community 104]]

## God Nodes (most connected - your core abstractions)

1. `emptyLocalized()` - 17 edges
2. `compilerOptions` - 16 edges
3. `compilerOptions` - 16 edges
4. `makeLocalized()` - 13 edges
5. `Match` - 12 edges
6. `evaluateTie()` - 11 edges
7. `scripts` - 9 edges
8. `getWinnerId()` - 9 edges
9. `pickLocalized()` - 9 edges
10. `generateSingleElim()` - 8 edges

## Surprising Connections (you probably didn't know these)

- `emptyFormModel()` --calls--> `emptyLocalized()` [INFERRED]
  src/modules/calendar/mappers.ts → src/shared/utils/localized.ts
- `toFormModel()` --calls--> `makeLocalized()` [INFERRED]
  src/modules/clubs/mappers.ts → src/shared/utils/localized.ts
- `pickClubName()` --calls--> `pickLocalized()` [INFERRED]
  src/modules/clubs/mappers.ts → src/shared/utils/localized.ts
- `emptyFormModel()` --calls--> `emptyLocalized()` [INFERRED]
  src/modules/clubs/mappers.ts → src/shared/utils/localized.ts
- `toFormModel()` --calls--> `makeLocalized()` [INFERRED]
  src/modules/documents/mappers.ts → src/shared/utils/localized.ts

## Import Cycles

- None detected.

## Communities (128 total, 26 thin omitted)

### Community 0 - "Community 0"

Cohesion: 0.10
Nodes (20): AGE_KIND_OPTIONS, AgeCategoryKind, COURT_STATUS_OPTIONS, CourtStatus, FORFEIT_TYPE_OPTIONS, ForfeitType, FORMAT_OPTIONS, FormatChoice (+12 more)

### Community 1 - "Community 1"

Cohesion: 0.17
Nodes (15): ClubDropdownItem, ClubDropdownParams, ClubListResponse, clubsApi, GetClubsParams, emptyFormModel(), pickClubName(), toFormModel() (+7 more)

### Community 2 - "Community 2"

Cohesion: 0.15
Nodes (18): base, GetPersonsParams, PersonListResponse, personsApi, rolesOf(), toFormModel(), toPersonPayload(), routes (+10 more)

### Community 3 - "Community 3"

Cohesion: 0.05
Nodes (40): dependencies, axios, bracketry, flag-icons, hls.js, pinia, primeicons, @primeuix/themes (+32 more)

### Community 4 - "Community 4"

Cohesion: 0.10
Nodes (18): ageCategories, categories, courts, getAll(), ListLike, matches, matchesBase, teams (+10 more)

### Community 5 - "Community 5"

Cohesion: 0.10
Nodes (18): husky.sh script, devDependencies, @commitlint/cli, @commitlint/config-conventional, eslint, eslint-plugin-vue, husky, lint-staged (+10 more)

### Community 6 - "Community 6"

Cohesion: 0.15
Nodes (20): Match, StageType, baseDraft(), buildPlayoffDrafts(), DraftMatch, expandKOLegs(), generateGroupMatches(), generateGroupStage() (+12 more)

### Community 7 - "Community 7"

Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, moduleResolution, noEmit (+9 more)

### Community 8 - "Community 8"

Cohesion: 0.07
Nodes (35): FormatType, Standing, BracketData, BracketMatch, BracketSide, groupLegs(), LegTie, PLACEMENT_RANK_SEQUENCE (+27 more)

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

Cohesion: 0.40
Nodes (4): gameTypeLabel, statusMeta, t, TABS

### Community 23 - "Community 23"

Cohesion: 0.50
Nodes (3): Lang, LANGS, Localized

### Community 27 - "Community 27"

Cohesion: 0.08
Nodes (32): aboutUsToFormModel(), achievementToFormModel(), emptyAboutUsFormModel(), emptyAchievementFormModel(), emptyLeaderFormModel(), emptySectionFormModel(), leaderToFormModel(), sectionToFormModel() (+24 more)

### Community 54 - "Community 54"

Cohesion: 0.20
Nodes (6): hasPodium, s, showEdit, submitting, tiles, valid

### Community 65 - "Community 65"

Cohesion: 0.12
Nodes (23): calendarApi, EventListParams, EventListResponse, nameMatches(), EVENT_CATEGORIES, EventCategory, findEventCategory(), emptyFormModel() (+15 more)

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

Cohesion: 0.18
Nodes (11): FORMAT_CTX_KEY, FormatCtx, LEG_OPTIONS, PoolGroup, SeedLabel, SeedMatch, useFormatCtx(), useTournamentStore (+3 more)

### Community 75 - "Community 75"

Cohesion: 0.29
Nodes (6): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 76 - "Community 76"

Cohesion: 0.33
Nodes (5): Админ-панель ФБТ (tbf-admin), Архитектура (модульная), Запуск, Настройка, Стек

### Community 77 - "Community 77"

Cohesion: 0.40
Nodes (3): Architecture, Commands, graphify

### Community 84 - "Community 84"

Cohesion: 0.17
Nodes (22): nationalTeamApi, routes, AddCategoryPayload, AddCoachPayload, AddPlayerPayload, COMPOSITION_OPTIONS, DropdownParams, FORMAT_OPTIONS (+14 more)

### Community 86 - "Community 86"

Cohesion: 0.16
Nodes (17): mediaApi, MediaListParams, PhotoListResponse, VideoListResponse, emptyPhotoFormModel(), emptyVideoFormModel(), photoToFormModel(), videoToFormModel() (+9 more)

### Community 87 - "Community 87"

Cohesion: 0.17
Nodes (12): newsApi, NewsListParams, NewsListResponse, emptyFormModel(), toFormModel(), NEWS_CATEGORIES, NEWS_CATEGORY_TABS, NEWS_STATUSES (+4 more)

### Community 88 - "Community 88"

Cohesion: 0.22
Nodes (10): documentsApi, GetDocumentsParams, emptyFormModel(), toFormModel(), routes, Document, DOCUMENT_CATEGORIES, DocumentFormModel (+2 more)

### Community 89 - "Community 89"

Cohesion: 0.26
Nodes (9): partnersApi, emptyFormModel(), pickPartnerName(), toFormModel(), routes, PartnerFormModel, PartnerItem, PartnerPayload (+1 more)

### Community 90 - "Community 90"

Cohesion: 0.17
Nodes (11): Window, YMaps, YMapsEvent, YMapsEventManager, YMapsGeometry, YMapsGeoObjects, YMapsMap, YMapsMapConstructor (+3 more)

### Community 91 - "Community 91"

Cohesion: 0.42
Nodes (6): contactApi, ContactItem, SOCIAL_PLATFORMS, SocialItem, SocialPlatformKey, useContactStore

### Community 93 - "Community 93"

Cohesion: 0.33
Nodes (5): isEdit, loading, model, pageTitle, submitting

### Community 94 - "Community 94"

Cohesion: 0.40
Nodes (3): Architecture, Commands, graphify

### Community 95 - "Community 95"

Cohesion: 0.70
Nodes (4): compareMatches(), isPlacementName(), placementRankFromName(), stageRank()

## Knowledge Gaps

- **286 isolated node(s):** `version`, `configurations`, `code-simplifier@claude-plugins-official`, `semi`, `singleQuote` (+281 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **26 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `emptyLocalized()` connect `Community 27` to `Community 65`, `Community 1`, `Community 86`, `Community 87`, `Community 88`, `Community 89`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Why does `pickLocalized()` connect `Community 65` to `Community 89`, `Community 1`, `Community 74`, `Community 27`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Why does `pickName()` connect `Community 74` to `Community 8`, `Community 65`, `Community 71`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Are the 16 inferred relationships involving `emptyLocalized()` (e.g. with `emptyAboutUsFormModel()` and `emptyAchievementFormModel()`) actually correct?**
  _`emptyLocalized()` has 16 INFERRED edges - model-reasoned connections that need verification._
- **What connects `version`, `configurations`, `code-simplifier@claude-plugins-official` to the rest of the system?**
  _286 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.1452991452991453 - nodes in this community are weakly interconnected._

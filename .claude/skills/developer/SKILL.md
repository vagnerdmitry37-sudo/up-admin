---
name: developer
description: How to develop in this Angular repo fast without lowering code quality. Covers task sizing, efficient investigation, project conventions, code checks (format, lint, build), anti-patterns and reporting. Tests are not part of it; they run only on request through the tester skill. Use for every coding task here, including features, bug fixes, refactors, debugging, reviews and config changes.
---

**Goal: cut wasted effort, never essential engineering.** Quality is fixed: correct, secure, readable, consistent with the project and verified. Speed comes from doing less of the unnecessary, not less of the necessary.

For UI work, the `design` skill also applies. To commit, use the `commit` skill.

## 1. Size the task first

Decide the size before doing anything else, and scale every later step to it.

| Size          | Examples                                                                       | Investigation                                       | Plan                                                                         | Verification                             |
| ------------- | ------------------------------------------------------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------- |
| **S**         | Rename, style tweak, copy change, one-file fix                                 | Read the target file only                           | None, just do it                                                             | Format, lint, build                      |
| **M**         | New page or component, behavior change across 2–5 files                        | The files involved and one similar existing example | 2–4 lines in your head or reply                                              | Format, lint, build                      |
| **L**         | New feature area, routing or state redesign, new dependency                    | The affected layers and their callers               | Short written plan with acceptance criteria; confirm product decisions first | M checks + review edge cases in the diff |
| **High risk** | Auth, session, guards, HTTP interceptors, API contracts, secrets, dependencies | As L, plus every caller                             | As L, and state the risks                                                    | As L, plus security review of the diff   |

**Tests are on demand.** Never write, rewrite or run tests (specs, `npm test`, browser checks) as part of a coding task. Do it only when the user explicitly asks to test, and then use the `tester` skill. The one exception is committing: the `commit` skill and the git pre-commit hook (`.githooks/pre-commit`) run the existing suite with `npm test`, and a failing test blocks the commit.

## 2. Know the project (do not rediscover it)

- **Stack:** Angular 22 standalone components, signals, `ChangeDetectionStrategy.OnPush` (lint-enforced), new control flow, lazy `loadComponent` routes. UI is Optimus UI (see `design`). Prettier, ESLint, Vitest via `ng test`.
- **Unit tests:** Vitest + jsdom, specs next to the code (`x.spec.ts`). Written and run only on the user's request, through the `tester` skill.
- **Layers** (`src/app/`, lint-enforced): `core/` holds app-wide services and config, `layout/` the shell and its parts, `features/<name>/` the pages, `shared/` reusable UI. `features` must not import other features; `shared` imports none of core, layout or features; `core` imports neither layout nor features; `layout` does not import features. Use the aliases `@core/*`, `@shared/*`, `@layout/*`, `@features/*`.
- **Conventions:** file `x-page.ts`, `.html`, `.scss` side by side; class `XPage` without the `Component` suffix; selector `app-x-page`; `inject()` instead of constructor injection; class members carry no `readonly`, `protected` or `public`: a member the template uses has no modifier, and `private` marks only what neither the template nor other classes use (static members only where Angular requires them, such as `ngTemplateContextGuard`).
- **Functions are arrow functions.** Every function is an arrow function: module-level helpers (`const toggled = (...) => ...`, never `function toggled`), callbacks, and class members whose body is a single expression (`getProfile = () => this.httpClient.get(...)`, `toggle = (file: File) => this.selection.update(...)`), even when Prettier wraps them onto two lines. The only exception is a class method whose body needs several statements: write it as a method declaration (`save(): void { ... }`). Angular lifecycle hooks (`ngOnInit`, `ngOnDestroy`, …) also stay method declarations, even with a one-line body, because Angular only calls hooks defined on the class prototype. So does a directive's `static ngTemplateContextGuard`: the template type checker only reads it when it is a static method, and as an arrow property it is silently ignored (the `let-` variable becomes `any`).
- **Feature structure:** organise files by concept, never by kind. `features/<name>/` holds one folder per component, `<name>.service.ts` for HTTP, and concept files. A concept file is named after the domain thing it holds, in kebab-case with no suffix (`transfer-attributes.ts`, `product-types.ts`, `save-statuses.ts`), and keeps that concept's interface, constants and pure functions together. Never create files named for a kind: `constants`, `types`, `models`, `interfaces`, `utils`, `helpers`, `common` or `misc`. The only exception is the generated `core/api/models.ts`. Put a concept used by one component in that component's folder, one shared within the feature at the feature root, and one used by several features in `shared/` or `core/`, following the layer rules. When a sub-domain reaches 3 or more files, move them into a subfolder (`products/transfer/`). No `index.ts` barrels: import the concept file directly.
- **Fixed value lists and their labels come from the API.** Enum values such as product types and order statuses, with their readable labels, are owned by the backend's `ReferenceData` feature and served at `GET /api/reference-data`. Read them through `ReferenceDataService` (`core/reference-data.service.ts`), which loads them once for the whole app; `DetailsForm` takes its type options from `productTypes`. Never hardcode a value list or a label in the frontend. To add a list or change a label, change the backend's `ReferenceData` feature and run `npm run generate:api`, then expose the new list in `ReferenceDataService` when a page needs it.
- **Naming injected dependencies:** a property or variable holding an injected class is named after that class in lowerCamelCase, everywhere including specs: `productsService = inject(ProductsService)`, `sessionService`, `actionService`, `router = inject(Router)`, `httpClient = inject(HttpClient)`, `httpTestingController = TestBed.inject(HttpTestingController)`. Never shorten it (`products`, `session`, `http`, `fb`): the short form collides with data (`products` is the list, `productsService` loads it). Two exceptions: a qualifier prefix of a framework class is dropped (`formBuilder = inject(NonNullableFormBuilder)`), and an injection token gets a plain noun (`locale = inject(LOCALE_ID)`). In a service's own spec the subject under test is `service`. A one-off use needs no property: `inject(ActionService).register(...)`.
- **No hardcoded visible text.** Every text goes into `english.ts`, `russian.ts` and `czech.ts` in `core/interface-language` and is shown with the `transloco` pipe; see "Interface language" in `CLAUDE.md`.
- **No comments** in `.ts`, `.html` or `.scss`. Names carry the meaning.
- **Constants:** a module-level constant holding a fixed primitive value (number or string) is named in UPPER_SNAKE_CASE (`const ROTATION_MS = 2000;`, `const MAX_FILES = 10;`). Objects, functions and class members keep camelCase; a template that needs the value gets a camelCase member (`maxFileBytes = MAX_FILE_BYTES;`).
- **Boolean conversion:** write `Boolean(value)`, never `!!value`.
- **Event handlers:** name them for what they do (`runAction`, `toggle`, `save`), never for the event that triggers them (`onClick`, `onActionClick`, `handleSubmit`).
- **Routing:** the public `login` route uses `guestGuard`. Every other page is a child of the `''` route, which uses `authGuard` and renders `Shell`. Add new pages there.
- **Footer menus:** the footer's right corner holds `ActionMenu` (Create, Edit, Save, Delete) and its left corner `NavMenu` (page list, plus Back), both drawn by `SpeedMenu` (`shared/speed-menu`, an Optimus quarter-circle speed dial); see "Footer menus" in `CLAUDE.md`. A page enables an action by calling `inject(ActionService).register({ save: { run: () => ... } })` in its constructor (`shared/actions/action.service.ts`); its actions are cleared when it is destroyed, and an action with no registration is not shown.
- **Session:** `SessionService` keeps the access token in a signal. `restore()` calls `POST /api/auth/refresh` at startup. The API is proxied to `https://localhost:7215` and is usually not running locally.

Before building something new, look for an existing piece to copy: an existing page for a new page, `Shell` or `NavMenu` for layout parts, `SessionService` for a service.

## 3. Investigate efficiently

- Read the files you will change, and the closest similar file, **once and in parallel**. Do not re-read a file you just edited.
- Search narrowly (`Grep` for a symbol, `Glob` for a file name) instead of listing folders.
- **Check existing solutions before building anything** (see "Optimus UI first" in `CLAUDE.md`): first the app's own components and `CLAUDE.md`, then the component's page on https://optimus.openng.org, then its source in `node_modules/@openng/optimus-ui/fesm2022/` (the docs' example code renders only in a browser). Use a built-in feature or template that already does what is asked. Never re-implement or restyle a built-in feature on a guess.
- For library APIs, read the `.d.ts` in `node_modules/@openng/optimus-ui/types/` (inputs, outputs, templates) before guessing. Read the `.mjs` in `fesm2022/` only when behavior is unclear.
- Stop investigating once you can name the change and how you will verify it.
- Ask the user only when the answer changes product behavior, architecture or safety. Otherwise choose the conventional option and mention it.

## 4. Implement

- **Pick the building block before coding.** Inspect the feature first and split it by what each part does, then give each part the smallest Angular piece that fits:
  - **Component**: renders its own markup (`HoldRing`, `ActionButton`).
  - **Attribute directive**: behaviour on an element that already exists: event handling, gestures, host attributes, classes or styles, with no markup of its own (`Hold` for press-and-hold, `Motion`, `FormField`). State the template needs goes out through a signal and `exportAs`, results through outputs.
  - **Pipe**: pure formatting of a value in a template.
  - **Service**: state or I/O shared across components (`RequestTracker`, `ActionService`).
  - **Plain function or class**: logic with no template and no DI (`navItems`, `lazyRows`).
    A component that is the first user of a reusable behaviour does not own it: when its template binds a cluster of events (pointer, keyboard, focus) or its class grows timers or frame loops unrelated to what it renders, move them into a directive.
- **Check the design against SOLID, as heuristics, not rules.**
  - **S, one reason to change.** Drawing, state and wiring live apart: `imageGallery` holds the gallery rules, `ImageUpload` draws and wires them, `entity-edit-page-actions.ts` wires the editor's actions. Split a piece when it mixes rendering with state or I/O.
  - **O, extend by adding, not by branching.** New behaviour plugs in through registration, inputs and templates (`ActionService.register`, `SpeedMenu`'s `#item`, a new slot row in a menu), never through an `if (page === …)` or a growing `switch` in a shared piece.
  - **L, variants keep the contract.** Everything behind a shared shape behaves the same: the three entity services take the same arguments (arrays for `create` and `update`), and every confirmed action's `run` returns the request's Promise.
  - **I, take only what you use.** Inputs and options objects carry the few functions or values a piece needs (`EntityEditPageActionsOptions`, `loadPage`), not a whole service or page.
  - **D, shared code depends on what is passed in.** `shared/` gets loaders and callbacks from the page (`EntityList`'s `api`, `editorLink`) and never imports a feature service; the layer rules enforce the direction.
  - **Trade-off.** Apply a principle when there is a real second user or a real reason to change now. Simplicity and "do only what was asked" win over speculative abstraction (see "Add abstractions … for later" in section 7). When you knowingly bend a principle, say so in one line of the reply.
- **Do only what was asked, one step at a time.** No extra features, refactors, spacing tweaks or "while I'm here" changes. If you see something worth doing, mention it as a follow-up in your reply and leave it.
- **Shared concerns are app-wide, never per component.** Error handling, notifications and similar behavior get one global implementation in `core/` or `shared/`. Do not write component-specific error handling (no local `catch` with custom messages); let errors reach the global handling.
- **Shared components stay generic; use-case logic lives in the page.** A component reused by several pages (for example `DetailsForm`, used by the new, edit and empty-state screens) only takes data in through inputs and reports through outputs (`(submitted)` with the form value). It never branches on which page it is in (`if (product) put else post`), never sends a page's HTTP request and never navigates. The page that owns the use case decides what happens: which request to send, what to reload, where to go. HTTP for a feature goes through that feature's service (`features/products/products.service.ts`), never `HttpClient` in a component.
- **Exception: shared page components.** Logic that every entity feature (orders, products, customers) repeats on a whole page goes into one shared page component, for example `EntityList` (`shared/entity/entity-list`). It may load data and navigate, but only through what the feature page passes in: the feature service's `api`, and it navigates relative to the current route unless the page passes an `editorLink`. It never imports a feature service or hard-codes a route. Add new shared list-page behavior there instead of repeating it in the three feature pages.
- Make the smallest complete change: wire it in (route, import, menu entry), handle the empty state, and nothing beyond the request.
- Reuse existing services, components and tokens. Add a dependency only when the platform and Optimus have nothing for it, and say so in your reply.
- Write whole files with `Write` when most of a file changes; use `Edit` for targeted changes. Batch independent edits in one turn.
- If a file changed on disk since you read it, re-read it before overwriting. The user often edits in parallel, so keep their changes.

## 5. Code checks, in as few tool calls as possible

Measured on this machine: `prettier` about 1s, `ng lint` about 3s, `npm run build` about 3s. The checks are cheap. **Tool-call round trips are the expensive part**, so batch them.

**One command for the code checks**, run once after the edits:

```sh
npx prettier --write <changed files> >/dev/null && npx ng lint 2>&1 | grep -E "pass|error|warning"; npm run build 2>&1 | grep -iE " error|warning|complete"
```

Do not pipe `ng lint` into `tail -1`, because its last line is blank. The build must finish without errors or new warnings; bundle budget warnings count.

No `npm test` and no browser check here: those belong to the `tester` skill and run only when the user asks.

**Target flow for an S task, about four tool calls:** (1) read the target file and any library `.d.ts` in parallel; (2) edit; (3) one Bash call with the code checks; (4) report.

If a check cannot run, say which and why. Never report something as working without evidence; say plainly that it is untested until the user asks for testing.

## 6. Environment facts (Windows, Git Bash)

- No Python and no `bc`. Use Node for scripts and arithmetic.
- Edit text and Markdown with `Edit`/`Write`, never with `node -e` or `sed` strings that contain backticks or nested quotes: Bash breaks the quoting and runs fragments as commands.
- Headless Chrome must run with `--no-proxy-server`; otherwise every page load waits 21s for the system proxy to time out. `ui-check.mjs` already does this.
- Git Bash rewrites arguments that start with `/` into Windows paths. Pass URLs whole (`https://...`) or paths without the leading slash.
- No Unix `sleep` loops for waiting on a background task you started; you are notified when it ends.

## 7. Anti-patterns

| Do not                                                          | Instead                                                                   |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Plan, survey options or ask questions for an S task             | Do it and mention the one assumption                                      |
| Re-read files or re-run identical searches                      | Use what is already in context                                            |
| Add abstractions, services or generic helpers "for later"       | Write the concrete code the task needs now                                |
| Refactor or reformat code outside the task                      | Mention it as a follow-up                                                 |
| Add a package for something small                               | Use Angular, the platform or Optimus                                      |
| Fight library CSS with specificity, `!important` or `::ng-deep` | Use the library's inputs, tokens or preset                                |
| Silence lint or type errors, or weaken checks                   | Fix the cause                                                             |
| Swallow errors with an empty `catch`                            | Handle the error, or let it surface                                       |
| Guess why the UI looks wrong                                    | Read the code and library sources; offer a browser check through `tester` |
| Claim "fixed" or "works" after only a build                     | Say "builds, untested" until the user asks to test                        |
| Leave placeholder logic when working code was requested         | Implement it, or state clearly what is missing                            |

## 8. Before you finish

Read your own diff once and check: it solves the stated problem; nothing unrelated changed; edge cases and failure paths are handled; the layer rules and conventions are respected; each new piece has one job and shared pieces take only what they use (SOLID, section 4); there are no comments; every claim in your reply is backed by a check you actually ran.

## 9. Report

Keep it short: what changed (with file links), any decision the user should know about, which code checks ran, and a one-line note that tests were not written or run (the user asks for them with the `tester` skill). Skip narration of routine steps.

**Explanations:** when the user asks how or why something works, give only the essential sentences: the cause, then the mechanism in short numbered steps, then the fix or options. No background and no repetition.

# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Feature 1: Project setup

- **Did**: Ran npm install, verified Oxlint/Oxfmt/Husky are present. No any/ts-ignore used.
- **Decision & justification**: N/A — followed the template's existing setup, no design choice made.

## 2026-12-14 — Feature 2: SearchBar

- **Did:** Created `SearchBar` with controlled input and controlled select. `city` and `units` live in `SearchBar`. On submit, `onSearch(city, units)` is called to pass data to `App`.
- **Options considered:** Keep `city`/`units` in `App` (lifted state) vs in `SearchBar` (local state + callback).
- **Decision & justification:** Chose local state in `SearchBar` because `App` doesn't use this data for anything else yet, and `SearchBar` is the only place for input.
- **Concepts explained:** Controlled components, lifting state up vs local state, callback props.
- **TODO:** Fetch logic (Feature 3).

## 2026-12-14 — Feature 3: Fetch, loading, error

- **Did:** Added `useEffect` in `App` that fetches geocoding then weather from Open-Meteo when `searchParams` changes. Added `loading`, `error`, `weather` states. Cleanup via `AbortController` — aborts stale requests on city change/unmount. Error handling: `try/catch`, `AbortError` ignored, human-readable messages.
- **Options considered:** Fetch logic in `App` vs custom hook `useWeather`. Chose `App` for now; custom hook deferred until Feature 4 if duplication appears.
- **Decision & justification:** Fetch in `App` because currently only one place uses it (search). If refetch in Feature 4 creates duplication, extract to a custom hook.
- **Concepts explained:** `useEffect` dependencies, `AbortController` cleanup, `try/catch/finally`, `AbortError` handling, stale closures, storing `units` with `weather` for self-contained result.
- **TODO:** Feature 4 — saved-locations (decision: `useState` vs `useReducer`).

## 2026-12-15 — Feature 4: Saved-locations (in progress)

- **Did:** Added `SavedLocation`, `Status`, `LocationAction` types. Implemented `locationReducer` with cases `ADD_LOCATION`, `REMOVE_LOCATION`, `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`. Created `useLocationReducer` hook (WIP — currently returns JSX, needs refactor to return `{ locations, dispatch }`). Wired `useReducer` into `App`. UI for saved-locations is in progress.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection + per-item fetch lifecycle.
- **Decision & justification:** Chose `useReducer` because (a) all status transitions (`idle → loading → success/error`) live in one place, (b) add/remove/refetch stay consistent as the collection changes, (c) the reducer is a pure function and can be unit-tested in isolation without React.
- **Concepts explained:** reducer as a pure function, `action.payload` shapes per action type, immutable updates with `map`/`filter`/spread, per-item `status` lifecycle, `id`-based lookup, why `payload` for `FETCH_START` is only `{ id }` (rest is already in state).
- **TODO:** Refactor `useLocationReducer` (remove JSX, return `{ locations, dispatch }`); fix `App.tsx` UI (one Add button outside the list, Remove/Refetch per item); add `latitude`/`longitude` to `weather`; implement real refetch in `useEffect` (Feature 6); `useLocalStorage` (Feature 5); Error Boundary (Feature 7); tests (Feature 8); deploy; PR.

## 2026-12-16 — Feature 6: Refetch in useEffect

- **Did:** Added `refetchId` state. Refetch button sets `refetchId` (not dispatch directly). `useEffect` on `[refetchId]` finds location by id, dispatches `FETCH_START`, fetches weather by `latitude`/`longitude`/`units`, dispatches `FETCH_SUCCESS`/`FETCH_ERROR`, resets `refetchId` to `null` in `finally`. `AbortController` cleanup. `AbortError` ignored in `catch`.
- **Options considered:** `useEffect` inside each location card vs one `useEffect` in `App` on `refetchId`.
- **Decision & justification:** One `useEffect` in `App` on `refetchId` — avoids N effects and infinite loop (status change would re-trigger effect if it depended on status).
- **Concepts explained:** `refetchId` as a signal, why not depend on `status`, `AbortError` handling, `finally` reset, `locations` not in deps to avoid loop.
- **Note:** `// eslint-disable-next-line react-hooks/exhaustive-deps` used for the refetch `useEffect` — `locations` is intentionally not in the dependency array to avoid an infinite loop (adding `locations` would re-trigger the effect on every `FETCH_START` status change).
- **TODO:** Feature 5 (`useLocalStorage`), Feature 7 (Error Boundary), Feature 8 (tests), deploy, PR.

## 2026-12-16 — Feature 5: useLocalStorage

- **Did:** Created `useLocalStorage<T>` hook (lazy init from localStorage, `useEffect` save on `[key, storedValue]`). Replaced `useReducer` with `useLocalStorage` + manual `dispatch` (calls `locationReducer` and `setLocations`). `locationReducer` stays a pure function.
- **Options considered:** `useReducer` + `useEffect` inline vs `useLocalStorage` + manual `dispatch`. Chose the latter to satisfy the custom-hook requirement.
- **Decision & justification:** `useLocalStorage` + manual `dispatch` — persistence in a reusable hook, `locationReducer` still testable in isolation.
- **Concepts explained:** `localStorage` key/value, lazy `useState` init, `useEffect` save, why `useReducer` and `useLocalStorage` don't combine directly, `as const` for tuple return.
- **TODO:** Feature 7 (Error Boundary), Feature 8 (tests), deploy, PR.

## 2026-12-17 — Feature 7: Error Boundary

- **Did:** Created `ErrorBoundary` class component with `getDerivedStateFromError` and `componentDidCatch`. `fallback` prop renders fallback UI. Wrapped `App` in `ErrorBoundary` in `main.tsx`. Added `BuggyComponent` test trigger (throws in render, not in `onClick`).
- **Options considered:** Wrap whole `App` vs wrap part. Chose whole `App` for simplicity; test trigger demonstrates the boundary.
- **Decision & justification:** Whole `App` wrapped — any render error shows fallback instead of white screen. `BuggyComponent` throws in render (Error Boundary doesn't catch event handler errors).
- **Concepts explained:** Error Boundary catches render/lifecycle errors, not event handlers/async. Class component required (hooks can't catch render errors). `getDerivedStateFromError` vs `componentDidCatch`.
- **TODO:** Feature 8 (tests), deploy, PR.

## 2026-12-17 — Feature 8: Unit tests

- **Did:** Added tests for `locationReducer`, `api/weather`, `SearchBar`, `SavedLocationsList`, `useWeatherSearch`, `useWeatherRefetch`, `refetchLocation`, `App`. Coverage: 90.07% statements, 94.06% lines, 97.14% functions, 74.13% branches (all thresholds met).
- **Options considered:** Test reducer first vs components first. Chose reducer first (pure, no mocks), then api, then components/hooks.
- **Decision & justification:** `locationReducer` first — pure function, covers all cases. `api/weather` with `mockImplementation` by URL (more reliable than `mockResolvedValueOnce` — effect can re-run). `App` integration test with `localStorage.clear()`.
- **Concepts explained:** Vitest + RTL, `renderHook`, `waitFor`, `userEvent`, `vi.stubGlobal`, `mockImplementation` vs `mockResolvedValueOnce`, coverage thresholds, `u` flag for regexps.
- **TODO:** Update PR description (Task URL, Screenshot, Deployment, Dates, Self-check), finish PR.
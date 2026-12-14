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
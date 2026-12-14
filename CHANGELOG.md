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
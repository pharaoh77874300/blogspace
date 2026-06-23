# Project Guidance

## User Preferences

[No preferences yet]

## Verified Commands

**Frontend** (run from `src/frontend/`):

- **install**: `pnpm install --prefer-offline`
- **typecheck**: `pnpm typecheck`
- **lint fix**: `pnpm fix`
- **build**: `pnpm build`

**Backend** (run from `src/backend/`):

- **install**: `mops install`
- **typecheck**: `mops check --fix`
- **build**: `mops build`

**Backend and frontend integration** (run from root):

- **generate bindings**: `pnpm bindgen` This step is necessary to ensure the frontend can call the backend methods.

## Learnings

- `{ record with ... }` spread fails (M0179) when the source record type has `var` fields — must enumerate all fields explicitly
- `if (cond) {} else { ... }` with empty block before `else` causes M0001 syntax error — use `if (cond) { ... }` directly
- All Iter/Array/List/Map functions must use dot notation (M0236): `_.toArray()`, `_.filter(f)`, `_.drop(n)`, `_.take(n)`, `_.map(f)`, `post.tags.find(f)`
- `Principal.isAnonymous(x)` must be `x.isAnonymous()` (M0236)
- `.sort()` callback on `List` must explicitly return `Order.Order` type
- Backend verified compile commands: `caffeine check && caffeine build` (run from `src/backend/`)

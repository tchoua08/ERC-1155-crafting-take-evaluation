# ERC-1155 crafting take-home (Node.js)

## Task

Fix the starter modules under `src/data`, `src/domain`, and `src/bench.js` until `submit` passes the closed validator.

## Setup

```bash
rm -rf node_modules package-lock.json
npm install
```

Bench state: **`.erc1155-bench-state.json`** (gitignored). Delete it for a clean slate.

## One process (default)

Start the bench **once** and type commands at the prompt:

```bash
npm start
# or: node src/index.js
```

You will see `bench>`. Example session:

```
bench> reset
bench> pair 1 2
bench> craft
bench> craft
bench> submit
bench> exit
```

Commands: `help`, `status`, `pair <a> <b>`, `craft`, `reset`, `submit`, `exit` / `quit`.

## Optional: non-interactive batch (same process)

```bash
node src/index.js run reset pair 1 2 craft craft submit
```

## Submission contract

Use **`submitCraftingSession`** from `src/lib/submission.js` only. Payload: `initialBalances`, `craftOperations`, `finalBalances` (see validator docs).

## Deliverables

Your patched `.js` files plus a short verification note.

## Approach, Decisions, and Assumptions

I implemented the crafting flow as a small ERC-1155-style inventory simulator where each token id maps to a fungible balance. The recipe book uses unordered pairs, because a crafting recipe should not depend on the order in which the player selects the two input items.

Canonical recipes:

- `1 + 2 -> 10`
- `2 + 3 -> 11`
- `1 + 3 -> 12`

Key decisions:

- `recipeKey` normalizes input pairs before lookup, so `pair 1 2` and `pair 2 1` resolve to the same recipe.
- Each successful craft consumes one unit of both input token ids and mints one unit of the output id.
- Failed crafts, such as unknown recipes or insufficient balances, leave inventory and operation history unchanged.
- The submission payload is built from the domain state only; the validator-facing `submitCraftingSession` helper is reused as required instead of reimplementing validation rules.

Assumptions:

- Recipes are unordered combinations of two ERC-1155 token ids.
- Crafting burns the two input token balances and mints exactly one output token.
- The initial balance snapshot must represent the state at the beginning of the crafting session, not the inventory at submission time.
- Only successful craft operations should be included in the operation log submitted to the validator.

## Setup and Review Instructions

```bash
npm install
npm run score
```

For a clean manual session:

```bash
rm -f .erc1155-bench-state.json
node src/index.js run reset pair 2 1 craft craft submit
```

Expected validator result for the manual session: `passed: true`, `score: 100`.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const STATE_PATH = join(process.cwd(), ".erc1155-bench-state.json");

export function defaultState() {
  const inventory = { "1": 3, "2": 3, "3": 1 };
  return {
    initialBalances: { ...inventory },
    inventory,
    tokenA: 1,
    tokenB: 2,
    opsLog: [],
  };
}

export function loadState() {
  if (!existsSync(STATE_PATH)) return defaultState();
  try {
    const raw = JSON.parse(readFileSync(STATE_PATH, "utf8"));
    const fallback = defaultState();
    return {
      initialBalances: raw.initialBalances ?? { ...fallback.initialBalances },
      inventory: raw.inventory ?? { ...fallback.inventory },
      tokenA: raw.tokenA ?? 1,
      tokenB: raw.tokenB ?? 2,
      opsLog: Array.isArray(raw.opsLog) ? raw.opsLog : [],
    };
  } catch {
    return defaultState();
  }
}

export function saveState(s) {
  writeFileSync(STATE_PATH, JSON.stringify(s, null, 2), "utf8");
}

export function statePath() {
  return STATE_PATH;
}

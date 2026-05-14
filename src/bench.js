/**
 * In-memory crafting bench.
 * State persists in `.erc1155-bench-state.json` so each `node src/index.js …` run shares state.
 */
import { applyCraftInPlace, cloneBalances } from "./domain/erc1155Craft.js";
import { submitCraftingSession } from "./lib/submission.js";
import { defaultState, loadState, saveState } from "./benchStateStore.js";

export const STARTER_INVENTORY = {
  "1": 3,
  "2": 3,
  "3": 1,
};

function read() {
  return loadState();
}

function write(s) {
  saveState(s);
}

export function getInventory() {
  return cloneBalances(read().inventory);
}

export function getOpsLog() {
  return [...read().opsLog];
}

export function setPair(a, b) {
  const s = read();
  s.tokenA = a;
  s.tokenB = b;
  write(s);
}

export function getPair() {
  const s = read();
  return { tokenA: s.tokenA, tokenB: s.tokenB };
}

export function craft() {
  const s = read();
  const next = cloneBalances(s.inventory);
  const crafted = applyCraftInPlace(next, s.tokenA, s.tokenB);
  if (!crafted) return false;

  s.inventory = next;
  s.opsLog = [...s.opsLog, { tokenA: s.tokenA, tokenB: s.tokenB }];
  write(s);
  return true;
}

export function reset() {
  const starter = defaultState();
  write({
    initialBalances: cloneBalances(starter.initialBalances),
    inventory: cloneBalances(starter.inventory),
    tokenA: starter.tokenA,
    tokenB: starter.tokenB,
    opsLog: [],
  });
}

export function submit() {
  const s = read();
  return submitCraftingSession({
    initialBalances: cloneBalances(s.initialBalances),
    craftOperations: s.opsLog,
    finalBalances: s.inventory,
  });
}

/**
 * ERC-1155-style balances (quantity per token id).
 */
import { RECIPE_OUTPUT_BY_KEY, recipeKey } from "../data/recipeBook.js";

export function cloneBalances(b) {
  return { ...b };
}

export function getCraftOutputId(tokenA, tokenB) {
  const k = recipeKey(tokenA, tokenB);
  return RECIPE_OUTPUT_BY_KEY[k];
}

/**
 * Applies one craft operation to an ERC-1155-style balance map.
 * Returns false and leaves balances unchanged when the recipe or inventory is invalid.
 */
export function applyCraftInPlace(inv, tokenA, tokenB) {
  const out = getCraftOutputId(tokenA, tokenB);
  if (out == null) return false;

  const sa = String(tokenA);
  const sb = String(tokenB);

  const requiredA = sa === sb ? 2 : 1;
  const requiredB = sa === sb ? 0 : 1;
  if ((inv[sa] ?? 0) < requiredA) return false;
  if (requiredB > 0 && (inv[sb] ?? 0) < requiredB) return false;

  inv[sa] = (inv[sa] ?? 0) - requiredA;
  if (requiredB > 0) inv[sb] = (inv[sb] ?? 0) - requiredB;
  inv[String(out)] = (inv[String(out)] ?? 0) + 1;
  return true;
}

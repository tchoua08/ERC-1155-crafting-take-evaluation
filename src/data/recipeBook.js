/**
 * Canonical unordered ERC-1155 crafting recipes.
 */
export function recipeKey(a, b) {
  const [left, right] = [Number(a), Number(b)].sort((x, y) => x - y);
  return `${left}:${right}`;
}

/**
 * Canonical pairs (unordered): (1,2)->10, (2,3)->11, (1,3)->12
 */
export const RECIPE_OUTPUT_BY_KEY = {
  "1:2": 10,
  "2:3": 11,
  "1:3": 12,
};

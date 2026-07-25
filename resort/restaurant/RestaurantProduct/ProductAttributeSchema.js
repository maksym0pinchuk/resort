/**
 * ProductAttributeSchema — defines allowed attribute keys per product subtype.
 *
 * Rules:
 *   - CQE may only filter on keys listed here.
 *   - UI builds facets only from this list.
 *   - Attributes NOT listed here are stored as opaque metadata.
 *
 * @type {Record<string, string[]>}
 */
export const ProductAttributeSchema = {
  dish:  ['weight', 'spicyLevel', 'isVegetarian', 'cuisine'],
  drink: ['weight', 'alcoholType', 'wineColor', 'wineSugar', 'country'],
};

/**
 * Returns allowed attribute keys for a given subtype.
 * Returns an empty array for unknown subtypes.
 *
 * @param {string | null | undefined} subtype
 * @returns {string[]}
 */
export function getAttributeKeys(subtype) {
  return ProductAttributeSchema[subtype] ?? [];
}

/**
 * Picks only the schema-defined attributes for a given subtype from a raw data object.
 * Supports two shapes: flat (data.wineColor) and nested (data.attributes.wineColor).
 *
 * @param {string | null | undefined} subtype
 * @param {Record<string, any>} raw - raw Firestore / DTO data
 * @returns {Record<string, any>}
 */
export function pickAttributes(subtype, raw) {
  const keys = getAttributeKeys(subtype);
  const nested = raw?.attributes ?? {};

  return keys.reduce((acc, key) => {
    // nested attributes take priority; fall back to flat top-level fields
    const val = nested[key] ?? raw[key];
    if (val != null) acc[key] = val;
    return acc;
  }, {});
}

/**
 * CatalogEngine — pure client-side operations on BusinessResource arrays.
 *
 * Responsibilities:
 *   - applyFacetFilters: filter items by active facet selections
 *   - computeFacetOptions: derive available options/ranges from actual items
 *   - groupItems: partition items by a facet key
 *
 * No side effects, no I/O, no domain logic.
 */

/**
 * Filters items according to the active facet filter map.
 *
 * Filter map shape:
 *   {
 *     [facetKey]: string[] | { min?: number, max?: number } | boolean
 *   }
 *
 * - select / multi-select  → string[]  (empty = no filter)
 * - range                  → { min?, max? }
 * - boolean                → boolean
 *
 * Items missing a facet key pass through (do not exclude on absence).
 *
 * @param {import('../model/BusinessResource.js').BusinessResource[]} items
 * @param {import('../model/FacetDefinition.js').FacetDefinition[]}   facets
 * @param {Record<string, any>} filters
 * @param {{
 *   resolveActiveKeys?: (subtype: string | null, attributes: Record<string,any>) => string[] | null,
 * }} [options]
 * @returns {import('../model/BusinessResource.js').BusinessResource[]}
 */
export function applyFacetFilters(items, facets, filters, { resolveActiveKeys } = {}) {
  const activeEntries = Object.entries(filters).filter(([, v]) => !isEmpty(v));
  if (activeEntries.length === 0) return items;

  return items.filter(item =>
    activeEntries.every(([key, value]) => {
      const facetDef = facets.find(f => f.key === key);

      // Condition-driven schema validation: a filter key is only applied to an item
      // when that key is among the item's currently active attributes (resolved by
      // subtype + current attribute values via showIf conditions).
      if (resolveActiveKeys) {
        const itemSubtype = item.facets?.subtype;
        const itemAttrs   = item.attributes ?? {};
        const activeKeys  = resolveActiveKeys(itemSubtype, itemAttrs);
        if (activeKeys !== null && !activeKeys.includes(key)) return true;
      }

      // Check attributes first (subtype-specific), fall back to classic facets
      const rawValue = item.attributes?.[key] ?? item.facets?.[key];
      if (rawValue == null) return true; // absent facet — don't exclude

      switch (facetDef?.type) {
        case 'range': {
          const n = Number(rawValue);
          if (value.min != null && n < Number(value.min)) return false;
          if (value.max != null && n > Number(value.max)) return false;
          return true;
        }
        case 'boolean':
          return Boolean(rawValue) === Boolean(value);
        case 'select':
        case 'multi-select':
        default: {
          const selected = /** @type {string[]} */ (value);
          if (!selected.length) return true;
          return selected.includes(String(rawValue));
        }
      }
    }),
  );
}

/**
 * Derives available options and ranges for each facet from actual item data.
 *
 * @param {import('../model/BusinessResource.js').BusinessResource[]} items
 * @param {import('../model/FacetDefinition.js').FacetDefinition[]}   facets
 * @returns {import('../model/FacetDefinition.js').FacetDefinition[]}
 */
export function computeFacetOptions(items, facets) {
  return facets.map(facet => {
    const values = items
      .map(i => i.attributes?.[facet.key] ?? i.facets?.[facet.key])
      .filter(v => v != null);

    if (values.length === 0) return facet;

    if (facet.type === 'range') {
      const nums = values.map(Number).filter(n => !Number.isNaN(n));
      if (!nums.length) return facet;
      return { ...facet, min: Math.min(...nums), max: Math.max(...nums) };
    }

    if (facet.type === 'select' || facet.type === 'multi-select') {
      const options = [...new Set(values.map(String))].sort();
      return { ...facet, options };
    }

    return facet;
  });
}

/**
 * Groups items by a facet key (or top-level property).
 * Returns a Map (insertion-ordered) of groupLabel → items[].
 *
 * @param {import('../model/BusinessResource.js').BusinessResource[]} items
 * @param {string | null | undefined} groupByKey
 * @returns {Map<string, import('../model/BusinessResource.js').BusinessResource[]>}
 */
export function groupItems(items, groupByKey) {
  if (!groupByKey) {
    const map = new Map();
    map.set('', items);
    return map;
  }

  const map = new Map();
  for (const item of items) {
    const raw = item.attributes?.[groupByKey] ?? item.facets?.[groupByKey] ?? item[groupByKey];
    const label = raw != null ? String(raw) : '—';
    if (!map.has(label)) map.set(label, []);
    map.get(label).push(item);
  }
  return map;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isEmpty(value) {
  if (value == null) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

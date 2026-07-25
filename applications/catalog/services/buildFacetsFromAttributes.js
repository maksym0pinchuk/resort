import { createFacetDefinition } from '../model/FacetDefinition.js';

/**
 * buildFacetsFromAttributes — Facet Builder.
 *
 * Derives FacetDefinitions from the actual attribute values present in a set
 * of BusinessResource items, filtered through the Attribute Resolution Engine.
 *
 * Rules:
 *   - Only active attributes are considered (showIf conditions are evaluated
 *     per-item against that item's current attribute values).
 *   - Options are derived from actual item values (no hardcoded lists).
 *   - Facets whose values are empty across all items are omitted.
 *   - The output can be appended to core facets (subtype, price, isAvailable).
 *
 * @param {import('../model/BusinessResource.js').BusinessResource[]} items
 * @param {Record<string, { attributeFields?: object[] }>} subtypeRegistry
 * @param {{ resolveActiveAttributes?: (definition: object, attributes: object) => object[] }} options
 * @returns {import('../model/FacetDefinition.js').FacetDefinition[]}
 */
export function buildFacetsFromAttributes(items, subtypeRegistry, options = {}) {
  const resolveActiveAttributes = options.resolveActiveAttributes ?? defaultResolveActiveAttributes;
  const accumulator = new Map();

  for (const item of items) {
    const subtype = item.facets?.subtype;
    const def     = subtypeRegistry[subtype];
    if (!def) continue;

    const attrs        = item.attributes ?? {};
    const activeFields = resolveActiveAttributes(def, attrs);

    for (const field of activeFields) {
      const val = attrs[field.key];
      if (val == null) continue;

      if (!accumulator.has(field.key)) {
        accumulator.set(field.key, { label: field.label, type: field.type, values: new Set() });
      }
      accumulator.get(field.key).values.add(String(val));
    }
  }

  return Array.from(accumulator.entries()).map(([key, { label, values }]) =>
    createFacetDefinition({
      key,
      label,
      type:    'select',
      options: [...values].sort(),
    }),
  );
}

function defaultResolveActiveAttributes(definition, currentAttributes) {
  const attrs = currentAttributes ?? {};
  return (definition?.attributeFields ?? []).filter(field => {
    if (!field.showIf || field.showIf.length === 0) return true;
    return field.showIf.every(condition => {
      const value = attrs[condition.key];
      if (condition.operator === 'eq') return value === condition.value;
      if (condition.operator === 'in') return Array.isArray(condition.value) && condition.value.includes(value);
      return false;
    });
  });
}

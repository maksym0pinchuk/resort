/**
 * FacetDefinition — describes a filterable dimension exposed by a CatalogSource.
 *
 * Sources declare which facets they provide; the application layer merges them.
 * The UI generates filter controls dynamically from these definitions.
 *
 * @typedef {'select' | 'multi-select' | 'range' | 'boolean'} FacetType
 *
 * @typedef {Object} FacetDefinition
 * @property {string}      key     - Matches the key inside BusinessResource.facets
 * @property {FacetType}   type    - Determines which filter control to render
 * @property {string}      label   - Human-readable label (Ukrainian)
 * @property {any[]}       [options] - Pre-defined options for select/multi-select.
 *                                     If omitted, options are derived from actual item facets at query time.
 */

/**
 * @param {{ key: string, type: FacetType, label: string, options?: any[] }} data
 * @returns {FacetDefinition}
 */
export function createFacetDefinition({ key, type, label, options }) {
  return { key, type, label, ...(options !== undefined ? { options } : {}) };
}

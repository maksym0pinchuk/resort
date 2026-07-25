/**
 * Port contract only. No infrastructure imports allowed.
 *
 * Port: CatalogSource.
 *
 * Implemented by infrastructure adapters for each bounded context.
 * Each adapter handles one bounded context (e.g. hotel, restaurant, event).
 *
 * The adapter is responsible for pushing filtering and scoping to the data layer
 * (Firestore queries, API calls) rather than loading full collections into memory.
 *
 * No domain entities — only flat, serializable DTOs.
 */
export default class ICatalogSource {
  /**
   * The bounded context this source belongs to.
   * Used by pipeline steps to route requests to the correct source(s).
   *
   * @type {string}
   */
  get context() {
    throw new Error('ICatalogSource.context — not implemented');
  }

  /**
   * Fetch resources scoped to the given parameters.
   *
   * Implementations MUST push filtering to the data layer (Firestore where,
   * API query params) — loading the full collection is forbidden.
   *
   * @param {{
   *   entityIds?: Set<string> | null,  - Restrict to this set of IDs (from navigation scope)
   *   query?:     string,              - Text search (title prefix)
   *   filters?:   Record<string, any>, - Facet filter values (equality / range)
   *   limit?:     number | null,       - Max results (null = no limit, load all)
   * }} [params]
   * @returns {Promise<{
   *   items: import('../model/BusinessResource.js').BusinessResource[],
   * }>}
   */
  async getResources(params) {
    throw new Error('ICatalogSource.getResources — not implemented');
  }

  /**
   * Returns the facet definitions this source exposes.
   *
   * Facets are static per-source (not scope-dependent).
   * The result can be cached; it changes only when the source schema changes.
   *
   * @returns {Promise<import('../model/FacetDefinition.js').FacetDefinition[]>}
   */
  async getFacets() {
    throw new Error('ICatalogSource.getFacets — not implemented');
  }
}

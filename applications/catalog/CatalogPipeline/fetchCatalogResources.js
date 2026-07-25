/**
 * Pipeline step: fetch catalog resources from the appropriate source(s).
 *
 * Dispatches the request to sources matching the context.
 * Passes all scope parameters down to the source so the data layer
 * (Firestore, API) handles filtering — no in-memory post-processing.
 *
 * Returns an empty result immediately when entityIds is an empty Set,
 * avoiding a pointless database round-trip for an empty navigation scope.
 *
 * @param {{ sources: import('./ICatalogSource.js').default[] }} deps
 * @param {{
 *   context?:    string,
 *   entityIds?:  Set<string> | null,
 *   query?:      string,
 *   filters?:    Record<string, any>,
 *   limit?:      number | null,
 * }} [params]
 * @returns {Promise<{
 *   items: import('../model/BusinessResource.js').BusinessResource[],
 *   total: number,
 * }>}
 */
export async function fetchCatalogResources({ sources }, {
  context   = 'all',
  entityIds = null,
  query     = '',
  filters   = {},
  limit     = null,
} = {}) {
  if (entityIds !== null && entityIds.size === 0) {
    return { items: [], total: 0 };
  }

  const activeSources = context === 'all'
    ? sources
    : sources.filter(s => s.context === context);

  const settled = await Promise.allSettled(
    activeSources.map(s => s.getResources({ entityIds, query, filters, limit })),
  );

  settled
    .filter(r => r.status === 'rejected')
    .forEach(r => console.warn('[fetchCatalogResources] source failed:', r.reason));

  const items = settled
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value.items);

  const sorted = items.sort((a, b) => a.title.localeCompare(b.title, 'uk'));

  return { items: sorted, total: sorted.length };
}

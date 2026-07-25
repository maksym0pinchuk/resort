import { buildCatalogFacetsKey } from '../services/CacheKeyFactory.js';

/**
 * Pipeline step: fetch and merge facet definitions from all active sources.
 *
 * Facets are static per-source and change only when the source schema changes,
 * so the result is cached with a longer TTL than resource data.
 *
 * @param {{
 *   sources: import('./ICatalogSource.js').default[],
 *   cache?:  import('./ICatalogCache.js').ICatalogCache,
 * }} deps
 * @param {{ context?: string }} [params]
 * @returns {Promise<import('../model/FacetDefinition.js').FacetDefinition[]>}
 */
export async function fetchCatalogFacets({ sources, cache }, { context = 'all' } = {}) {
  const activeSources = context === 'all'
    ? sources
    : sources.filter(s => s.context === context);

  const fetch = async () => {
    const settled = await Promise.allSettled(activeSources.map(s => s.getFacets()));

    settled
      .filter(r => r.status === 'rejected')
      .forEach(r => console.warn('[fetchCatalogFacets] source failed:', r.reason));

    return mergeFacets(
      settled.filter(r => r.status === 'fulfilled').flatMap(r => r.value),
    );
  };

  return cache
    ? cache.getOrSet(buildCatalogFacetsKey(context), fetch, { ttl: 10 * 60_000, staleWhileRevalidate: true })
    : fetch();
}

function mergeFacets(all) {
  const seen = new Set();
  return all.filter(f => {
    if (seen.has(f.key)) return false;
    seen.add(f.key);
    return true;
  });
}

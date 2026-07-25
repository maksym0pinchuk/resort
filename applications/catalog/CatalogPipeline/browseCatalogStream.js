import { fetchCatalogNodes }     from './fetchCatalogNodes.js';
import { fetchCatalogFacets }    from './fetchCatalogFacets.js';
import { fetchCatalogResources } from './fetchCatalogResources.js';
import { groupCatalogItems }     from './groupCatalogItems.js';
import { buildCatalogDataKey, buildCatalogScopeKey } from '../services/CacheKeyFactory.js';

const DATA_TTL = 5 * 60_000;

/**
 * @typedef {{
 *   stage:  'structure' | 'ready',
 *   nodes:  Array<{ id: string, parentId: string | null, type: string, label: string, entityId?: string }>,
 *   facets: import('../model/FacetDefinition.js').FacetDefinition[],
 *   items:  import('../model/BusinessResource.js').BusinessResource[],
 *   groups: Map<string, import('../model/BusinessResource.js').BusinessResource[]>,
 *   total:  number,
 * }} CatalogSnapshot
 */

/**
 * browseCatalogStream — request-driven catalog pipeline as an async generator.
 *
 * Each stage is a data fetch, not an in-memory transform.
 * No full collection is ever loaded — every request is scoped.
 *
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │  Stage        │ What is fetched               │ UI intent                │
 * ├──────────────────────────────────────────────────────────────────────────┤
 * │  'structure'  │ nodes + facets (parallel)     │ Render navigation + UI   │
 * │               │ (fast, cached)                │ shell before items load  │
 * ├──────────────────────────────────────────────────────────────────────────┤
 * │  'ready'      │ scoped resources              │ Final display state       │
 * │               │ (filtered/paginated at source) │                          │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 * @param {{
 *   sources:         import('./ICatalogSource.js').default[],
 *   navigationTree?: import('./ICatalogNavigationTree.js').default,
 *   cache?:          import('./ICatalogCache.js').ICatalogCache,
 * }} deps
 *
 * @param {{
 *   context?:  string,
 *   query?:    string,
 *   filters?:  Record<string, any>,
 *   nodeId?:   string | null,
 *   groupBy?:  'tree' | string | null,
 *   limit?:    number | null,
 * }} [params]
 *
 * @yields {CatalogSnapshot}
 */
export async function* browseCatalogStream(deps, params = {}) {
  const {
    context   = 'all',
    query     = '',
    filters   = {},
    nodeId    = null,
    entityIds: paramsEntityIds = undefined,
    groupBy   = null,
    limit     = null,
  } = params;
  const { sources, navigationTree, cache } = deps;

  // ── Stage 'structure': navigation nodes + facets (parallel, fast) ─────────
  const [nodes, facets] = await Promise.all([
    fetchCatalogNodes({ navigationTree }, { context, parentId: nodeId }),
    fetchCatalogFacets({ sources, cache }, { context }),
  ]);

  yield {
    stage:  'structure',
    nodes,
    facets,
    items:  [],
    groups: new Map(),
    total:  0,
  };

  // ── Stage 'ready': scoped resources ───────────────────────────────────────
  // entityIds priority: params (client-side tree) > navigationTree lookup > null (unscoped)
  const entityIds = paramsEntityIds !== undefined
    ? paramsEntityIds
    : (nodeId !== null && navigationTree)
      ? await navigationTree.getEntityIds(context, nodeId)
      : null;

  // Cache clean fetches (no search query, no active filters) at the app level.
  // Unscoped (null) → keyed by context. Scoped (Set) → keyed by sorted entityIds.
  // SWR: stale data returned immediately; fresh data arrives via re-subscription.
  const isCleanFetch = !query && !Object.values(filters).some(v => v != null);

  let items, total;
  if (isCleanFetch && cache) {
    const dataKey = entityIds === null
      ? buildCatalogDataKey(context)
      : buildCatalogScopeKey(context, entityIds);
    const result = await cache.getOrSet(
      dataKey,
      () => fetchCatalogResources({ sources }, { context, entityIds, query: '', filters: {} }),
      { ttl: DATA_TTL, staleWhileRevalidate: true },
    );
    items = result.items;
    total = result.total ?? items.length;
  } else {
    ({ items, total } = await fetchCatalogResources({ sources }, {
      context,
      entityIds,
      query,
      filters,
      limit,
    }));
  }

  const groups = groupCatalogItems(items, { groupBy, subtreeNodes: nodes });

  yield {
    stage: 'ready',
    nodes,
    facets,
    items,
    groups,
    total,
  };
}

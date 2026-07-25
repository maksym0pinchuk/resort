/**
 * CacheKeyFactory — centralized key builder for catalog read-model cache entries.
 *
 * Key layout:  catalog:{contextId}:{type}[:{scope}]
 *
 *   catalog:{contextId}:facets
 *     Merged facet definitions. Static per source schema.
 *
 *   catalog:{contextId}:data
 *     Full unscoped dataset for a context (all items, title-sorted).
 *
 *   catalog:{contextId}:data:{scopeKey}
 *     Scoped dataset for a navigation node (sorted entityIds joined by ',').
 *
 * Prefix  catalog:{contextId}  covers ALL entries for a context, so a single
 * cache.invalidate(prefix) flushes facets + data on any write.
 */

const NS = 'catalog';

export function buildCatalogFacetsKey(contextId) {
  return `${NS}:${contextId}:facets`;
}

export function buildCatalogDataKey(contextId) {
  return `${NS}:${contextId}:data`;
}

/**
 * Key for a scoped (navigation-filtered) fetch.
 * Stable across renders because entityIds are sorted before joining.
 *
 * @param {string}      contextId
 * @param {Set<string>} entityIds
 */
export function buildCatalogScopeKey(contextId, entityIds) {
  return `${NS}:${contextId}:data:${[...entityIds].sort().join(',')}`;
}

/**
 * Prefix that covers every cached entry for a context.
 * Pass to cache.invalidate() after any write in that context.
 *
 * @param {string} contextId
 */
export function buildCatalogContextPrefix(contextId) {
  return `${NS}:${contextId}`;
}

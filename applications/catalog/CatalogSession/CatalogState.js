/**
 * @typedef {{
 *   context:   string,
 *   nodeId:    string | null,
 *   entityIds: Set<string> | null,
 *   query:     string,
 *   filters:   Record<string, any>,
 *   stage:     'idle' | 'structure' | 'ready',
 *   nodes:   Array<{ id: string, parentId: string | null, type: string, label: string, entityId?: string }>,
 *   facets:  import('../model/FacetDefinition.js').FacetDefinition[],
 *   items:   import('../model/BusinessResource.js').BusinessResource[],
 *   groups:  Map<string, import('../model/BusinessResource.js').BusinessResource[]>,
 *   total:   number,
 * }} CatalogState
 */

/**
 * @param {string} [context]
 * @returns {CatalogState}
 */
export function createInitialState(context = 'all') {
  return {
    context,
    nodeId:    null,
    entityIds: null,
    query:     '',
    filters:   {},
    stage:     'idle',
    nodes:   [],
    facets:  [],
    items:   [],
    groups:  new Map(),
    total:   0,
  };
}

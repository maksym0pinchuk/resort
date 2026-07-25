/**
 * projectCatalogReadModel — derives display-ready state from session state.
 *
 * Pure projection. No business logic. No I/O.
 * Called by UI hooks on each state update.
 *
 * @param {import('../CatalogSession/CatalogState.js').CatalogState} state
 * @returns {{
 *   context:   string,
 *   nodeId:    string | null,
 *   query:     string,
 *   filters:   Record<string, any>,
 *   nodes:     any[],
 *   facets:    import('../model/FacetDefinition.js').FacetDefinition[],
 *   items:     import('../model/BusinessResource.js').BusinessResource[],
 *   groups:    Map<string, import('../model/BusinessResource.js').BusinessResource[]>,
 *   total:     number,
 *   isLoading: boolean,
 *   isEmpty:   boolean,
 * }}
 */
export function projectCatalogReadModel(state) {
  return {
    context:   state.context,
    nodeId:    state.nodeId,
    query:     state.query,
    filters:   state.filters,
    nodes:     state.nodes,
    facets:    state.facets,
    items:     state.items,
    groups:    state.groups,
    total:     state.total,
    isLoading: state.stage !== 'ready',
    isEmpty:   state.stage === 'ready' && state.items.length === 0,
  };
}

/**
 * buildCatalogQuery — maps current session state to pipeline query params.
 *
 * Pure function: no I/O, no side effects.
 * Called by CatalogPipeline before each fetch cycle.
 *
 * @param {import('../CatalogSession/CatalogState.js').CatalogState} state
 * @returns {{
 *   context: string,
 *   nodeId:  string | null,
 *   query:   string,
 *   filters: Record<string, any>,
 * }}
 */
export function buildCatalogQuery(state) {
  return {
    context:   state.context,
    nodeId:    state.nodeId    ?? null,
    entityIds: state.entityIds ?? null,
    query:     state.query     ?? '',
    filters:   state.filters   ?? {},
  };
}

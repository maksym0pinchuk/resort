import { CatalogEvents } from './CatalogEvents.js';

/**
 * Pure reducer — maps (state, event) → next state.
 * Never mutates; always returns a new object or the same reference if unchanged.
 *
 * @param {import('./CatalogState.js').CatalogState} state
 * @param {{ type: string, [k: string]: any }} event
 * @returns {import('./CatalogState.js').CatalogState}
 */
export function catalogReducer(state, event) {
  switch (event.type) {

    case CatalogEvents.CONTEXT_SELECTED:
      return {
        ...state,
        context: event.context,
        nodeId: null, entityIds: null, query: '', filters: {},
        stage: 'idle', nodes: [], items: [], groups: new Map(), total: 0,
      };

    case CatalogEvents.NODE_SELECTED:
      return { ...state, nodeId: event.nodeId, stage: 'idle' };

    case CatalogEvents.SCOPE_CHANGED:
      return { ...state, entityIds: event.entityIds, stage: 'idle', items: [], groups: new Map(), total: 0 };

    case CatalogEvents.QUERY_CHANGED:
      return { ...state, query: event.query, stage: 'idle' };

    case CatalogEvents.FILTER_CHANGED:
      return {
        ...state,
        filters: { ...state.filters, [event.key]: event.value },
        stage: 'idle',
      };

    case CatalogEvents.PIPELINE_STRUCT:
      return { ...state, nodes: event.nodes, facets: event.facets, stage: 'structure' };

    case CatalogEvents.PIPELINE_READY:
      return {
        ...state,
        items:  event.items,
        groups: event.groups,
        total:  event.total,
        stage:  'ready',
      };

    default:
      return state;
  }
}

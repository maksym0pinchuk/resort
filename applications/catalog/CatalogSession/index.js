import { createInitialState } from './CatalogState.js';
import { catalogReducer }     from './CatalogReducer.js';

/**
 * createCatalogSession — event-driven state machine for the catalog subsystem.
 *
 * Single source of truth for: context, nodeId, query, filters, items, facets, groups.
 *
 * Flow:
 *   use case → session.emit(event)
 *            → reducer produces next state
 *            → subscribers notified (pipeline, UI)
 *
 * The pipeline subscribes to INTENT events and emits PIPELINE_* events back,
 * completing the reactive loop without the UI ever calling I/O directly.
 *
 * @param {{ context?: string }} [options]
 */
export function createCatalogSession({ context = 'all' } = {}) {
  let state = createInitialState(context);

  /** @type {Set<(state: import('./CatalogState.js').CatalogState, event: object) => void>} */
  const listeners = new Set();

  return {
    /** @returns {import('./CatalogState.js').CatalogState} */
    getState() { return state; },

    /** @param {{ type: string, [k: string]: any }} event */
    emit(event) {
      const next = catalogReducer(state, event);
      if (next === state) return;
      state = next;
      for (const fn of listeners) fn(state, event);
    },

    /**
     * Subscribe to state changes.
     * @param {(state: import('./CatalogState.js').CatalogState, event: object) => void} fn
     * @returns {() => void} unsubscribe
     */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

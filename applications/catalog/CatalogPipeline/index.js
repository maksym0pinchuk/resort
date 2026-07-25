import { browseCatalogStream }           from './browseCatalogStream.js';
import { buildCatalogQuery }             from '../CatalogQuery/index.js';
import { CatalogEvents, pipelineStruct,
         pipelineReady }                 from '../CatalogSession/CatalogEvents.js';

const INTENT_EVENTS = new Set([
  CatalogEvents.CONTEXT_SELECTED,
  CatalogEvents.NODE_SELECTED,
  CatalogEvents.SCOPE_CHANGED,
  CatalogEvents.QUERY_CHANGED,
  CatalogEvents.FILTER_CHANGED,
]);

/**
 * createCatalogPipeline — reactive execution engine.
 *
 * Subscribes to session INTENT events and runs the fetch pipeline.
 * Emits PIPELINE_STRUCT and PIPELINE_READY events back to the session
 * as each stage of browseCatalogStream completes.
 *
 * The pipeline is the only subsystem that touches I/O ports (sources, cache, tree).
 * It never calls UI code. The UI subscribes to session state instead.
 *
 * @param {{
 *   sources:         import('./ICatalogSource.js').default[],
 *   navigationTree?: import('./ICatalogNavigationTree.js').default,
 *   cache?:          import('./ICatalogCache.js').ICatalogCache,
 * }} deps
 * @param {ReturnType<import('../CatalogSession/index.js').createCatalogSession>} session
 * @returns {{ stop: () => void }}
 */
export function createCatalogPipeline(deps, session) {
  let abort = null;

  async function run(state) {
    if (abort) abort.abort();
    abort = new AbortController();
    const { signal } = abort;
    const query = buildCatalogQuery(state);

    try {
      for await (const snap of browseCatalogStream(deps, query)) {
        if (signal.aborted) return;
        if (snap.stage === 'structure') {
          session.emit(pipelineStruct(snap.nodes, snap.facets));
        } else if (snap.stage === 'ready') {
          session.emit(pipelineReady({ items: snap.items, groups: snap.groups, total: snap.total }));
        }
      }
    } catch (err) {
      if (!signal.aborted) console.error('[CatalogPipeline]', err);
    }
  }

  const unsub = session.subscribe((state, event) => {
    if (INTENT_EVENTS.has(event.type)) run(state);
  });

  return {
    stop() {
      unsub();
      if (abort) abort.abort();
    },
  };
}

import { useEffect, useMemo, useState }  from 'react';
import { createCatalogSession }          from '../../../../../applications/catalog/CatalogSession/index.js';
import { createCatalogPipeline }         from '../../../../../applications/catalog/CatalogPipeline/index.js';
import { projectCatalogReadModel }       from '../../../../../applications/catalog/CatalogReadModel/index.js';
import browseCatalog                     from '../../../../../applications/catalog/browseCatalog.js';
import { scopeByIds }                    from '../../../../../applications/catalog/CatalogSession/CatalogEvents.js';
import { buildCatalogContextPrefix }     from '../../../../../applications/catalog/services/CacheKeyFactory.js';
import { catalogConfig }                 from './config.js';
import { catalogCacheProvider }          from '../../singletons.js';

// Module-level: one session + pipeline per context, reused across mounts.
// Switching back to a visited context is instant (session + cache already warm).
const sessions  = new Map();
const pipelines = new Map();

function getOrCreateSession(context) {
  if (!sessions.has(context)) {
    const session  = createCatalogSession({ context });
    const pipeline = createCatalogPipeline(
      { sources: catalogConfig.sources, cache: catalogCacheProvider },
      session,
    );
    sessions.set(context, session);
    pipelines.set(context, pipeline);
  }
  return sessions.get(context);
}

/**
 * Invalidates the catalog data cache for a given context and triggers a pipeline rerun.
 *
 * Call after a mutation (create / update / delete) that changes the item set.
 *
 * @param {string} context  e.g. 'restaurant', 'hotel', 'event'
 */
export function invalidateCatalogItems(context) {
  catalogCacheProvider.invalidate(buildCatalogContextPrefix(context));
  const session = sessions.get(context);
  if (session) browseCatalog(session, { context });
}

/**
 * Fetches ALL catalog items for a given context via the CatalogSession + CatalogPipeline.
 *
 * Cache strategy (handled inside CatalogPipeline → browseCatalogStream):
 *   - Fresh hit    → items returned synchronously (no network, no loading state).
 *   - Stale + SWR  → stale items returned immediately, fresh data arrives via subscribe.
 *   - Cache miss   → items fetched from source, loading=true until resolved.
 *
 * @param {{
 *   sources: import('../../../../../applications/catalog/CatalogPipeline/ICatalogSource.js').default[],
 *   context: string,
 * }} params
 */
/**
 * @param {{
 *   sources:    any[],
 *   context:    string,
 *   entityIds?: Set<string> | null,
 *   blocked?:   boolean,
 * }} params
 *
 * entityIds: undefined = caller doesn't control scope
 *            null      = explicitly unscoped (load all)
 *            Set       = scoped fetch (only these IDs)
 *
 * blocked: true = suppress all fetches (e.g. while navigation tree is loading)
 */
export function useCatalogItems({ sources: _sources, context, entityIds = undefined, blocked = false }) {
  const session = useMemo(
    () => getOrCreateSession(context),
    [context],
  );

  const [state, setState] = useState(() => session.getState());

  useEffect(() => {
    setState(session.getState());
    return session.subscribe((newState) => setState(newState));
  }, [session]);

  // Trigger for non-V3 contexts: entityIds is always undefined, so the
  // effect below never fires. This effect emits an unscoped load on mount.
  useEffect(() => {
    if (blocked)                  return; // waiting for tree
    if (entityIds !== undefined)  return; // handled by the effect below
    session.emit(scopeByIds(null));
  }, [session, blocked, entityIds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger when caller sets an explicit scope (null or Set<string>).
  useEffect(() => {
    if (entityIds === undefined) return;
    session.emit(scopeByIds(entityIds));
  }, [session, entityIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const { items, isLoading } = projectCatalogReadModel(state);

  // Suppress stale session state in two scenarios:
  // 1. blocked=true — pipeline intentionally paused (tree loading / auto-select pending).
  // 2. scopeChangePending — entityIds prop just changed but the effect hasn't emitted
  //    SCOPE_CHANGED yet (effects fire after commit). Without this, the one render
  //    between blocked flipping to false and the effect firing shows old items.
  const scopeChangePending = entityIds !== undefined && state.entityIds !== entityIds;

  if (blocked || scopeChangePending) return { items: [], loading: true };
  return { items, loading: isLoading };
}

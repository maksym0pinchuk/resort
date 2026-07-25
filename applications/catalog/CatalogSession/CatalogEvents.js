/**
 * CatalogEvents — all events that flow through CatalogSession.
 *
 * Intent events  — emitted by use cases (browseCatalog, searchCatalog, selectCatalogNode).
 * Pipeline events — emitted by CatalogPipeline as fetch stages complete.
 */

export const CatalogEvents = {
  // Intent
  CONTEXT_SELECTED: 'CONTEXT_SELECTED',
  NODE_SELECTED:    'NODE_SELECTED',
  SCOPE_CHANGED:    'SCOPE_CHANGED',
  QUERY_CHANGED:    'QUERY_CHANGED',
  FILTER_CHANGED:   'FILTER_CHANGED',
  // Pipeline
  PIPELINE_STRUCT:  'PIPELINE_STRUCT',
  PIPELINE_READY:   'PIPELINE_READY',
};

// ─── Intent factories ─────────────────────────────────────────────────────────

/** @param {string} context */
export const selectContext = (context) =>
  ({ type: CatalogEvents.CONTEXT_SELECTED, context });

/** @param {string | null} nodeId */
export const selectNode = (nodeId) =>
  ({ type: CatalogEvents.NODE_SELECTED, nodeId });

/** @param {Set<string> | null} entityIds  null = unscoped (load all) */
export const scopeByIds = (entityIds) =>
  ({ type: CatalogEvents.SCOPE_CHANGED, entityIds });

/** @param {string} query */
export const changeQuery = (query) =>
  ({ type: CatalogEvents.QUERY_CHANGED, query });

/** @param {string} key @param {any} value */
export const changeFilter = (key, value) =>
  ({ type: CatalogEvents.FILTER_CHANGED, key, value });

// ─── Pipeline factories ───────────────────────────────────────────────────────

export const pipelineStruct = (nodes, facets) =>
  ({ type: CatalogEvents.PIPELINE_STRUCT, nodes, facets });

export const pipelineReady = ({ items, groups, total }) =>
  ({ type: CatalogEvents.PIPELINE_READY, items, groups, total });

import { selectContext } from './CatalogSession/CatalogEvents.js';

/**
 * browseCatalog — use case: user selects a catalog context.
 *
 * Emits CONTEXT_SELECTED to the session.
 * The pipeline reacts and loads all resources for the new context.
 *
 * @param {ReturnType<import('./CatalogSession/index.js').createCatalogSession>} session
 * @param {{ context: string }} input
 */
export default function browseCatalog(session, { context }) {
  session.emit(selectContext(context));
}

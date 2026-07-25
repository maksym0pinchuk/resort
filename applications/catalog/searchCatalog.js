import { changeQuery } from './CatalogSession/CatalogEvents.js';

/**
 * searchCatalog — use case: user types a search query.
 *
 * Emits QUERY_CHANGED to the session.
 * The pipeline reacts and re-fetches resources matching the query.
 *
 * @param {ReturnType<import('./CatalogSession/index.js').createCatalogSession>} session
 * @param {{ query: string }} input
 */
export default function searchCatalog(session, { query }) {
  session.emit(changeQuery(query));
}

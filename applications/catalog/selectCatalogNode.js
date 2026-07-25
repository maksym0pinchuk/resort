import { selectNode } from './CatalogSession/CatalogEvents.js';

/**
 * selectCatalogNode — use case: user selects a navigation node.
 *
 * Emits NODE_SELECTED to the session.
 * The pipeline reacts and re-fetches resources scoped to the selected node.
 *
 * @param {ReturnType<import('./CatalogSession/index.js').createCatalogSession>} session
 * @param {{ nodeId: string | null }} input
 */
export default function selectCatalogNode(session, { nodeId }) {
  session.emit(selectNode(nodeId));
}

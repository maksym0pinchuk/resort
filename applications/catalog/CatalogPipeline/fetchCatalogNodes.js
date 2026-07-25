/**
 * Pipeline step: fetch direct navigation children for a node.
 *
 * Returns root-level nodes when parentId is null (top-level context view).
 * Returns an empty array when no navigationTree is configured (flat catalog).
 *
 * @param {{ navigationTree?: import('./ICatalogNavigationTree.js').default }} deps
 * @param {{ context?: string, parentId?: string | null }} [params]
 * @returns {Promise<Array<{ id: string, parentId: string | null, type: string, label: string, entityId?: string }>>}
 */
export async function fetchCatalogNodes({ navigationTree }, { context = 'all', parentId = null } = {}) {
  if (!navigationTree) return [];
  return navigationTree.getChildren(context, parentId);
}

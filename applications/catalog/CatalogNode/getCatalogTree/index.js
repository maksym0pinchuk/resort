/**
 * Query: returns the full CatalogNode navigation tree for a given context.
 *
 * Fetches a flat list from the repository and assembles it into a recursive
 * tree of CatalogNodeDTO objects ordered by the `order` field at each level.
 *
 * @param {{ nodeRepository: import('../ICatalogNodeRepository.js').default }} deps
 * @param {{ contextId: string }} input
 * @returns {Promise<CatalogNodeDTO[]>}
 *
 * @typedef {{
 *   id:        string,
 *   type:      'menu' | 'category' | 'product',
 *   entityId:  string,
 *   label:     string | null,
 *   parentId:  string | null,
 *   order:     number,
 *   contextId: string,
 *   children:  CatalogNodeDTO[],
 * }} CatalogNodeDTO
 */
export default async function getCatalogTree({ nodeRepository }, { contextId }) {
  const flat = await nodeRepository.getTree(contextId);
  return buildTree(flat, null);
}

function buildTree(nodes, parentId) {
  return nodes
    .filter(n => n.parentId === parentId)
    .sort((a, b) => a.order - b.order)
    .map(n => ({
      id:        n.id,
      type:      n.type,
      entityId:  n.entityId,
      label:     n.label ?? null,
      parentId:  n.parentId,
      order:     n.order,
      contextId: n.contextId,
      children:  buildTree(nodes, n.id),
    }));
}

/**
 * Command: removes a node from the CatalogNode navigation graph.
 *
 * Only the graph node is deleted — the referenced domain entity is untouched.
 * Siblings are re-ordered to close the gap.
 *
 * @param {{ nodeRepository: import('../ICatalogNodeRepository.js').default }} deps
 * @param {{ nodeId: string }} input
 * @returns {Promise<void>}
 */
export default async function deleteCatalogNode({ nodeRepository }, { nodeId }) {
  const node = await nodeRepository.getById(nodeId);
  if (!node) throw new Error(`Node "${nodeId}" not found.`);

  const siblings       = await nodeRepository.getChildren(node.parentId);
  const reorderUpdates = siblings
    .filter(n => n.id !== nodeId && n.order > node.order)
    .map(n => ({ id: n.id, order: n.order - 1 }));

  if (reorderUpdates.length) await nodeRepository.reorderSiblings(reorderUpdates);

  await nodeRepository.delete(nodeId);
}

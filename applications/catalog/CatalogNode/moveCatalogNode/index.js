import { validateHierarchy, validateNoCycle } from '../HierarchyPolicy.js';

/**
 * Command: moves a CatalogNode to a new parent and/or position.
 *
 * Steps:
 *  1. Load node + full context tree (needed for cycle detection).
 *  2. Validate new parent exists.
 *  3. Validate hierarchy rules (parentType → nodeType).
 *  4. Validate no cycle is introduced.
 *  5. Reorder old siblings (close gap).
 *  6. Reorder new siblings (open space at newOrder).
 *  7. Update node.
 *
 * @param {{ nodeRepository: import('../ICatalogNodeRepository.js').default }} deps
 * @param {{ nodeId: string, newParentId: string | null, newOrder: number }} input
 * @returns {Promise<void>}
 */
export default async function moveCatalogNode(
  { nodeRepository },
  { nodeId, newParentId, newOrder },
) {
  const node = await nodeRepository.getById(nodeId);
  if (!node) throw new Error(`Node "${nodeId}" not found.`);

  const allNodes = await nodeRepository.getTree(node.contextId);

  let newParentType = null;
  if (newParentId) {
    const newParent = allNodes.find(n => n.id === newParentId) ?? null;
    if (!newParent) throw new Error(`New parent node "${newParentId}" not found.`);
    newParentType = newParent.type;
    validateNoCycle(nodeId, newParentId, allNodes);
  }

  validateHierarchy(newParentType, node.type);

  const oldSiblingUpdates = allNodes
    .filter(n => n.id !== nodeId && n.parentId === node.parentId && n.order > node.order)
    .map(n => ({ id: n.id, order: n.order - 1 }));

  if (oldSiblingUpdates.length) await nodeRepository.reorderSiblings(oldSiblingUpdates);

  const newSiblingUpdates = allNodes
    .filter(n => n.id !== nodeId && n.parentId === newParentId && n.order >= newOrder)
    .map(n => ({ id: n.id, order: n.order + 1 }));

  if (newSiblingUpdates.length) await nodeRepository.reorderSiblings(newSiblingUpdates);

  node.parentId  = newParentId;
  node.order     = newOrder;
  node.updatedAt = new Date();
  await nodeRepository.save(node);
}


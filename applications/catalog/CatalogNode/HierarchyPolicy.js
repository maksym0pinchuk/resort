/**
 * HierarchyPolicy — validates allowed parent→child type relationships in the CatalogNode graph.
 *
 * Rules:
 *   null (root) → menu
 *   menu        → category | product  (flat mode: products placed directly)
 *   category    → category | product
 *   product     → (none — leaf node)
 */

const ALLOWED_CHILDREN = {
  null:     ['menu'],
  menu:     ['category', 'product'],
  category: ['category', 'product'],
  product:  [],
};

/**
 * @param {string | null} parentType
 * @param {string}        childType
 * @throws {Error} if the placement violates hierarchy rules
 */
export function validateHierarchy(parentType, childType) {
  const allowed = ALLOWED_CHILDREN[parentType ?? 'null'] ?? [];
  if (!allowed.includes(childType)) {
    throw new Error(
      `Invalid hierarchy: "${childType}" cannot be placed under "${parentType ?? 'root'}". ` +
      `Allowed children: [${allowed.join(', ') || 'none'}].`,
    );
  }
}

/**
 * Guards against cycles when moving a node.
 * Traverses the flat node list upward from the target parent and ensures
 * the moved node does not appear in that ancestry chain.
 *
 * @param {string}                               movedNodeId
 * @param {string}                               newParentId
 * @param {import('./CatalogNode.js').default[]} allNodes
 * @throws {Error} if placing movedNodeId under newParentId would create a cycle
 */
export function validateNoCycle(movedNodeId, newParentId, allNodes) {
  const byId = Object.fromEntries(allNodes.map(n => [n.id, n]));
  let cursor = byId[newParentId];
  while (cursor) {
    if (cursor.id === movedNodeId) {
      throw new Error(`Cycle detected: node "${movedNodeId}" is an ancestor of "${newParentId}".`);
    }
    cursor = cursor.parentId ? byId[cursor.parentId] : null;
  }
}

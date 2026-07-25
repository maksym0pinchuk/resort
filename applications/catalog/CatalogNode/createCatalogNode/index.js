import CatalogNode            from '../CatalogNode.js';
import { validateHierarchy } from '../HierarchyPolicy.js';

/**
 * Command: creates a new node in the CatalogNode navigation graph.
 *
 * The node is a navigation pointer — it does NOT create a domain entity.
 * The referenced entity (product, room, etc.) must already exist.
 *
 * @param {{ nodeRepository: import('../ICatalogNodeRepository.js').default }} deps
 * @param {{
 *   type:       'menu' | 'category' | 'product',
 *   entityId:   string,
 *   label?:     string | null,
 *   parentId?:  string | null,
 *   order?:     number,
 *   contextId:  string,
 * }} input
 * @returns {Promise<{ id: string }>}
 */
export default async function createCatalogNode(
  { nodeRepository },
  { type, entityId, label, parentId = null, order = 0, contextId },
) {
  let parentType = null;
  if (parentId) {
    const parent = await nodeRepository.getById(parentId);
    if (!parent) throw new Error(`Parent node "${parentId}" not found.`);
    parentType = parent.type;
  }

  validateHierarchy(parentType, type);

  const id   = nodeRepository.generateId();
  const node = CatalogNode.createNew({ id, type, entityId, label, parentId, order, contextId });

  await nodeRepository.save(node);
  return { id };
}

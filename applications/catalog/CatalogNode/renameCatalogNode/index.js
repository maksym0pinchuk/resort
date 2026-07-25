/**
 * Command: renames a menu or category node.
 *
 * Product nodes derive their display name from the linked domain entity
 * and cannot be renamed here — edit the entity directly instead.
 *
 * @param {{ nodeRepository: import('../ICatalogNodeRepository.js').default }} deps
 * @param {{ nodeId: string, label: string }} input
 * @returns {Promise<void>}
 */
export default async function renameCatalogNode({ nodeRepository }, { nodeId, label }) {
  const node = await nodeRepository.getById(nodeId);
  if (!node) throw new Error(`Node "${nodeId}" not found.`);
  if (node.type === 'product') throw new Error('Product nodes cannot be renamed — edit the domain entity instead.');

  node.rename(label);
  await nodeRepository.save(node);
}

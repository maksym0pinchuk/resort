/**
 * Groups BusinessResources by their immediate parent node in the navigation tree.
 *
 * Items that appear in multiple locations are placed in each group they belong to.
 *
 * @param {import('../model/BusinessResource.js').BusinessResource[]} items
 * @param {Array<{ id: string, parentId: string | null, type: string, label: string, entityId?: string }>} subtreeNodes
 * @returns {Map<string, import('../model/BusinessResource.js').BusinessResource[]>}
 */
export function groupByNavigationParent(items, subtreeNodes) {
  const nodeById = new Map(subtreeNodes.map(n => [n.id, n]));

  /** @type {Map<string, string[]>} entityId → group labels */
  const entityGroups = new Map();

  for (const node of subtreeNodes) {
    if (node.type !== 'product') continue;

    const parent     = nodeById.get(node.parentId);
    const groupLabel = parent?.label ?? '—';

    if (!entityGroups.has(node.entityId)) entityGroups.set(node.entityId, []);
    entityGroups.get(node.entityId).push(groupLabel);
  }

  const itemById = new Map(items.map(i => [i.id, i]));

  // Collect unique group labels in subtree order
  const allGroupLabels = [];
  const seen = new Set();
  for (const node of subtreeNodes) {
    if (node.type !== 'product') continue;
    const parent = nodeById.get(node.parentId);
    const label  = parent?.label ?? '—';
    if (!seen.has(label)) { seen.add(label); allGroupLabels.push(label); }
  }

  const groups = new Map(allGroupLabels.map(label => [label, []]));

  for (const [entityId, labels] of entityGroups) {
    const item = itemById.get(entityId);
    if (!item) continue;
    for (const label of labels) {
      groups.get(label)?.push(item);
    }
  }

  for (const [label, groupItems] of groups) {
    if (!groupItems.length) groups.delete(label);
  }

  return groups;
}

/**
 * Given a flat list of navigation nodes and a root nodeId, returns all
 * descendant nodes and the set of product entityIds within the subtree.
 *
 * @param {Array<{ id: string, parentId: string | null, type: string, entityId?: string }>} flatNodes
 * @param {string | null} rootNodeId
 * @returns {{ subtreeNodes: typeof flatNodes, entityIds: Set<string> }}
 */
export function resolveSubtree(flatNodes, rootNodeId) {
  const byParent = new Map();
  for (const node of flatNodes) {
    const key = node.parentId ?? null;
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(node);
  }

  const subtreeNodes = [];

  function collect(parentId) {
    const children = byParent.get(parentId) ?? [];
    for (const child of children) {
      subtreeNodes.push(child);
      collect(child.id);
    }
  }

  if (rootNodeId === null) {
    collect(null);
  } else {
    const rootNode = flatNodes.find(n => n.id === rootNodeId);
    if (rootNode) subtreeNodes.push(rootNode);
    collect(rootNodeId);
  }

  const entityIds = new Set(
    subtreeNodes
      .filter(n => n.type === 'product')
      .map(n => n.entityId),
  );

  return { subtreeNodes, entityIds };
}

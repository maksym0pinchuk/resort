import { ScopeGraph } from '../../../platform/graph/index.js';

export default async function resolveScopeGraph({
  publishEvent = () => {},
} = {}, {
  capabilityGraph,
  participation,
} = {}) {
  try {
    const roleIds = (participation?.roles ?? []).map((role) => role.id);
    const primaryRoleId = roleIds[0] ?? 'guest';

    const capabilityNodes = unique(roleIds.flatMap((id) => capabilityGraph.getCapabilitiesForRole(id)));
    const includedIds = new Set(capabilityNodes.map((node) => node.id));
    const edges = capabilityGraph.edges.filter((edge) => includedIds.has(edge.from) && includedIds.has(edge.to));

    const scopeGraph = new ScopeGraph({
      participationId: participation?.id ?? null,
      sourceGraphId: capabilityGraph.id,
      sourceGraphVersion: capabilityGraph.version ?? null,
      viewer: buildViewer(participation, primaryRoleId),
      nodes: capabilityNodes,
      edges,
    }).toJSON();

    publishEvent('scope-graph.resolved', { scopeGraph });

    return scopeGraph;
  } catch (error) {
    publishEvent('scope-graph.failed', {
      error: {
        message: error?.message ?? 'Scope graph resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

function buildViewer(participation, primaryRoleId) {
  return {
    isGuest: primaryRoleId === 'guest',
    isOwner: primaryRoleId === 'owner',
    role: primaryRoleId,
    user: primaryRoleId === 'guest'
      ? null
      : {
          id: participation?.identityId ?? null,
          email: participation?.profile?.email ?? null,
        },
  };
}

function unique(nodes) {
  const seen = new Set();
  return nodes.filter((node) => {
    if (!node || seen.has(node.id)) return false;
    seen.add(node.id);
    return true;
  });
}

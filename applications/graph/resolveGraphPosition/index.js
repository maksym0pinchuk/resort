import { GraphPosition } from '../../../platform/graph/index.js';

export default function resolveGraphPosition({
  publishEvent = () => {},
} = {}, {
  intent = null,
  intentResolution = null,
  interaction = null,
  interactionResolution = null,
  request = null,
  requestResolution = null,
  scopeGraph = null,
} = {}) {
  try {
    const resolvedInteraction = interactionResolution ?? requestResolution ?? intentResolution ?? interaction ?? request ?? intent;
    const target = resolvedInteraction?.target ?? null;
    const node = target?.kind === 'capability'
      ? scopeGraph?.getNode(target.id) ?? null
      : null;
    const allowed = Boolean(resolvedInteraction?.status !== 'unresolved' && node);
    const activePath = resolvedInteraction?.activePath ?? '/';

    const graphPosition = new GraphPosition({
      intent: resolvedInteraction?.interaction ?? resolvedInteraction?.request ?? resolvedInteraction?.intent ?? interaction ?? request ?? intent ?? null,
      node,
      participationId: scopeGraph?.participationId ?? null,
      sourceGraphId: scopeGraph?.sourceGraphId ?? null,
      sourceGraphVersion: scopeGraph?.sourceGraphVersion ?? null,
      activePath,
      locale: resolvedInteraction?.locale ?? null,
      allowed,
      reason: allowed ? null : resolvedInteraction?.reason ?? 'target_unavailable',
      viewer: scopeGraph?.viewer ?? null,
      entries: {
        actions: node ? scopeGraph.getActionEntriesFrom(node.id) : [],
        directions: node ? scopeGraph.getDirectionEntriesFrom(node.id) : [],
        requirements: node ? scopeGraph.getTransitionEntriesFrom(node.id, 'requires') : [],
        transitions: node ? scopeGraph.getTransitionEntriesFrom(node.id, 'transition') : [],
      },
      context: {
        params: resolvedInteraction?.params ?? {},
        source: resolvedInteraction?.interaction?.source
          ?? resolvedInteraction?.request?.source
          ?? resolvedInteraction?.intent?.source
          ?? interaction?.source
          ?? request?.source
          ?? intent?.source
          ?? null,
      },
    }).toJSON();

    publishEvent('graph-position.resolved', { graphPosition });

    return graphPosition;
  } catch (error) {
    publishEvent('graph-position.failed', {
      error: {
        message: error?.message ?? 'Graph position resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

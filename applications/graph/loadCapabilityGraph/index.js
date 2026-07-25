export default async function loadCapabilityGraph({
  publishEvent = () => {},
  readCapabilityGraph,
} = {}) {
  try {
    const graph = await readCapabilityGraph();
    const capabilityGraph = graph.toJSON();

    publishEvent('capability-graph.loaded', { capabilityGraph });

    return capabilityGraph;
  } catch (error) {
    publishEvent('capability-graph.failed', {
      error: {
        message: error?.message ?? 'Capability graph load failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

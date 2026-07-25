import { createAdapter } from '../../../platform/adapter/index.js';

export default function resolveAdapter({
  publishEvent = () => {},
} = {}, {
  adapter = {},
  signal = null,
  intent = null,
} = {}) {
  try {
    const resolvedAdapter = createAdapter({
      ...adapter,
      signalId: adapter.signalId ?? signal?.id ?? null,
      intentId: adapter.intentId ?? intent?.id ?? null,
    }).toJSON();

    publishEvent('adapter.resolved', { adapter: resolvedAdapter });

    return resolvedAdapter;
  } catch (error) {
    publishEvent('adapter.failed', {
      error: {
        message: error?.message ?? 'Adapter resolution failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

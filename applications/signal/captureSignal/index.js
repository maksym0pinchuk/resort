import { createSignal } from '../../../platform/signal/index.js';

export default function captureSignal({
  publishEvent = () => {},
} = {}, {
  signal = {},
} = {}) {
  try {
    const capturedSignal = createSignal(signal).toJSON();

    publishEvent('signal.captured', { signal: capturedSignal });

    return capturedSignal;
  } catch (error) {
    publishEvent('signal.failed', {
      error: {
        message: error?.message ?? 'Signal capture failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

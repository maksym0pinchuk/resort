import { Intent } from '../../../platform/intent/index.js';

export default function captureIntent({
  publishEvent = () => {},
} = {}, {
  kind = 'request',
  signalId = null,
  actorHint = null,
  productHint = null,
  runtimeHint = null,
  source = {},
  action = null,
  input = null,
  params = {},
  occurredAt = null,
  capturedAt = null,
  correlationId = null,
  causationId = null,
  trace = {},
  metadata = {},
} = {}) {
  try {
    const intent = new Intent({
      kind,
      signalId,
      actorHint,
      productHint,
      runtimeHint,
      source,
      action,
      input,
      params,
      occurredAt,
      capturedAt,
      correlationId,
      causationId,
      trace,
      metadata,
    }).toJSON();

    publishEvent('intent.captured', { intent });

    return intent;
  } catch (error) {
    publishEvent('intent.capture.failed', {
      error: {
        message: error?.message ?? 'Intent capture failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

import { createSession } from '../../../platform/session/index.js';

export default function startSession({
  publishEvent = () => {},
} = {}, {
  input = {},
} = {}) {
  try {
    const session = createSession({
      startedAt: input.occurredAt,
      entry: input.entry,
      environment: input.environment,
      metadata: input.metadata,
    }).toJSON();

    const output = Object.freeze({
      session,
      status: 'started',
    });

    publishEvent('session.started', output);

    return output;
  } catch (error) {
    publishEvent('session.failed', {
      error: {
        message: error?.message ?? 'Session start failed',
        name: error?.name ?? 'Error',
      },
    });

    return Object.freeze({
      error: {
        message: error?.message ?? 'Session start failed',
        name: error?.name ?? 'Error',
      },
      session: null,
      status: 'failed',
    });
  }
}

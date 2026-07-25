import { createInteraction } from '../../../platform/interaction/index.js';

export default function adaptInteraction({
  publishEvent = () => {},
} = {}, {
  interaction = {},
} = {}) {
  try {
    const adaptedInteraction = createInteraction(interaction).toJSON();

    publishEvent('interaction.adapted', { interaction: adaptedInteraction });

    return adaptedInteraction;
  } catch (error) {
    publishEvent('interaction.failed', {
      error: {
        message: error?.message ?? 'Interaction adaptation failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

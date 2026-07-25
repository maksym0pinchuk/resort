import { createManifest } from '../createManifest.js';

export default function configureManifest({ config, publishEvent = () => {} }) {
  try {
    const manifest = createManifest(config).toJSON();

    publishEvent('manifest.configured', { manifest });

    return manifest;
  } catch (error) {
    publishEvent('manifest.failed', {
      error: {
        message: error?.message ?? 'Manifest configuration failed',
        name: error?.name ?? 'Error',
      },
    });

    return null;
  }
}

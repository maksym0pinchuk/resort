import { createManifest as createPlatformManifest } from '../../platform/manifest/index.js';

export function createManifest(config) {
  return createPlatformManifest(config);
}

export default createManifest;

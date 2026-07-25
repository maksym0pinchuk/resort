import { BrandAppearance } from '../../../platform/appearance/index.js';

export default async function resolveAppearance({
  brandAppearanceProvider,
  publishEvent = () => {},
}) {
  return brandAppearanceProvider.onChanged((config) => {
    const appearance = new BrandAppearance(config).toJSON();

    publishEvent('appearance.resolved', { appearance });

    return appearance;
  });
}

import { createCatalogPipeline } from '../CatalogPipeline/index.js';
import { createCatalogSession } from '../CatalogSession/index.js';
import EntityPlatformCatalogSource from '../infrastructure/adapters/EntityPlatformCatalogSource.js';
import CatalogNodeRepository from '../infrastructure/firebase/CatalogNodeRepository.js';
import { InMemoryCacheProvider } from '../infrastructure/InMemoryCatalogCache.js';

export default function createCatalogApplication({
  db,
  sources = [],
  cacheOptions = {},
  entityPlatformSourceConfig = null,
  contexts = [],
}) {
  const cache = new InMemoryCacheProvider(cacheOptions);
  const nodeRepository = new CatalogNodeRepository({ db });
  const configuredSources = entityPlatformSourceConfig
    ? contexts.map(context => new EntityPlatformCatalogSource({
        ...entityPlatformSourceConfig,
        context,
      }))
    : sources;

  return {
    cache,
    nodeRepository,
    sources: configuredSources,
    createSession({ context = 'all', pipelineSources = configuredSources } = {}) {
      const session = createCatalogSession({ context });
      const pipeline = createCatalogPipeline(
        { sources: pipelineSources, cache },
        session,
      );
      return { session, pipeline };
    },
  };
}

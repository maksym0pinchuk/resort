import ICatalogSource from '../../CatalogPipeline/ICatalogSource.js'
import { createBusinessResource } from '../../model/BusinessResource.js'
import { createFacetDefinition } from '../../model/FacetDefinition.js'
import { getLocalizedValue } from '../../../localization/index.js'

const FACETS = [
  createFacetDefinition({ key: 'capacity', type: 'range',   label: 'Місткість' }),
  createFacetDefinition({ key: 'status',   type: 'select',  label: 'Статус'    }),
  createFacetDefinition({ key: 'subtype',  type: 'select',  label: 'Тип'       }),
  createFacetDefinition({ key: 'price',    type: 'range',   label: 'Ціна'      }),
]

export default class EntityPlatformCatalogSource extends ICatalogSource {
  /**
   * @param {{
   *   entityPlatform: import('../../../entity-platform/EntityPlatformService.js').default,
   *   context: string,
   *   entityContextIds: Record<string, string>,
   *   resourceByEntityType: Record<string, { context?: string, type: string, tags?: string[] }>,
   * }} params
   */
  constructor({ entityPlatform, context, entityContextIds, resourceByEntityType }) {
    super()
    this.#entityPlatform = entityPlatform
    this.#contextName    = context
    this.#contextId      = entityContextIds[context]
    this.#contextById    = Object.fromEntries(
      Object.entries(entityContextIds).map(([name, id]) => [id, name]),
    )
    this.#resourceByEntityType = resourceByEntityType
  }

  #entityPlatform;
  #contextName;
  #contextId;
  #contextById;
  #resourceByEntityType;

  get context() { return this.#contextName; }

  async getFacets() { return FACETS; }

  async getResources({ entityIds = null, query = '', filters = {}, limit = null } = {}) {
    if (entityIds !== null && entityIds.size === 0) return { items: [] };

    let entities = await this.#entityPlatform.queries.listEntitiesByContext(this.#contextId);
    entities = entities.filter(e => (e.lifecycleState ?? e.status) !== 'deleted');

    if (entityIds !== null) {
      entities = entities.filter(e => entityIds.has(e.id));
    }

    let items = entities
      .map(entity => toResource(entity, {
        contextById: this.#contextById,
        resourceByEntityType: this.#resourceByEntityType,
      }))
      .filter(Boolean);

    if (query) {
      const needle = query.toLowerCase();
      items = items.filter(item => item.title?.toLowerCase().includes(needle));
    }

    for (const [key, value] of Object.entries(filters)) {
      if (value != null) items = items.filter(item => item.facets?.[key] === value);
    }

    if (limit != null) items = items.slice(0, limit);

    return { items };
  }
}

export function toResource(entity, { contextById, resourceByEntityType }) {
  const entityType = entity.entityType ?? entity.type
  const mapping = resourceByEntityType[entityType]
  if (!mapping) return null
  const fields = entity.fields ?? {}
  const title = getLocalizedValue(fields.title ?? fields.name, 'uk', 'en') ?? ''
  const subtitle = getLocalizedValue(fields.description ?? fields.notes, 'uk', 'en') ?? fields.roomNumber ?? undefined

  return createBusinessResource({
    id:       entity.id,
    type:     mapping.type,
    context:  mapping.context ?? contextById[entity.contextId],
    title,
    subtitle,
    facets: {
      capacity:    fields.capacity    ?? fields.guestCount ?? 0,
      floor:       fields.floor       ?? null,
      floorArea:   fields.floorArea   ?? null,
      status:      fields.status      ?? entity.lifecycleState ?? entity.status,
      subtype:     fields.subtype     ?? null,
      price:       fields.price       ?? fields.totalPrice ?? 0,
      isAvailable: fields.isAvailable ?? true,
    },
    attributes: fields.attributes ?? {},
    metadata: {
      roomNumber: fields.roomNumber ?? '',
      currency:   fields.currency   ?? 'UAH',
      entityType,
    },
    tags: mapping.tags,
  })
}

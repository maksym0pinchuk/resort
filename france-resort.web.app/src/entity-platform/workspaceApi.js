import {
  ENTITY_CONTEXT_IDS,
  ENTITY_TYPES,
  franceResortEntityDefinitions,
} from './definitions.js'

export function createEntityWorkspaceApi(entityPlatform) {
  async function createCatalogEntity(context, entityType, payload) {
    const fields = normalizeFields(entityType, stripEmptyMetadata(payload))
    const result = await entityPlatform.commands.createEntity(
      ENTITY_CONTEXT_IDS[context],
      entityType,
      {
        id: payload.id ?? crypto.randomUUID(),
        fields,
      },
    )
    return toDTO(result)
  }

  async function viewWorkspace(entityId) {
    const entity = await entityPlatform.queries.getEntityById(entityId)
    if (!entity || (entity.lifecycleState ?? entity.status) === 'deleted') throw new Error(`Entity not found: ${entityId}`)
    return toDTO(entity)
  }

  async function updateWorkspace(entityId, payload) {
    const current = await entityPlatform.queries.getEntityById(entityId)
    if (!current || (current.lifecycleState ?? current.status) === 'deleted') throw new Error(`Entity not found: ${entityId}`)
    const fields = pickSchemaFields(current.entityType ?? current.type, stripSystemFields(payload))
    const updated = await entityPlatform.commands.batchUpdateEntityFields(
      entityId,
      normalizeFields(current.type, fields),
    )
    return toDTO(updated)
  }

  async function deleteWorkspace(entityId) {
    return entityPlatform.commands.deleteEntity(entityId)
  }

  return {
    createHotelRoom: payload => createCatalogEntity('hotel', ENTITY_TYPES.hotelRoom, payload),
    createRestaurantRoom: payload => createCatalogEntity('restaurant', ENTITY_TYPES.restaurantRoom, payload),
    createRestaurantProduct: payload => createCatalogEntity('restaurant', ENTITY_TYPES.restaurantProduct, payload),
    createCatalogSession: payload => createCatalogEntity('event', ENTITY_TYPES.eventSegmentOffer, payload),
    createCatalogService: payload => createCatalogEntity('event', ENTITY_TYPES.eventServiceOffer, payload),
    viewWorkspace,
    updateWorkspace,
    deleteWorkspace,
  }
}

export function toDTO(entity) {
  return {
    id: entity.id,
    ...entity.fields,
    status: entity.fields.status ?? entity.lifecycleState ?? entity.status,
    entityStatus: entity.lifecycleState ?? entity.status,
    lifecycleState: entity.lifecycleState ?? entity.status,
    entityType: entity.entityType ?? entity.type,
    contextId: entity.contextId,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  }
}

function stripSystemFields(payload = {}) {
  const {
    id,
    entityType,
    entityStatus,
    lifecycleState,
    contextId,
    schemaId,
    version,
    createdAt,
    updatedAt,
    ...fields
  } = payload
  return fields
}

function pickSchemaFields(entityType, fields) {
  const schema = entityPlatformSchema(entityType)
  if (!schema) return fields
  const allowed = new Set(schema.fields.map(field => field.key))
  return Object.fromEntries(
    Object.entries(fields).filter(([key]) => allowed.has(key)),
  )
}

function stripEmptyMetadata(payload = {}) {
  const { id, metadata, ...rest } = payload
  return metadata === undefined ? rest : { ...rest, metadata }
}

function normalizeFields(entityType, fields) {
  const schema = entityPlatformSchema(entityType)
  if (!schema) return fields

  const normalized = { ...fields }
  for (const field of schema.fields) {
    if (!(field.key in normalized)) continue
    if (field.type === 'number') normalized[field.key] = normalizeNumber(normalized[field.key])
    if (field.type === 'boolean') normalized[field.key] = normalizeBoolean(normalized[field.key])
  }
  return normalized
}

function entityPlatformSchema(entityType) {
  return franceResortEntityDefinitions.schemas.find(schema => schema.entityType === entityType) ?? null
}

function normalizeNumber(value) {
  if (value === '' || value === null || value === undefined) return null
  if (typeof value === 'number') return value
  const number = Number(value)
  return Number.isFinite(number) ? number : value
}

function normalizeBoolean(value) {
  if (value === 'true') return true
  if (value === 'false') return false
  return value
}

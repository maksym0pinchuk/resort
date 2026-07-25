export class EntityPlatformSegmentOptionsReader {
  constructor({ entityPlatform, entityTypes, toDTO }) {
    this.entityPlatform = entityPlatform
    this.entityTypes = entityTypes
    this.toDTO = toDTO
  }

  async getAll() {
    const entities = await this.entityPlatform.queries.listEntitiesByType(this.entityTypes.eventSegmentOffer)
    return entities.filter(active).map(entity => {
      const dto = this.toDTO(entity)
      return {
        id: dto.id,
        title: dto.title ?? null,
        notes: dto.notes ?? null,
        guestCount: Number(dto.guestCount) || 0,
        createdAt: dto.createdAt ?? null,
        updatedAt: dto.updatedAt ?? null,
      }
    })
  }
}

export class EntityPlatformCatalogSessionSnapshotReader {
  constructor({ entityPlatform, entityTypes, toDTO }) {
    this.entityPlatform = entityPlatform
    this.entityTypes = entityTypes
    this.toDTO = toDTO
  }

  async getSnapshot({ offerId }) {
    const entity = await this.entityPlatform.queries.getEntityById(offerId)
    if (!entity || (entity.entityType ?? entity.type) !== this.entityTypes.eventSegmentOffer || (entity.lifecycleState ?? entity.status) === 'deleted') return null
    const dto = this.toDTO(entity)
    return {
      id: dto.id,
      title: dto.title ?? '',
      notes: dto.notes ?? '',
      guestCount: dto.guestCount !== undefined ? Number(dto.guestCount) : undefined,
      timeRange: dto.timeRange ?? null,
      totalPrice: dto.totalPrice !== undefined ? Number(dto.totalPrice) : undefined,
    }
  }
}

export class EntityPlatformCatalogServiceRepository {
  constructor({ entityPlatform, entityContextIds, entityTypes, toDTO }) {
    this.entityPlatform = entityPlatform
    this.entityContextIds = entityContextIds
    this.entityTypes = entityTypes
    this.toDTO = toDTO
  }

  generateId() {
    return crypto.randomUUID()
  }

  async getById(id) {
    const entity = await this.entityPlatform.queries.getEntityById(id)
    if (!entity || (entity.entityType ?? entity.type) !== this.entityTypes.eventServiceOffer || (entity.lifecycleState ?? entity.status) === 'deleted') return null
    return serviceAggregate(this.toDTO(entity), this)
  }

  async getAll() {
    const entities = await this.entityPlatform.queries.listEntitiesByContext(this.entityContextIds.event)
    return entities
      .filter(entity => (entity.entityType ?? entity.type) === this.entityTypes.eventServiceOffer && active(entity))
      .map(entity => serviceAggregate(this.toDTO(entity), this))
  }

  async save(offer) {
    const dto = typeof offer.toDTO === 'function' ? offer.toDTO() : offer
    await this.entityPlatform.commands.batchUpdateEntityFields(dto.id, {
      title: dto.title ?? '',
      notes: dto.notes ?? '',
    })
  }

  async delete(offer) {
    await this.entityPlatform.commands.deleteEntity(offer.id)
  }
}

export class EntityPlatformServiceOptionsReader {
  constructor({ catalogServiceRepository }) {
    this.catalogServiceRepository = catalogServiceRepository
  }

  async getServiceOptions() {
    const offers = await this.catalogServiceRepository.getAll()
    return offers.map(offer => ({
      id: offer.id,
      title: offer.title,
      notes: offer.notes,
    }))
  }
}

function serviceAggregate(dto, repository) {
  return {
    id: dto.id,
    title: dto.title ?? '',
    notes: dto.notes ?? '',
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    updateFromDTO(fields = {}) {
      if (fields.title !== undefined) this.title = fields.title
      if (fields.notes !== undefined) this.notes = fields.notes
      return this
    },
    toDTO() {
      return {
        id: this.id,
        title: this.title,
        notes: this.notes,
        createdAt: this.createdAt,
        updatedAt: new Date().toISOString(),
      }
    },
    async save() {
      await repository.save(this)
    },
  }
}

function active(entity) {
  return (entity.lifecycleState ?? entity.status) !== 'deleted'
}

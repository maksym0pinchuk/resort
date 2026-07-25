const CATALOG_WORKFLOW = {
  id: 'catalog-item',
  initial: 'draft',
  states: ['draft', 'published', 'deleted'],
  transitions: [
    { from: 'draft', event: 'PUBLISH', to: 'published' },
    { from: 'published', event: 'UNPUBLISH', to: 'draft' },
    { from: '*', event: 'DELETE', to: 'deleted' },
  ],
}

export const ENTITY_CONTEXT_IDS = {
  hotel: 'france-resort:hotel',
  restaurant: 'france-resort:restaurant',
  event: 'france-resort:event',
}

export const ENTITY_TYPES = {
  hotelRoom: 'HotelRoom',
  restaurantRoom: 'RestaurantRoom',
  restaurantProduct: 'RestaurantProduct',
  eventSegmentOffer: 'EventSegmentOffer',
  eventServiceOffer: 'EventServiceOffer',
}

export const franceResortEntityDefinitions = {
  contexts: [
    {
      contextType: 'hotel',
      entities: [ENTITY_TYPES.hotelRoom],
      workflow: CATALOG_WORKFLOW,
    },
    {
      contextType: 'restaurant',
      entities: [ENTITY_TYPES.restaurantRoom, ENTITY_TYPES.restaurantProduct],
      workflow: CATALOG_WORKFLOW,
    },
    {
      contextType: 'event',
      entities: [ENTITY_TYPES.eventSegmentOffer, ENTITY_TYPES.eventServiceOffer],
      workflow: CATALOG_WORKFLOW,
    },
  ],
  schemas: [
    {
      entityType: ENTITY_TYPES.hotelRoom,
      workflowId: 'catalog-item',
      fields: [
        { key: 'title', type: 'string', required: true },
        { key: 'roomNumber', type: 'string' },
        { key: 'capacity', type: 'number', nullable: true },
        { key: 'floor', type: 'number', nullable: true },
        { key: 'floorArea', type: 'number', nullable: true },
        { key: 'description', type: 'string' },
        { key: 'status', type: 'string' },
      ],
    },
    {
      entityType: ENTITY_TYPES.restaurantRoom,
      workflowId: 'catalog-item',
      fields: [
        { key: 'title', type: 'string', required: true },
        { key: 'capacity', type: 'number', nullable: true },
        { key: 'floorArea', type: 'number', nullable: true },
        { key: 'description', type: 'string' },
        { key: 'status', type: 'string' },
      ],
    },
    {
      entityType: ENTITY_TYPES.restaurantProduct,
      workflowId: 'catalog-item',
      fields: [
        { key: 'name', type: 'string', required: true },
        { key: 'price', type: 'number', nullable: true },
        { key: 'subtype', type: 'string' },
        { key: 'description', type: 'string' },
        { key: 'attributes', type: 'object' },
        { key: 'isAvailable', type: 'boolean' },
        { key: 'currency', type: 'string' },
      ],
    },
    {
      entityType: ENTITY_TYPES.eventSegmentOffer,
      workflowId: 'catalog-item',
      fields: [
        { key: 'title', type: 'string', required: true },
        { key: 'guestCount', type: 'number', nullable: true },
        { key: 'notes', type: 'string' },
        { key: 'timeRange', type: 'object' },
        { key: 'totalPrice', type: 'number', nullable: true },
      ],
    },
    {
      entityType: ENTITY_TYPES.eventServiceOffer,
      workflowId: 'catalog-item',
      fields: [
        { key: 'title', type: 'string', required: true },
        { key: 'notes', type: 'string' },
      ],
    },
  ],
}

export async function ensureFranceResortEntityContexts(entityPlatform) {
  const contextInputs = [
    { id: ENTITY_CONTEXT_IDS.hotel, name: 'Hotel', type: 'hotel' },
    { id: ENTITY_CONTEXT_IDS.restaurant, name: 'Restaurant', type: 'restaurant' },
    { id: ENTITY_CONTEXT_IDS.event, name: 'Event catalog', type: 'event' },
  ]

  await Promise.all(contextInputs.map(async (input) => {
    const existing = await entityPlatform.queries.getBusinessContext(input.id)
    if (!existing) await entityPlatform.commands.createBusinessContext(input)
  }))
}

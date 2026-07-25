import {
  hotelEntityCatalogSource,
  restaurantEntityCatalogSource,
  eventEntityCatalogSource,
} from '../../singletons.js';

/**
 * Catalog data sources.
 *
 * To add a new resource type: create an ICatalogSource adapter
 * and append it to the sources array here.
 */
export const catalogConfig = {
  sources: [
    hotelEntityCatalogSource,
    restaurantEntityCatalogSource,
    eventEntityCatalogSource,
  ],
};

// ─── Context definitions ──────────────────────────────────────────────────────

/**
 * @type {Record<string, import('../../../../../applications/catalog/CatalogContext/index.js').CatalogContextDef>}
 */
export const CATALOG_CONTEXTS = {
  all: {
    key:     'all',
    label:   'Усі',
    domains: [],
    types: [
      { key: 'room',           label: 'Кімната'              },
      { key: 'product',        label: 'Продукт'              },
      { key: 'segment-offer',  label: 'Пропозиція сегменту'  },
      { key: 'service-offer',  label: 'Пропозиція послуги'   },
    ],
  },
  hotel: {
    key:     'hotel',
    label:   'Готель',
    domains: ['hotel'],
    types: [
      { key: 'room', label: 'Кімната' },
    ],
  },
  restaurant: {
    key:     'restaurant',
    label:   'Ресторан',
    domains: ['restaurant'],
    types: [
      { key: 'room',    label: 'Зал'     },
      { key: 'product', label: 'Продукт', navigation: 'v3' },
    ],
  },
  event: {
    key:     'event',
    label:   'Подія',
    domains: ['event'],
    types: [
      { key: 'segment-offer', label: 'Пропозиція сегменту' },
      { key: 'service-offer', label: 'Пропозиція послуги'  },
    ],
  },
};

/** Ordered list of contexts for UI rendering (first is default) */
export const CATALOG_CONTEXT_LIST = [
  CATALOG_CONTEXTS.hotel,
  CATALOG_CONTEXTS.restaurant,
  CATALOG_CONTEXTS.event,
];

/** Human-readable labels for resource types */
export const TYPE_LABELS = {
  room:            'Кімната',
  product:         'Продукт',
  service:         'Послуга',
  segment:         'Сегмент',
  'segment-offer': 'Пропозиція сегменту',
  'service-offer': 'Пропозиція послуги',
};

/** Human-readable labels for domains */
export const DOMAIN_LABELS = {
  hotel:      'Готель',
  restaurant: 'Ресторан',
  event:      'Подія',
};

/** Accent colors per domain */
export const DOMAIN_COLORS = {
  hotel:      '#d4af37',
  restaurant: '#4caf50',
  event:      '#9c27b0',
};

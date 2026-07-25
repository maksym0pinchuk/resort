import { db, auth } from './firebase.js';
import createAuthApplication from '../../../applications/auth/composition/createAuthApplication.js';
import createIdentityApplication from '../../../applications/identity/composition/createIdentityApplication.js';
import createAccessApplication from '../../../applications/access/composition/createAccessApplication.js';
import createEntityPlatformApplication from '../../../applications/entity-platform/composition/createEntityPlatformApplication.js';
import createCatalogApplication from '../../../applications/catalog/composition/createCatalogApplication.js';
import createEventBookingApplication from '../../../applications/booking/composition/createEventBookingApplication.js';
import createScheduleApplication from '../../../applications/schedule/composition/createScheduleApplication.js';
import { franceResortEntityDefinitions } from './entity-platform/definitions.js';
import { createEntityWorkspaceApi } from './entity-platform/workspaceApi.js';
import { runLegacyImport } from './entity-platform/importers/runLegacyImport.js';
import { ENTITY_CONTEXT_IDS, ENTITY_TYPES } from './entity-platform/definitions.js';
import { toDTO as entityToDTO } from './entity-platform/workspaceApi.js';

// ─── Auth & Identity ──────────────────────────────────────────────────────────

const authApplication = createAuthApplication({ firebaseAuth: auth });
export const authGateway        = authApplication.authGateway;
export const authService        = authApplication.authService;
const identityApplication = createIdentityApplication({ db, authGateway });
export const sessionReader      = identityApplication.sessionReader;
export const userRepository     = identityApplication.userRepository;
export const userSnapshotReader = identityApplication.userSnapshotReader;

const accessApplication = createAccessApplication({ db, userSnapshotReader });
export const roleRepository     = accessApplication.roleRepository;
export const accessService      = accessApplication.accessService;
export const accessControl      = accessApplication.accessControl;
export const identityService    = createIdentityApplication({
  db,
  authGateway,
  roleRepository,
  sessionReader,
  userRepository,
  userSnapshotReader,
}).identityService;

// ─── Domain repositories ──────────────────────────────────────────────────────

const entityPlatformApplication = createEntityPlatformApplication({
  db,
  definitions: franceResortEntityDefinitions,
});
export const entityPlatformRepository        = entityPlatformApplication.repository;
export const entityPlatform                  = entityPlatformApplication.entityPlatform;
export const entityWorkspaceApi              = createEntityWorkspaceApi(entityPlatform);
export const runLegacyEntityImport           = () => runLegacyImport({ entityPlatform, db });
const entityPlatformAdapterConfig = {
  entityPlatform,
  entityContextIds: ENTITY_CONTEXT_IDS,
  entityTypes: ENTITY_TYPES,
  toDTO: entityToDTO,
};
const resourceByEntityType = {
  [ENTITY_TYPES.hotelRoom]:         { context: 'hotel',      type: 'room',          tags: ['hotel', 'room'] },
  [ENTITY_TYPES.restaurantRoom]:    { context: 'restaurant', type: 'room',          tags: ['restaurant', 'room'] },
  [ENTITY_TYPES.restaurantProduct]: { context: 'restaurant', type: 'product',       tags: ['restaurant', 'product'] },
  [ENTITY_TYPES.eventSegmentOffer]: { context: 'event',      type: 'segment-offer', tags: ['event', 'segment-offer'] },
  [ENTITY_TYPES.eventServiceOffer]: { context: 'event',      type: 'service-offer', tags: ['event', 'service-offer'] },
};
const catalogSourceConfig = {
  entityPlatform,
  entityContextIds: ENTITY_CONTEXT_IDS,
  resourceByEntityType,
};

// ─── Event booking facade ─────────────────────────────────────────────────────

function buildProductCatalogSnapshot(product) {
  return {
    id:          product.id,
    name:        product.title,
    price:       product.facets?.price ?? 0,
    weight:      product.attributes?.weight ?? null,
    type:        product.facets?.subtype ?? null,
    description: product.subtitle ?? null,
  };
}

const catalogApplication = createCatalogApplication({
  db,
  entityPlatformSourceConfig: catalogSourceConfig,
  contexts: ['hotel', 'restaurant', 'event'],
});

export const hotelEntityCatalogSource = catalogApplication.sources.find(source => source.context === 'hotel');
export const restaurantEntityCatalogSource = catalogApplication.sources.find(source => source.context === 'restaurant');
export const eventEntityCatalogSource = catalogApplication.sources.find(source => source.context === 'event');
export const catalogCacheProvider = catalogApplication.cache;
export const catalogNodeRepository = catalogApplication.nodeRepository;

const eventBookingApplication = createEventBookingApplication({
  db,
  userSnapshotReader,
  roleRepository,
  entityPlatformAdapterConfig,
  buildProductCatalogSnapshot,
});

export const eventBus = eventBookingApplication.eventBus;
export const eventRepository = eventBookingApplication.eventRepository;
export const segmentOptionsReader = eventBookingApplication.segmentOptionsReader;
export const catalogSessionSnapshotReader = eventBookingApplication.catalogSessionSnapshotReader;
export const catalogServiceRepository = eventBookingApplication.catalogServiceRepository;
export const serviceOptionsReader = eventBookingApplication.serviceOptionsReader;
export const eventOverviewReader = eventBookingApplication.eventOverviewReader;
export const eventWorkspaceReader = eventBookingApplication.eventWorkspaceReader;
export const eventSegmentWorkspaceReader = eventBookingApplication.eventSegmentWorkspaceReader;
export const locationSnapshotReader = eventBookingApplication.locationSnapshotReader;
export const restaurantRoomReadProvider = eventBookingApplication.restaurantRoomReadProvider;
export const hotelRoomReadProvider = eventBookingApplication.hotelRoomReadProvider;
export const locationOptionsReader = eventBookingApplication.locationOptionsReader;
export const eventBookingFacade = eventBookingApplication.facade;

const scheduleApplication = createScheduleApplication({ eventOverviewReader, accessControl, authGateway });
export const scheduleRepository = scheduleApplication.repository;

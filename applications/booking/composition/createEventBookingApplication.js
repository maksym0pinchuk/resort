import { createEventBookingFacade } from '../../../resort/applications/event-booking/facade.js';
import createBooking from '../../../resort/applications/event-booking/createBooking/index.js';
import BookingRepository from '../infrastructure/firebase/BookingRepository.js';
import EventOverviewProvider from '../infrastructure/firebase/EventOverviewProvider.js';
import EventWorkspaceProvider from '../infrastructure/firebase/EventWorkspaceProvider.js';
import EventSegmentWorkspaceProvider from '../infrastructure/firebase/EventSegmentWorkspaceProvider.js';
import LocationSnapshotProvider from '../infrastructure/firebase/LocationSnapshotProvider.js';
import LocationOptionsForEventSegmentProvider from '../infrastructure/firebase/LocationOptionsForEventSegmentProvider.js';
import RestaurantRoomReadProvider from '../infrastructure/firebase/RestaurantRoomReadProvider.js';
import HotelRoomReadProvider from '../infrastructure/firebase/HotelRoomReadProvider.js';
import InMemoryEventBus from '../infrastructure/InMemoryEventBus.js';
import {
  EntityPlatformCatalogServiceRepository,
  EntityPlatformCatalogSessionSnapshotReader,
  EntityPlatformSegmentOptionsReader,
  EntityPlatformServiceOptionsReader,
} from '../infrastructure/adapters/EntityPlatformEventBookingAdapters.js';

export default function createEventBookingApplication({
  db,
  userSnapshotReader,
  roleRepository,
  catalogSessionSnapshotReader = null,
  segmentOptionsReader = null,
  catalogServiceRepository = null,
  serviceOptionsReader = null,
  entityPlatformAdapterConfig = null,
  buildProductCatalogSnapshot,
  paymentService = { authorizePayment: async () => ({ status: 'skipped' }) },
  eventBus = new InMemoryEventBus(),
}) {
  const eventRepository = new BookingRepository({ db });
  const eventOverviewReader = new EventOverviewProvider({ db });
  const eventWorkspaceReader = new EventWorkspaceProvider({ db });
  const eventSegmentWorkspaceReader = new EventSegmentWorkspaceProvider({ db });
  const locationSnapshotReader = new LocationSnapshotProvider({ db });
  const restaurantRoomReadProvider = new RestaurantRoomReadProvider({ db });
  const hotelRoomReadProvider = new HotelRoomReadProvider({ db });
  const locationOptionsReader = new LocationOptionsForEventSegmentProvider({
    restaurantProvider: restaurantRoomReadProvider,
    hotelProvider: hotelRoomReadProvider,
  });
  const resolvedSegmentOptionsReader = segmentOptionsReader
    ?? new EntityPlatformSegmentOptionsReader(entityPlatformAdapterConfig);
  const resolvedCatalogSessionSnapshotReader = catalogSessionSnapshotReader
    ?? new EntityPlatformCatalogSessionSnapshotReader(entityPlatformAdapterConfig);
  const resolvedCatalogServiceRepository = catalogServiceRepository
    ?? new EntityPlatformCatalogServiceRepository(entityPlatformAdapterConfig);
  const resolvedServiceOptionsReader = serviceOptionsReader
    ?? new EntityPlatformServiceOptionsReader({
      catalogServiceRepository: resolvedCatalogServiceRepository,
    });

  const facade = createEventBookingFacade({
    deps: {
      eventRepo: {
        generateId: () => eventRepository.generateId(),
        getById: (id) => eventRepository.getById(id),
        save: (order) => eventRepository.save(order),
        getContextBySessionId: (sessionId) => eventRepository.getContextBySessionId(sessionId),
        getContextByLocationId: (locationId) => eventRepository.getContextByLocationId(locationId),
        getContextByServiceId: (serviceId) => eventRepository.getContextByServiceId(serviceId),
        getContextByItemId: (itemId) => eventRepository.getContextByItemId(itemId),
        createDraftBooking: (payload) => createBooking(
          { eventRepository, userSnapshotReader, roleRepository, eventBus },
          payload,
        ),
      },
      segmentRepo: {
        getById: (offerId) => resolvedCatalogSessionSnapshotReader.getSnapshot({ offerId }),
        getAll: () => resolvedSegmentOptionsReader.getAll(),
      },
      locationService: {
        getRoomSnapshot: (input) => locationSnapshotReader.getRoomSnapshot(input),
        getOptions: () => locationOptionsReader.getLocationOptions(),
        ensureAvailable: async () => true,
      },
      productService: {
        buildCatalogSnapshot: buildProductCatalogSnapshot,
      },
      serviceService: {
        getById: (offerId) => resolvedCatalogServiceRepository.getById(offerId),
        getOptions: () => resolvedServiceOptionsReader.getServiceOptions(),
      },
      paymentService,
      eventBus,
    },
  });

  return {
    eventBus,
    eventRepository,
    eventOverviewReader,
    eventWorkspaceReader,
    eventSegmentWorkspaceReader,
    segmentOptionsReader: resolvedSegmentOptionsReader,
    catalogSessionSnapshotReader: resolvedCatalogSessionSnapshotReader,
    catalogServiceRepository: resolvedCatalogServiceRepository,
    serviceOptionsReader: resolvedServiceOptionsReader,
    locationSnapshotReader,
    restaurantRoomReadProvider,
    hotelRoomReadProvider,
    locationOptionsReader,
    facade,
  };
}

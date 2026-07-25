import { runImport } from '../../../../../applications/entity-platform/importers/runImport.js';
import { ENTITY_CONTEXT_IDS, ENTITY_TYPES, ensureFranceResortEntityContexts } from '../definitions.js';
import RestaurantProductImporter from './RestaurantProductImporter.js';
import HotelRoomImporter from './HotelRoomImporter.js';
import RestaurantRoomImporter from './RestaurantRoomImporter.js';

/**
 * Explicit inbound import use case for legacy Firestore sources.
 *
 * Legacy collections are external data sources. They enter entity-platform only
 * through importers that call application commands; catalog/booking never read
 * these collections directly.
 */
export async function runLegacyImport({ entityPlatform, db }) {
  await ensureFranceResortEntityContexts(entityPlatform);
  return runImport(entityPlatform, [
    {
      importer: new RestaurantProductImporter({ db }),
      contextId: ENTITY_CONTEXT_IDS.restaurant,
      entityType: ENTITY_TYPES.restaurantProduct,
    },
    {
      importer: new HotelRoomImporter({ db }),
      contextId: ENTITY_CONTEXT_IDS.hotel,
      entityType: ENTITY_TYPES.hotelRoom,
    },
    {
      importer: new RestaurantRoomImporter({ db }),
      contextId: ENTITY_CONTEXT_IDS.restaurant,
      entityType: ENTITY_TYPES.restaurantRoom,
    },
  ]);
}

import IEntityImporter from '../../../../../applications/entity-platform/importers/IEntityImporter.js';
import { collection, getDocs } from 'firebase/firestore';

const COLLECTION = 'restaurantRooms';

export default class RestaurantRoomImporter extends IEntityImporter {
  constructor({ db }) { super(); this.#db = db; }
  #db;
  get name() { return 'RestaurantRoomImporter'; }

  async importAll(entityPlatform, { contextId, entityType }) {
    const snap = await getDocs(collection(this.#db, COLLECTION));
    let imported = 0, updated = 0, skipped = 0, errors = 0;

    for (const d of snap.docs) {
      try {
        const result = await entityPlatform.commands.upsertEntityFromSource({
          contextId,
          entityType,
          entityId: d.id,
          fields: this.#mapFields(d.data()),
          source: {
            system: 'firestore',
            collection: COLLECTION,
            externalId: d.id,
          },
        });
        if (result.operation === 'create') imported++;
        else if (result.operation === 'update') updated++;
        else skipped++;
      } catch (err) {
        console.error(`[RestaurantRoomImporter] ${d.id}:`, err);
        errors++;
      }
    }
    return { imported, updated, skipped, errors };
  }

  #mapFields(data) {
    return {
      title:       data.title       ?? data.name ?? '',
      description: data.description ?? '',
      capacity:    typeof data.capacity  === 'number' ? data.capacity  : null,
      floorArea:   typeof data.floorArea === 'number' ? data.floorArea : null,
      status:      data.status ?? 'available',
    };
  }
}

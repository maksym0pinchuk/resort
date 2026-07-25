import IEntityImporter from '../../../../../applications/entity-platform/importers/IEntityImporter.js';
import { collection, getDocs } from 'firebase/firestore';

const COLLECTION = 'restaurantProducts';

export default class RestaurantProductImporter extends IEntityImporter {
  constructor({ db }) { super(); this.#db = db; }
  #db;
  get name() { return 'RestaurantProductImporter'; }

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
        console.error(`[RestaurantProductImporter] ${d.id}:`, err);
        errors++;
      }
    }
    return { imported, updated, skipped, errors };
  }

  #mapFields(data) {
    const rawSubtype = data.subtype ?? data.category;
    const subtype    = rawSubtype === 'food' ? 'dish' : (rawSubtype ?? '');
    return {
      name:        data.name        ?? '',
      description: data.description ?? '',
      price:       typeof data.price === 'number' ? data.price : 0,
      currency:    data.currency    ?? 'UAH',
      subtype,
      attributes:  data.attributes && typeof data.attributes === 'object' && !Array.isArray(data.attributes)
                     ? data.attributes
                     : {},
      isAvailable: typeof data.isAvailable === 'boolean' ? data.isAvailable : true,
    };
  }
}

import ICatalogNodeRepository from '../../CatalogNode/ICatalogNodeRepository.js';
import CatalogNode            from '../../CatalogNode/CatalogNode.js';
import {
  collection, doc,
  getDoc, getDocs,
  setDoc, deleteDoc,
  query, where, writeBatch,
} from 'firebase/firestore';

const COLLECTION = 'restaurantCatalogNodes';

/**
 * App-specific adapter implementing application port.
 * Persists CatalogNode graph nodes in Firestore.
 */
export default class CatalogNodeRepository extends ICatalogNodeRepository {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db = db;
  }

  #db;

  generateId() { return crypto.randomUUID(); }

  #fromDoc(id, data) {
    return new CatalogNode({
      id,
      type:      data.type,
      entityId:  data.entityId,
      label:     data.label     ?? null,
      parentId:  data.parentId  ?? null,
      order:     data.order     ?? 0,
      contextId: data.contextId ?? '',
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : new Date(),
    });
  }

  async getById(id) {
    const snap = await getDoc(doc(this.#db, COLLECTION, id));
    if (!snap.exists()) return null;
    return this.#fromDoc(snap.id, snap.data());
  }

  async getTree(contextId) {
    const q        = query(collection(this.#db, COLLECTION), where('contextId', '==', contextId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => this.#fromDoc(d.id, d.data()));
  }

  async getChildren(parentId) {
    const q        = query(collection(this.#db, COLLECTION), where('parentId', '==', parentId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => this.#fromDoc(d.id, d.data()));
  }

  async save(node) {
    const { id, ...data } = node.toDTO();
    await setDoc(doc(this.#db, COLLECTION, id), data);
  }

  async reorderSiblings(updates) {
    const batch = writeBatch(this.#db);
    for (const { id, order } of updates) {
      batch.update(doc(this.#db, COLLECTION, id), { order });
    }
    await batch.commit();
  }

  async delete(nodeId) {
    await deleteDoc(doc(this.#db, COLLECTION, nodeId));
  }
}

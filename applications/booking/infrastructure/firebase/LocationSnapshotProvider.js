import ILocationSnapshotReader from '../../../../resort/applications/event-booking/ILocationSnapshotReader.js';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

/**
 * App-specific adapter implementing application port.
 *
 * Reads raw Firestore documents and maps to RoomSnapshot DTOs without
 * instantiating domain entities. This avoids domain invariant guards firing
 * on incomplete data and keeps the write path resilient to corrupt records.
 */
export default class LocationSnapshotProvider extends ILocationSnapshotReader {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db = db;
  }

  #db;

  /** @returns {'restaurantRooms'|'hotelRooms'} */
  #collectionFor(roomType) {
    if (roomType === 'restaurant') return 'restaurantRooms';
    if (roomType === 'hotel')      return 'hotelRooms';
    throw new Error(`Unknown roomType: ${roomType}`);
  }

  async getRoomSnapshot({ roomType, roomId }) {
    const ref  = doc(this.#db, this.#collectionFor(roomType), roomId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;

    const d = snap.data();
    return {
      id:          snap.id,
      name:        d.title ?? d.name ?? '',
      description: d.description ?? '',
      capacity:    d.capacity    ?? 0,
      floorArea:   d.floorArea   ?? 0,
      isAvailable: d.status === 'available',
      ...(roomType === 'hotel' ? { roomNumber: d.roomNumber ?? '', floor: d.floor ?? 1 } : {}),
    };
  }

  async getAvailableRoomSnapshots({ roomType }) {
    const snap = await getDocs(
      query(collection(this.#db, this.#collectionFor(roomType)), where('status', '==', 'available'))
    );
    return snap.docs.map(d => ({
      id:          d.id,
      name:        d.data().title ?? d.data().name ?? '',
      description: d.data().description ?? '',
      capacity:    d.data().capacity    ?? 0,
      floorArea:   d.data().floorArea   ?? 0,
      isAvailable: true,
      ...(roomType === 'hotel' ? { roomNumber: d.data().roomNumber ?? '', floor: d.data().floor ?? 1 } : {}),
    }));
  }
}

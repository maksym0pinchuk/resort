import IHotelRoomReadProvider from '../../../../resort/hotel/IHotelRoomReadProvider.js';
import { collection, getDocs } from 'firebase/firestore';

const COLLECTION = 'hotelRooms';

/**
 * App-specific adapter implementing application port.
 *
 * Read-only projection — does NOT instantiate domain entities.
 * Maps raw Firestore documents to the stable room-options DTO.
 */
export default class HotelRoomReadProvider extends IHotelRoomReadProvider {
  /** @param {{ db: import('firebase/firestore').Firestore }} */
  constructor({ db }) {
    super();
    this.#db = db;
  }

  #db;

  async getRoomOptions() {
    const snapshot = await getDocs(collection(this.#db, COLLECTION));
    return snapshot.docs.map(d => {
      const data = d.data();
      return {
        id:          d.id,
        name:        data.title ?? data.name ?? '',
        capacity:    data.capacity   ?? 0,
        isAvailable: data.status     === 'available',
        roomNumber:  data.roomNumber ?? '',
      };
    });
  }
}

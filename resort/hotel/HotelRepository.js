/**
 * Port: repository contract for the hotel context.
 *
 * Infrastructure layer implements this class (e.g. FirebaseHotelRepository).
 */
export default class HotelRepository {
  /**
   * Returns all rooms whose status is 'available'.
   * @returns {Promise<import('./HotelRoom/index.js').default[]>}
   */
  async getAvailableRooms() { throw new Error('Not implemented'); }

  /**
   * Returns all rooms that can accommodate at least `minCapacity` guests.
   * @param {number} minCapacity
   * @returns {Promise<import('./HotelRoom/index.js').default[]>}
   */
  async getRoomsByMinCapacity(minCapacity) { throw new Error('Not implemented'); }

  /**
   * Returns all rooms on the given floor.
   * @param {number} floor
   * @returns {Promise<import('./HotelRoom/index.js').default[]>}
   */
  async getRoomsByFloor(floor) { throw new Error('Not implemented'); }
}

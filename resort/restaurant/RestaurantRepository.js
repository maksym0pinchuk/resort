/**
 * Port: repository contract for the restaurant context.
 *
 * Infrastructure layer implements this class (e.g. FirebaseRestaurantRepository).
 */
export default class RestaurantRepository {
  /**
   * Returns all rooms whose status is 'available'.
   * @returns {Promise<import('./RestaurantRoom/index.js').default[]>}
   */
  async getAvailableRooms() { throw new Error('Not implemented'); }

  /**
   * Returns all rooms that can accommodate at least `minCapacity` guests.
   * @param {number} minCapacity
   * @returns {Promise<import('./RestaurantRoom/index.js').default[]>}
   */
  async getRoomsByMinCapacity(minCapacity) { throw new Error('Not implemented'); }
}

/**
 * Port: read-only provider for restaurant room options.
 *
 * Consumed by cross-context adapters (e.g. LocationOptionsForEventSegmentProvider).
 * Returns a flat, serialisable projection — no domain entities.
 */
export default class IRestaurantRoomReadProvider {
  /**
   * Returns all restaurant rooms as a read-only projection.
   *
   * @returns {Promise<Array<{
   *   id: string,
   *   name: string,
   *   capacity: number,
   *   isAvailable: boolean,
   * }>>}
   */
  async getRoomOptions() { throw new Error('Not implemented'); }
}

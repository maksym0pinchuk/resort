/**
 * Port: read-only provider for hotel room options.
 *
 * Consumed by cross-context adapters (e.g. LocationOptionsForEventSegmentProvider).
 * Returns a flat, serialisable projection — no domain entities.
 */
export default class IHotelRoomReadProvider {
  /**
   * Returns all hotel rooms as a read-only projection.
   *
   * @returns {Promise<Array<{
   *   id: string,
   *   name: string,
   *   capacity: number,
   *   isAvailable: boolean,
   *   roomNumber: string,
   * }>>}
   */
  async getRoomOptions() { throw new Error('Not implemented'); }
}

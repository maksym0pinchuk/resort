import ILocationOptionsReader from '../../../../resort/applications/event-booking/ILocationOptionsReader.js';

/**
 * App-specific adapter implementing application port.
 *
 * The event context has NO knowledge of restaurantRooms / hotelRooms collections.
 * All data arrives through two read-only context providers (ACL pattern).
 * Mapping to the event-context contract happens here — not inside the providers.
 */
export default class LocationOptionsForEventSegmentProvider extends ILocationOptionsReader {
  /**
   * @param {{
   *   restaurantProvider: import('../../../../resort/restaurant/IRestaurantRoomReadProvider.js').default,
   *   hotelProvider:      import('../../../../resort/hotel/IHotelRoomReadProvider.js').default,
   * }}
   */
  constructor({ restaurantProvider, hotelProvider }) {
    super();
    this.#restaurantProvider = restaurantProvider;
    this.#hotelProvider      = hotelProvider;
  }

  #restaurantProvider;
  #hotelProvider;

  async getLocationOptions() {
    const [restaurants, hotels] = await Promise.all([
      this.#restaurantProvider.getRoomOptions(),
      this.#hotelProvider.getRoomOptions(),
    ]);

    return [
      ...restaurants.map(r => ({
        id:          r.id,
        type:        'restaurant',
        name:        r.name,
        capacity:    r.capacity,
        isAvailable: r.isAvailable,
      })),
      ...hotels.map(h => ({
        id:          h.id,
        type:        'hotel',
        name:        h.name,
        capacity:    h.capacity,
        isAvailable: h.isAvailable,
        roomNumber:  h.roomNumber,
      })),
    ];
  }
}

/**
 * Port — repository for the Booking aggregate.
 * Implemented by infrastructure (e.g. infrastructure/firebase/event/BookingRepository.js).
 */
export default class IBookingRepository {
  /** @returns {string} */
  generateId() { throw new Error('Not implemented'); }

  /**
   * @param {string} id
   * @returns {Promise<import('../Booking/index.js').default|null>}
   */
  async getById(_id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('../Booking/index.js').default[]>} */
  async getAll() { throw new Error('Not implemented'); }

  /**
   * @param {import('../Booking/index.js').default} booking
   * @returns {Promise<void>}
   */
  async save(_booking) { throw new Error('Not implemented'); }

  /**
   * @param {import('../Booking/index.js').default} booking
   * @returns {Promise<void>}
   */
  async delete(_booking) { throw new Error('Not implemented'); }

  /**
   * @param {{ start: Date, end: Date }} range
   * @returns {Promise<import('../Booking/index.js').default[]>}
   */
  async getByTimeRange(_range) { throw new Error('Not implemented'); }

  /**
   * @param {string} managerId
   * @returns {Promise<import('../Booking/index.js').default[]>}
   */
  async getByManager(_managerId) { throw new Error('Not implemented'); }

  /**
   * Subscribes to real-time updates for all bookings.
   * @param {(bookings: import('../Booking/index.js').default[]) => void} onChange
   * @returns {() => void} unsubscribe function
   */
  subscribeToAll(_onChange) { throw new Error('Not implemented'); }

  /**
   * Subscribes to real-time updates for a single Booking.
   * @param {string} id
   * @param {(booking: import('../Booking/index.js').default|null) => void} onChange
   * @returns {() => void} unsubscribe function
   */
  subscribeToOne(_id, _onChange) { throw new Error('Not implemented'); }

  /**
   * Finds the booking and segment context containing the given locationId.
   * @param {string} locationId
   * @returns {Promise<{ order: import('../Booking/index.js').default, bookingId: string, sessionId: string } | null>}
   */
  async getContextByLocationId(_locationId) { throw new Error('Not implemented'); }

  /**
   * Finds the booking and segment context containing the given serviceId.
   * @param {string} serviceId
   * @returns {Promise<{ order: import('../Booking/index.js').default, bookingId: string, sessionId: string } | null>}
   */
  async getContextByServiceId(_serviceId) { throw new Error('Not implemented'); }

  /**
   * Finds the booking and segment context containing the given itemId (BookingItem).
   * @param {string} itemId
   * @returns {Promise<{ order: import('../Booking/index.js').default, bookingId: string, sessionId: string } | null>}
   */
  async getContextByItemId(_itemId) { throw new Error('Not implemented'); }

  /**
   * Finds the booking context containing the given sessionId.
   * @param {string} sessionId
   * @returns {Promise<{ order: import('../Booking/index.js').default, bookingId: string, sessionId: string } | null>}
   */
  async getContextBySessionId(_sessionId) { throw new Error('Not implemented'); }
}


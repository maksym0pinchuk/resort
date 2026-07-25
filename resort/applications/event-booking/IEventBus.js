/**
 * Port: event bus for publishing domain events.
 */
export default class IEventBus {
  /** @param {object} event */
  async publish(event) { throw new Error('Not implemented'); }

  /**
   * @param {string|string[]} types
   * @param {(event: object) => Promise<void>} handler
   */
  subscribe(types, handler) { throw new Error('Not implemented'); }
}

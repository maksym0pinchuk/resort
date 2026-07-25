import IEventBus from '../../../resort/applications/event-booking/IEventBus.js';

/**
 * App-specific adapter implementing application port.
 *
 * In-process event bus. Holds a registry of handler arrays keyed by event type.
 * Suitable for single-process deployments (web app, Node server).
 * Replace with a durable adapter (Firestore, Pub/Sub) when cross-process delivery is needed.
 */
export default class InMemoryEventBus extends IEventBus {
  #handlers = new Map();

  /**
   * Register a handler for one or more event types.
   * @param {string|string[]} types
   * @param {(event: object) => Promise<void>} handler
   */
  subscribe(types, handler) {
    for (const type of [types].flat()) {
      if (!this.#handlers.has(type)) this.#handlers.set(type, []);
      this.#handlers.get(type).push(handler);
    }
  }

  async publish(event) {
    const handlers = this.#handlers.get(event.type) ?? [];
    await Promise.all(handlers.map(h => h(event)));
  }
}

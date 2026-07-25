/**
 * Port — repository for RestaurantProduct catalog entries.
 * Implemented by infrastructure (e.g. infrastructure/firebase/restaurant/RestaurantProductRepository.js).
 */
export default class IRestaurantProductRepository {
  /** @returns {string} */
  generateId() { throw new Error('Not implemented'); }

  /**
   * @param {string} id
   * @returns {Promise<import('./RestaurantProduct/index.js').default|null>}
   */
  async getById(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('./RestaurantProduct/index.js').default[]>} */
  async getAll() { throw new Error('Not implemented'); }

  /** @param {import('./RestaurantProduct/index.js').default} product */
  async save(product) { throw new Error('Not implemented'); }

  /** @param {import('./RestaurantProduct/index.js').default} product */
  async delete(product) { throw new Error('Not implemented'); }
}

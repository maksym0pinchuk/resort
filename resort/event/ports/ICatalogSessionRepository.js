/**
 * Port — repository for CatalogSession catalog entries.
 * Implemented by infrastructure (e.g. infrastructure/firebase/event/CatalogSessionRepository.js).
 */
export default class ICatalogSessionRepository {
  /** @returns {string} */
  generateId() { throw new Error('Not implemented'); }

  /**
   * @param {string} id
   * @returns {Promise<import('../CatalogSession/index.js').default|null>}
   */
  async getById(id) { throw new Error('Not implemented'); }

  /** @returns {Promise<import('../CatalogSession/index.js').default[]>} */
  async getAll() { throw new Error('Not implemented'); }

  /** @param {import('../CatalogSession/index.js').default} catalogSession */
  async save(catalogSession) { throw new Error('Not implemented'); }

  /** @param {import('../CatalogSession/index.js').default} catalogSession */
  async delete(catalogSession) { throw new Error('Not implemented'); }
}


/**
 * Port contract only. No infrastructure imports allowed.
 *
 * ICatalogNodeRepository — port for CatalogNode persistence (Catalog V3 graph layer).
 *
 * Implemented by infrastructure adapters (e.g. CatalogNodeRepository in Firebase).
 * Co-located with use cases per Clean Architecture conventions.
 */
export default class ICatalogNodeRepository {
  /** @returns {string} */
  generateId() { throw new Error('Not implemented'); }

  /**
   * @param {string} id
   * @returns {Promise<import('./CatalogNode.js').default | null>}
   */
  async getById(id) { throw new Error('Not implemented'); }

  /**
   * Returns all nodes for a context as a flat list (used to build the tree).
   * @param {string} contextId
   * @returns {Promise<import('./CatalogNode.js').default[]>}
   */
  async getTree(contextId) { throw new Error('Not implemented'); }

  /**
   * Returns direct children of a node.
   * @param {string | null} parentId
   * @returns {Promise<import('./CatalogNode.js').default[]>}
   */
  async getChildren(parentId) { throw new Error('Not implemented'); }

  /**
   * @param {import('./CatalogNode.js').default} node
   * @returns {Promise<void>}
   */
  async save(node) { throw new Error('Not implemented'); }

  /**
   * Atomically reorders siblings by updating their order fields.
   * @param {Array<{ id: string, order: number }>} updates
   * @returns {Promise<void>}
   */
  async reorderSiblings(updates) { throw new Error('Not implemented'); }

  /**
   * @param {string} nodeId
   * @returns {Promise<void>}
   */
  async delete(nodeId) { throw new Error('Not implemented'); }
}

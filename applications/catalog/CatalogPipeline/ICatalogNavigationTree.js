/**
 * Port: CatalogNavigationTree.
 *
 * Provides read access to the hierarchical navigation structure of a catalog context
 * (categories, menus, sub-menus). The catalog application layer calls this to:
 *   - render the navigation sidebar/breadcrumb (getChildren)
 *   - resolve which resources belong to a selected node (getEntityIds)
 *
 * Implemented per bounded context (e.g. RestaurantCatalogNavigationTreeAdapter).
 */
export default class ICatalogNavigationTree {
  /**
   * Returns the direct children of the given parent node.
   * parentId = null → root-level nodes for the context.
   *
   * @param {string}          context   e.g. 'restaurant'
   * @param {string | null}   parentId
   * @returns {Promise<Array<{
   *   id:       string,
   *   parentId: string | null,
   *   type:     string,
   *   label:    string,
   *   entityId?: string,
   * }>>}
   */
  async getChildren(context, parentId) {
    throw new Error('ICatalogNavigationTree.getChildren — not implemented');
  }

  /**
   * Returns the set of resource entityIds within the subtree rooted at nodeId.
   * Used to scope a fetchCatalogResources call without loading the full tree client-side.
   *
   * Returns null if the context has no navigation tree (flat catalog).
   *
   * @param {string} context
   * @param {string} nodeId
   * @returns {Promise<Set<string> | null>}
   */
  async getEntityIds(context, nodeId) {
    throw new Error('ICatalogNavigationTree.getEntityIds — not implemented');
  }

  /**
   * Returns a single navigation node by id, or null if not found.
   *
   * @param {string} nodeId
   * @returns {Promise<{ id: string, parentId: string | null, type: string, label: string, entityId?: string } | null>}
   */
  async getById(nodeId) {
    throw new Error('ICatalogNavigationTree.getById — not implemented');
  }
}

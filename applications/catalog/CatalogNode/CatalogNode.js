/**
 * CatalogNode — a node in the user-defined navigation tree (Catalog V3).
 *
 * Not tied to any domain (restaurant, hotel, event) — it is a pure navigation
 * pointer that works across all catalog contexts.
 *
 * Node types:
 *   menu     — top-level group; carries its own label
 *   category — sub-group within a menu; carries its own label
 *   product  — leaf; references a domain entity via entityId (label resolved from entity)
 *
 * Hierarchy rules are enforced by HierarchyPolicy, not here.
 */
export default class CatalogNode {
  /**
   * @param {{
   *   id:        string,
   *   type:      'menu' | 'category' | 'product',
   *   entityId:  string,
   *   label?:    string | null,
   *   parentId:  string | null,
   *   order:     number,
   *   contextId: string,
   *   createdAt: Date,
   *   updatedAt: Date,
   * }} params
   */
  constructor({ id, type, entityId, label, parentId, order, contextId, createdAt, updatedAt }) {
    this.id        = id;
    this.type      = type;
    this.entityId  = entityId;
    this.label     = label ?? null;
    this.parentId  = parentId ?? null;
    this.order     = order;
    this.contextId = contextId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  rename(newLabel) {
    if (!newLabel?.trim()) throw new Error('Label cannot be empty.');
    this.label     = newLabel.trim();
    this.updatedAt = new Date();
  }

  isRoot() {
    return this.parentId === null;
  }

  toDTO() {
    return {
      id:        this.id,
      type:      this.type,
      entityId:  this.entityId,
      label:     this.label,
      parentId:  this.parentId,
      order:     this.order,
      contextId: this.contextId,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString(),
    };
  }

  /**
   * @param {{
   *   id:        string,
   *   type:      'menu' | 'category' | 'product',
   *   entityId:  string,
   *   label?:    string | null,
   *   parentId?: string | null,
   *   order?:    number,
   *   contextId: string,
   * }} input
   * @returns {CatalogNode}
   */
  static createNew({ id, type, entityId, label, parentId = null, order = 0, contextId }) {
    const now = new Date();
    return new CatalogNode({ id, type, entityId, label: label ?? null, parentId, order, contextId, createdAt: now, updatedAt: now });
  }
}

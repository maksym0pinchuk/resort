/**
 * BusinessResource — unified read model for the Catalog navigation layer.
 *
 * Represents any manageable resource in the HORECA system.
 * This is a cross-context DTO: it is NOT a domain entity and contains NO business logic.
 *
 * Sources (ICatalogSource adapters) produce BusinessResource objects.
 * The browseCatalog use case aggregates and filters them.
 * The UI consumes only BusinessResource — never raw Firestore data.
 *
 * @typedef {Object} BusinessResource
 * @property {string} id
 * @property {string} type
 * @property {string} context
 * @property {string} title
 * @property {string | undefined} subtitle
 * @property {Record<string, any>} facets      - Filterable dimensions (capacity, floor, status, …)
 * @property {Record<string, any>} attributes  - Subtype-specific extension data (ProductAttributeSchema keys)
 * @property {Record<string, any>} metadata    - Non-filterable display metadata
 * @property {string[]} tags
 */

/**
 * @param {{
 *   id: string,
 *   type: string,
 *   context: string,
 *   title: string,
 *   subtitle?: string,
 *   facets?: Record<string, any>,
 *   attributes?: Record<string, any>,
 *   metadata?: Record<string, any>,
 *   tags?: string[],
 * }} data
 * @returns {BusinessResource}
 */
export function createBusinessResource({ id, type, context, title, subtitle, facets = {}, attributes = {}, metadata = {}, tags = [] }) {
  return { id, type, context, title, subtitle, facets, attributes, metadata, tags };
}

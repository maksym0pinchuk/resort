/**
 * CatalogContext — generic utilities for context/type/domain lookup.
 *
 * This module contains NO hardcoded domain names, labels, or colors.
 * All catalog configuration (which contexts exist, what types they have,
 * what colors and labels to show) is defined externally and passed in.
 *
 * @typedef {{ key: string, label: string, navigation?: string }} CatalogTypeTab
 *
 * @typedef {Object} CatalogContextDef
 * @property {string}            key     - Unique identifier
 * @property {string}            label   - Display label
 * @property {string[]}          domains - Allowed domains (empty = no filter)
 * @property {CatalogTypeTab[]}  types   - Ordered type tabs
 */

/**
 * Returns true when the given context+type uses tree-based (V3) navigation.
 *
 * @param {Record<string, CatalogContextDef>} contexts
 * @param {string} contextKey
 * @param {string} typeKey
 * @returns {boolean}
 */
export function isV3Eligible(contexts, contextKey, typeKey) {
  return contexts[contextKey]?.types
    .find(t => t.key === typeKey)?.navigation === 'v3';
}

/**
 * Looks up a human-readable label for a resource type.
 * Returns the raw key if not found.
 *
 * @param {Record<string, string>} typeLabels
 * @param {string} typeKey
 * @returns {string}
 */
export function lookupTypeLabel(typeLabels, typeKey) {
  return typeLabels[typeKey] ?? typeKey;
}

/**
 * Looks up a human-readable label for a domain.
 * Returns the raw key if not found.
 *
 * @param {Record<string, string>} domainLabels
 * @param {string} domainKey
 * @returns {string}
 */
export function lookupDomainLabel(domainLabels, domainKey) {
  return domainLabels[domainKey] ?? domainKey;
}

/**
 * Looks up the accent color for a domain.
 * Returns a neutral fallback if not found.
 *
 * @param {Record<string, string>} domainColors
 * @param {string} domainKey
 * @returns {string}
 */
export function lookupDomainColor(domainColors, domainKey) {
  return domainColors[domainKey] ?? '#888888';
}

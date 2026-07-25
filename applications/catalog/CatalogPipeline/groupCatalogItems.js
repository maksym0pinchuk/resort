import { groupItems }              from '../services/CatalogEngine.js';
import { groupByNavigationParent } from './groupByNavigationParent.js';

/**
 * Pipeline step: group catalog items for display.
 *
 * Pure function: no I/O, synchronous.
 *
 * groupBy modes:
 *   'tree'   — group by navigation tree parent (requires subtreeNodes)
 *   string   — group by a facet key (e.g. 'subtype', 'floor')
 *   null     — flat list (single unnamed group)
 *
 * @param {import('../model/BusinessResource.js').BusinessResource[]} items
 * @param {{
 *   groupBy?:      'tree' | string | null,
 *   subtreeNodes?: Array<{ id: string, parentId: string | null, type: string, label: string, entityId?: string }>,
 * }} [params]
 * @returns {Map<string, import('../model/BusinessResource.js').BusinessResource[]>}
 */
export function groupCatalogItems(items, { groupBy = null, subtreeNodes = [] } = {}) {
  if (groupBy === 'tree') return groupByNavigationParent(items, subtreeNodes);
  if (groupBy)            return groupItems(items, groupBy);
  return new Map([['', items]]);
}

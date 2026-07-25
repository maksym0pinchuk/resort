/**
 * CatalogNavigation — domain functions for tree-based (V3) catalog navigation.
 *
 * Pure functions only. No I/O, no React, no side effects.
 *
 * The tree structure:
 *   menu → category* → product*   (categorised menu)
 *   menu → product*               (flat menu)
 */

/**
 * Sentinel value for the "outside any menu" virtual tab.
 * Products with no placement are shown when this is selected.
 */
export const OUTSIDE_MENU_ID = '__outside__';

// ─── Scope resolution ─────────────────────────────────────────────────────────

/**
 * Resolves the entity ID scope for the current navigation selection.
 *
 * Return values:
 *   undefined   — scope not yet known (menus exist but none is selected yet;
 *                 caller should block the item fetch until this resolves)
 *   null        — no scope constraint (no menus in tree, or OUTSIDE_MENU selected)
 *   Set<string> — entity IDs visible under the selected menu / category
 *
 * @param {any[]}        tree
 * @param {string|null}  selectedMenuId
 * @param {string|null}  selectedCategoryId
 * @returns {Set<string> | null | undefined}
 */
export function resolveEntityScope(tree, selectedMenuId, selectedCategoryId) {
  const menus = tree.filter(n => n.type === 'menu');

  // Menus exist but none is selected → auto-select effect is about to fire.
  // Return undefined so the caller knows scope is not yet determined.
  if (menus.length > 0 && !menus.find(m => m.id === selectedMenuId)) return undefined;

  // No menus, or "outside menu" selected → unscoped (load everything)
  if (!selectedMenuId || selectedMenuId === OUTSIDE_MENU_ID) return null;

  const menu = menus.find(m => m.id === selectedMenuId);
  if (!menu) return null;

  const ids = new Set();

  if (selectedCategoryId) {
    const cat = menu.children?.find(n => n.id === selectedCategoryId);
    for (const prod of (cat?.children ?? [])) {
      if (prod.type === 'product') ids.add(prod.entityId);
    }
  } else {
    for (const child of (menu.children ?? [])) {
      if (child.type === 'product') ids.add(child.entityId);
      else if (child.type === 'category') {
        for (const prod of (child.children ?? [])) {
          if (prod.type === 'product') ids.add(prod.entityId);
        }
      }
    }
  }

  return ids;
}

// ─── Location map ─────────────────────────────────────────────────────────────

/**
 * Builds a map from entityId → [{ menuLabel, categoryLabel }].
 * Used for card placement badges and the "поза меню" filter.
 *
 * @param {any[]} tree
 * @returns {Record<string, Array<{ menuLabel: string, categoryLabel: string | null }>>}
 */
export function buildEntityLocationMap(tree) {
  const map = {};

  function visit(nodes, menuLabel, categoryLabel) {
    for (const node of nodes) {
      if (node.type === 'menu') {
        visit(node.children ?? [], node.label ?? '—', null);
      } else if (node.type === 'category') {
        visit(node.children ?? [], menuLabel, node.label ?? '—');
      } else if (node.type === 'product') {
        if (!map[node.entityId]) map[node.entityId] = [];
        map[node.entityId].push({ menuLabel, categoryLabel });
      }
    }
  }

  visit(tree, null, null);
  return map;
}

// ─── Tree traversal ───────────────────────────────────────────────────────────

/**
 * Returns tree node IDs for all product nodes matching the given entity IDs.
 * Used for bulk-placement deduplication.
 *
 * @param {any[]}       tree
 * @param {Set<string>} entityIds
 * @returns {string[]}
 */
export function findProductNodeIds(tree, entityIds) {
  const nodeIds = [];

  function visit(nodes) {
    for (const node of nodes) {
      if (node.type === 'product' && entityIds.has(node.entityId)) nodeIds.push(node.id);
      if (node.children?.length) visit(node.children);
    }
  }

  visit(tree);
  return nodeIds;
}

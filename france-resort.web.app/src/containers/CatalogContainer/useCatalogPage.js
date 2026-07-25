import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams }                 from 'react-router';
import { useCatalogTree }                  from './useCatalogTree.js';
import { useCatalogItems }                 from './useCatalogItems.js';
import { catalogConfig }                   from './config.js';
import { isV3Eligible }        from '../../../../../applications/catalog/CatalogContext/index.js';
import { CATALOG_CONTEXTS, CATALOG_CONTEXT_LIST } from './config.js';
import {
  OUTSIDE_MENU_ID,
  resolveEntityScope,
  buildEntityLocationMap,
  findProductNodeIds,
} from '../../../../../applications/catalog/CatalogNavigation/index.js';

const DEFAULT_CONTEXT = CATALOG_CONTEXT_LIST[0]?.key ?? 'all';
const DEFAULT_TYPE    = CATALOG_CONTEXT_LIST[0]?.types[0]?.key ?? null;

export function useCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const context            = searchParams.get('ctx')  ?? DEFAULT_CONTEXT;
  const activeType         = searchParams.get('type') ?? DEFAULT_TYPE;
  const selectedMenuId     = searchParams.get('menu') ?? null;
  const selectedCategoryId = searchParams.get('cat')  ?? null;

  const updateParams = useCallback((updates) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(updates)) {
        if (v == null) next.delete(k);
        else next.set(k, v);
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  // ── V3 eligibility ────────────────────────────────────────────────────────────
  const showV3 = isV3Eligible(CATALOG_CONTEXTS, context, activeType);

  // ── Tree ──────────────────────────────────────────────────────────────────────
  const { tree, loading: treeLoading, treeContextId, createNode, renameNode, moveNode, deleteNode } =
    useCatalogTree({ contextId: context });

  // ── Scope → entityIds ────────────────────────────────────────────────────────
  // undefined = scope unknown (block fetch). null = unscoped. Set = scoped.
  const scopeEntityIds = useMemo(() => {
    if (!showV3) return undefined;
    if (treeLoading || treeContextId !== context) return undefined;
    return resolveEntityScope(tree, selectedMenuId, selectedCategoryId);
  }, [showV3, treeLoading, treeContextId, context, tree, selectedMenuId, selectedCategoryId]);

  // Tree loaded but no menu selected yet — auto-select effect is about to fire.
  const categoryLoading = showV3 && !treeLoading && scopeEntityIds === undefined;

  // ── Items ─────────────────────────────────────────────────────────────────────
  const { items, loading: itemsLoading } = useCatalogItems({
    sources:   catalogConfig.sources,
    context,
    entityIds: scopeEntityIds,
    blocked:   showV3 && scopeEntityIds === undefined,
  });

  // ── Auto-select first menu + category when tree becomes ready ─────────────────
  const firstCategoryId = useCallback(
    (menu) => menu?.children?.find(n => n.type === 'category')?.id ?? null,
    [],
  );

  useEffect(() => {
    if (!showV3 || treeLoading) return;
    const menus = tree.filter(n => n.type === 'menu');
    if (menus.length && !menus.find(m => m.id === selectedMenuId)) {
      const first = menus[0];
      updateParams({ menu: first.id, cat: firstCategoryId(first) });
    } else if (!menus.length && selectedMenuId) {
      updateParams({ menu: null, cat: null });
    }
  }, [tree, showV3, treeLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!showV3 && (selectedMenuId || selectedCategoryId)) {
      updateParams({ menu: null, cat: null });
    }
  }, [showV3]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Navigation handlers ───────────────────────────────────────────────────────
  const onSelect = useCallback((ctx, type) => {
    updateParams({ ctx, type, menu: null, cat: null });
  }, [updateParams]);

  const onMenuSelect = useCallback((menuId) => {
    if (!menuId || menuId === OUTSIDE_MENU_ID) {
      updateParams({ menu: menuId ?? null, cat: null });
      return;
    }
    const menu = tree.find(n => n.id === menuId);
    updateParams({ menu: menuId, cat: firstCategoryId(menu) });
  }, [tree, firstCategoryId, updateParams]);

  const onCategorySelect = useCallback((catId) => {
    const resolved = typeof catId === 'function' ? catId(selectedCategoryId) : catId;
    updateParams({ cat: resolved ?? null });
  }, [selectedCategoryId, updateParams]);

  // ── V3 placement ──────────────────────────────────────────────────────────────
  const entityLocationMap = useMemo(
    () => showV3 ? buildEntityLocationMap(tree) : {},
    [tree, showV3],
  );

  const addToCategory = useCallback(async (entityId, parentId) => {
    await createNode({ type: 'product', entityId, parentId });
  }, [createNode]);

  const bulkAdd = useCallback(async (entityIds, parentId) => {
    const inParent = new Set(
      findProductNodeIds(tree, new Set(entityIds))
        .map(nodeId => {
          let found;
          (function seek(ns) {
            for (const n of ns) {
              if (n.id === nodeId)      { found = n.parentId; return; }
              if (n.children?.length)   seek(n.children);
            }
          })(tree);
          return found;
        })
        .filter(pid => pid === parentId),
    );
    for (const entityId of entityIds) {
      if (!inParent.has(entityId)) await createNode({ type: 'product', entityId, parentId });
    }
  }, [tree, createNode]);

  const v3Info = showV3 ? {
    tree,
    entityLocationMap,
    onAdd:               addToCategory,
    onRemove:            deleteNode,
    onBulkAdd:           bulkAdd,
    showOnlyOutsideMenu: selectedMenuId === OUTSIDE_MENU_ID,
  } : null;

  return {
    context, activeType, onSelect,
    showV3,
    tree, treeLoading, categoryLoading,
    selectedMenuId, selectedCategoryId, onMenuSelect, onCategorySelect,
    createNode, renameNode, moveNode, deleteNode,
    items, itemsLoading,
    v3Info,
  };
}

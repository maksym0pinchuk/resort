import { useCallback, useEffect, useState } from 'react';
import getCatalogTree    from '../../../../../applications/catalog/CatalogNode/getCatalogTree/index.js';
import createCatalogNode from '../../../../../applications/catalog/CatalogNode/createCatalogNode/index.js';
import moveCatalogNode   from '../../../../../applications/catalog/CatalogNode/moveCatalogNode/index.js';
import deleteCatalogNode from '../../../../../applications/catalog/CatalogNode/deleteCatalogNode/index.js';
import renameCatalogNode from '../../../../../applications/catalog/CatalogNode/renameCatalogNode/index.js';
import { catalogNodeRepository } from '../../singletons.js';

// ─── Module-level tree cache ──────────────────────────────────────────────────
// Keyed by contextId. Invalidated on any mutation (create / rename / move / delete).

const TREE_CACHE_TTL = 5 * 60 * 1000;
const treeCache      = new Map(); // contextId → { tree, ts }

function getTreeCached(contextId) {
  const entry = treeCache.get(contextId);
  if (!entry) return null;
  if (Date.now() - entry.ts > TREE_CACHE_TTL) { treeCache.delete(contextId); return null; }
  return entry.tree;
}

function setTreeCached(contextId, tree) {
  treeCache.set(contextId, { tree, ts: Date.now() });
}

function invalidateTree(contextId) {
  treeCache.delete(contextId);
}

/**
 * useCatalogTree — state hook for the Catalog V3 navigation tree.
 *
 * Wraps getCatalogTree and the CatalogNode command use cases.
 * Module-level cache prevents redundant Firestore reads; mutations invalidate it.
 * State resets synchronously when contextId changes (prevents stale tree flashes).
 *
 * @param {{ contextId: string }} options
 */
export function useCatalogTree({ contextId }) {
  const [tree,    setTree]    = useState(() => getTreeCached(contextId) ?? []);
  const [loading, setLoading] = useState(() => !getTreeCached(contextId));

  // ─── Synchronous state reset when contextId changes ──────────────────────────
  // useState initializers only run on mount, so switching contexts leaves stale
  // tree data for one render. React supports calling setState during render to
  // derive state from prop changes — it re-renders immediately with updated state.
  const [activeContextId, setActiveContextId] = useState(contextId);
  if (activeContextId !== contextId) {
    const cached = getTreeCached(contextId);
    setActiveContextId(contextId);
    setTree(cached ?? []);
    setLoading(!cached);
  }

  // ─── Load ─────────────────────────────────────────────────────────────────────

  const reload = useCallback(async () => {
    const cached = getTreeCached(contextId);
    if (cached) { setTree(cached); return; }

    setLoading(true);
    try {
      const nodes = await getCatalogTree(
        { nodeRepository: catalogNodeRepository },
        { contextId },
      );
      setTreeCached(contextId, nodes);
      setTree(nodes);
    } catch (err) {
      console.error('[useCatalogTree] getCatalogTree:', err);
    } finally {
      setLoading(false);
    }
  }, [contextId]);

  useEffect(() => { reload(); }, [reload, contextId]);

  // ─── Mutations ────────────────────────────────────────────────────────────────

  const createNode = useCallback(async ({ type, entityId, label, parentId = null }) => {
    try {
      invalidateTree(contextId);
      await createCatalogNode(
        { nodeRepository: catalogNodeRepository },
        { type, entityId, label, parentId, contextId },
      );
      await reload();
    } catch (err) {
      console.error('[useCatalogTree] createNode:', err);
      throw err;
    }
  }, [contextId, reload]);

  const renameNode = useCallback(async (nodeId, label) => {
    try {
      invalidateTree(contextId);
      await renameCatalogNode({ nodeRepository: catalogNodeRepository }, { nodeId, label });
      setTree(prev => {
        const updated = updateNodeLabel(prev, nodeId, label);
        setTreeCached(contextId, updated);
        return updated;
      });
    } catch (err) {
      console.error('[useCatalogTree] renameNode:', err);
      throw err;
    }
  }, [contextId]);

  const moveNode = useCallback(async (nodeId, newParentId, newOrder) => {
    try {
      invalidateTree(contextId);
      await moveCatalogNode(
        { nodeRepository: catalogNodeRepository },
        { nodeId, newParentId, newBooking },
      );
      await reload();
    } catch (err) {
      console.error('[useCatalogTree] moveNode:', err);
    }
  }, [contextId, reload]);

  const deleteNode = useCallback(async (nodeId) => {
    try {
      invalidateTree(contextId);
      await deleteCatalogNode({ nodeRepository: catalogNodeRepository }, { nodeId });
      await reload();
    } catch (err) {
      console.error('[useCatalogTree] deleteNode:', err);
      throw err;
    }
  }, [contextId, reload]);

  return { tree, loading, treeContextId: activeContextId, createNode, renameNode, moveNode, deleteNode };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function updateNodeLabel(nodes, targetId, label) {
  return nodes.map(n => {
    if (n.id === targetId) return { ...n, label };
    if (n.children?.length) return { ...n, children: updateNodeLabel(n.children, targetId, label) };
    return n;
  });
}


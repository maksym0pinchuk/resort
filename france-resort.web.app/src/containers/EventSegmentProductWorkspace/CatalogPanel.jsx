import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Chip, Grid, InputBase, Skeleton, Typography } from '@mui/material';
import SearchIcon                    from '@mui/icons-material/Search';
import ProductCard                   from './ProductCard.jsx';
import { useCatalogItems }           from '../CatalogContainer/useCatalogItems.js';
import { useCatalogTree }            from '../CatalogContainer/useCatalogTree.js';
import { restaurantEntityCatalogSource } from '../../singletons.js';

const CONTEXT_ID = 'restaurant';
const MENU_COLOR = '#d4af37';
const CAT_COLOR  = '#64b5f6';

// ─── Scope filter (mirrors CatalogPage logic) ─────────────────────────────────

function resolveEntityIds(tree, menuId, catId) {
  if (!menuId) return null;
  const menu = tree.find(n => n.id === menuId);
  if (!menu) return null;
  const ids = new Set();
  if (catId) {
    const cat = menu.children?.find(n => n.id === catId);
    for (const p of (cat?.children ?? [])) if (p.type === 'product') ids.add(p.entityId);
  } else {
    for (const child of (menu.children ?? [])) {
      if (child.type === 'product') ids.add(child.entityId);
      else if (child.type === 'category') {
        for (const p of (child.children ?? [])) if (p.type === 'product') ids.add(p.entityId);
      }
    }
  }
  return ids;
}

// ─── Menus nav (tabs row) ─────────────────────────────────────────────────────

function MenusNav({ menus, selectedMenuId, onSelect }) {
  return (
    <Box sx={{
      display: 'flex', alignItems: 'stretch', flexShrink: 0,
      overflowX: 'auto', borderBottom: '1px solid rgba(255,255,255,0.06)',
      '&::-webkit-scrollbar': { display: 'none' },
    }}>
      {menus.map(menu => {
        const active = selectedMenuId === menu.id;
        return (
          <Box
            key={menu.id}
            onClick={() => onSelect(menu.id)}
            sx={{
              px: 1.75, py: '8px',
              cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none',
              borderBottom: active ? `2px solid ${MENU_COLOR}` : '2px solid transparent',
              color:      active ? MENU_COLOR : 'text.secondary',
              fontWeight: active ? 700 : 500,
              fontSize:   '0.82rem',
              transition: 'color 0.15s, border-color 0.15s',
              '&:hover':  { color: active ? MENU_COLOR : 'text.primary' },
            }}
          >
            {menu.label || '—'}
          </Box>
        );
      })}
    </Box>
  );
}

// ─── Categories nav (chips row) ───────────────────────────────────────────────

function CatsNav({ categories, selectedCatId, onSelect }) {
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75,
      px: 2, py: 0.75, flexShrink: 0,
      borderBottom: '1px solid rgba(255,255,255,0.04)',
      bgcolor: 'rgba(255,255,255,0.015)',
    }}>
      {categories.map(cat => {
        const active = selectedCatId === cat.id;
        return (
          <Chip
            key={cat.id}
            label={cat.label || '—'}
            size="small"
            variant={active ? 'filled' : 'outlined'}
            onClick={() => onSelect(active ? null : cat.id)}
            sx={{
              height: 26, fontSize: '0.75rem', fontWeight: active ? 700 : 500,
              borderRadius: '8px', cursor: 'pointer',
              borderColor: active ? `${CAT_COLOR}50` : 'rgba(255,255,255,0.1)',
              bgcolor:     active ? `${CAT_COLOR}18` : 'transparent',
              color:       active ? CAT_COLOR : 'text.secondary',
              transition:  'all 0.15s ease',
              '&:hover': {
                bgcolor:     active ? `${CAT_COLOR}22` : 'rgba(255,255,255,0.05)',
                borderColor: `${CAT_COLOR}40`,
              },
            }}
          />
        );
      })}
    </Box>
  );
}

// ─── Search bar ───────────────────────────────────────────────────────────────

function SearchBar({ value, onChange }) {
  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0,
      mx: 2, my: 1.25, px: 1.5, py: 0.75,
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.1)',
      bgcolor: 'rgba(255,255,255,0.03)',
    }}>
      <SearchIcon sx={{ fontSize: 16, color: 'text.disabled', flexShrink: 0 }} />
      <InputBase
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="Пошук продуктів…"
        fullWidth
        sx={{
          fontSize: '0.85rem', color: 'text.primary',
          '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1 },
        }}
      />
    </Box>
  );
}

// ─── Skeleton grid ────────────────────────────────────────────────────────────

function SkeletonGrid() {
  return (
    <Grid container spacing={{ xs: 1.5, sm: 2 }}>
      {[0, 1, 2, 3, 4, 5].map(i => (
        <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
          <Skeleton variant="rounded" height={90}
            sx={{ bgcolor: 'rgba(255,255,255,0.04)', borderRadius: '14px' }} />
        </Grid>
      ))}
    </Grid>
  );
}

// ─── CatalogPanel ─────────────────────────────────────────────────────────────

/**
 * Catalog browse panel with v3 menu/category navigation.
 *
 * Menus → horizontal tab row (read-only navigation, no CRUD).
 * Categories → chip row for the selected menu.
 * Client-side scope filter applied from the tree — no extra fetches on nav.
 *
 * @param {{
 *   selection:        Record<string, object>,
 *   onAdd:            (product) => void,
 *   onRemove:         (productId) => void,
 *   onUpdateQuantity: (productId, qty) => void,
 *   onUpdateNotes:    (productId, notes) => void,
 * }} props
 */
export default function CatalogPanel({
  selection,
  onAdd,
  onRemove,
  onUpdateQuantity,
  onUpdateNotes,
}) {
  const [justAddedId, setJustAddedId] = useState(null);

  const handleAdd = useCallback((product) => {
    onAdd(product);
    setJustAddedId(product.id);
  }, [onAdd]);
  const { items, loading: itemsLoading } = useCatalogItems({
    sources: [restaurantEntityCatalogSource],
    context: CONTEXT_ID,
  });

  const { tree, loading: treeLoading } = useCatalogTree({ contextId: CONTEXT_ID });

  const menus = useMemo(() => tree.filter(n => n.type === 'menu'), [tree]);

  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [selectedCatId,  setSelectedCatId]  = useState(null);
  const [query,          setQuery]          = useState('');
  const autoSelected = useRef(false);

  // Auto-select first menu + first category once tree loads
  useEffect(() => {
    if (treeLoading || autoSelected.current || !menus.length) return;
    autoSelected.current = true;
    const first = menus[0];
    setSelectedMenuId(first.id);
    setSelectedCatId(first.children?.find(n => n.type === 'category')?.id ?? null);
  }, [menus, treeLoading]);

  const handleMenuSelect = useCallback((menuId) => {
    if (menuId === selectedMenuId) return;
    const menu = menus.find(m => m.id === menuId);
    setSelectedMenuId(menuId);
    setSelectedCatId(menu?.children?.find(n => n.type === 'category')?.id ?? null);
  }, [menus, selectedMenuId]);

  const selectedMenu = menus.find(m => m.id === selectedMenuId);
  const categories   = useMemo(
    () => selectedMenu?.children?.filter(n => n.type === 'category') ?? [],
    [selectedMenu],
  );

  const scopedItems = useMemo(() => {
    const ids = resolveEntityIds(tree, selectedMenuId, selectedCatId);
    const products = items.filter(i => i.type === 'product');
    return ids === null ? products : products.filter(i => ids.has(i.id));
  }, [items, tree, selectedMenuId, selectedCatId]);

  const filtered = useMemo(() => {
    if (!query.trim()) return scopedItems;
    const q = query.trim().toLowerCase();
    return scopedItems.filter(i => i.title?.toLowerCase().includes(q));
  }, [scopedItems, query]);

  const isInitialLoad = (itemsLoading && !items.length) || (treeLoading && !tree.length);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {menus.length > 0 && (
        <MenusNav menus={menus} selectedMenuId={selectedMenuId} onSelect={handleMenuSelect} />
      )}

      {categories.length > 0 && (
        <CatsNav categories={categories} selectedCatId={selectedCatId} onSelect={setSelectedCatId} />
      )}

      <SearchBar value={query} onChange={setQuery} />

      <Box sx={{
        flex: 1, overflowY: 'auto', px: 2, pb: 2,
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(212,175,55,0.25)', borderRadius: 2 },
      }}>
        {isInitialLoad ? (
          <SkeletonGrid />
        ) : filtered.length === 0 ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 8 }}>
            <Typography variant="body2" color="text.disabled">
              {query ? 'Нічого не знайдено' : 'Продукти відсутні'}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ opacity: (itemsLoading && items.length > 0) ? 0.6 : 1, transition: 'opacity 0.2s' }}>
            <Grid container spacing={{ xs: 1.5, sm: 2 }}>
              {filtered.map(product => (
                <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <ProductCard
                    product={product}
                    selected={!!selection[product.id]}
                    entry={selection[product.id]}
                    onAdd={handleAdd}
                    onRemove={onRemove}
                    onUpdateQuantity={onUpdateQuantity}
                    onUpdateNotes={onUpdateNotes}
                    autoFocusQty={product.id === justAddedId}
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Box>

    </Box>
  );
}

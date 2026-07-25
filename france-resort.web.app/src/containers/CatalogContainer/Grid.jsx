import { useState } from 'react';
import {
  Box, Button, Grid, IconButton, Menu, MenuItem,
  Skeleton, Typography, Divider,
} from '@mui/material';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';
import DeleteOutlineIcon       from '@mui/icons-material/DeleteOutlined';
import RoomOutlinedIcon        from '@mui/icons-material/RoomOutlined';
import PlaylistAddCheckIcon    from '@mui/icons-material/PlaylistAddCheck';
import ListCard from '../../components/ListCard';
import { TYPE_LABELS, DOMAIN_LABELS } from './config.js';

const CARD_COLOR = '#d4af37';

// ─── Card props builder ───────────────────────────────────────────────────────

function toCardProps(resource, locations) {
  const locationDetails = locations.map(loc => ({
    icon: <RoomOutlinedIcon />,
    text: loc.categoryLabel
      ? `${loc.menuLabel} › ${loc.categoryLabel}`
      : loc.menuLabel,
  }));

  const isRestaurantProduct = resource.context === 'restaurant' && resource.type === 'product';

  if (isRestaurantProduct) {
    const price    = resource.facets?.price;
    const weight   = resource.attributes?.weight;
    const currency = resource.metadata?.currency ?? 'UAH';

    const locationTags = locations.map(loc =>
      loc.categoryLabel ? `${loc.menuLabel} › ${loc.categoryLabel}` : loc.menuLabel,
    );

    return {
      title:          resource.title || '—',
      primaryStat:    price != null ? `${price} ${currency}` : undefined,
      secondaryStat:  weight != null ? `${weight} г` : undefined,
      indicatorColor: CARD_COLOR,
      details:        resource.subtitle ? [{ text: resource.subtitle }] : [],
      tags:           locationTags,
    };
  }

  return {
    overline:       `${DOMAIN_LABELS[resource.context] ?? resource.context} · ${TYPE_LABELS[resource.type] ?? resource.type}`,
    title:          resource.title || '—',
    secondaryStat:  resource.subtitle,
    indicatorColor: CARD_COLOR,
    tags:           resource.tags,
    details:        locationDetails,
  };
}

// ─── Placement menu (single card) ────────────────────────────────────────────

function PlacementButton({ entityId, tree, onAdd, onRemove }) {
  const [anchor, setAnchor] = useState(null);

  const menus = tree.filter(n => n.type === 'menu');

  const placedMap = new Map();
  for (const menu of menus) {
    for (const child of (menu.children ?? [])) {
      if (child.type === 'product' && child.entityId === entityId) {
        placedMap.set(menu.id, child.id);
      } else if (child.type === 'category') {
        for (const prod of (child.children ?? [])) {
          if (prod.type === 'product' && prod.entityId === entityId) {
            placedMap.set(child.id, prod.id);
          }
        }
      }
    }
  }

  const handleAdd = async (parentId) => {
    setAnchor(null);
    await onAdd(entityId, parentId);
  };

  const handleRemove = async (e, productNodeId) => {
    e.stopPropagation();
    await onRemove(productNodeId);
  };

  return (
    <>
      <Box
        component="span"
        onClick={e => { e.stopPropagation(); setAnchor(e.currentTarget); }}
        sx={{
          display: 'inline-flex', alignItems: 'center', cursor: 'pointer',
          color: placedMap.size > 0 ? '#64b5f6' : 'text.disabled',
          borderRadius: 1, p: '2px',
          transition: 'color 0.15s',
          '&:hover': { color: 'primary.main' },
        }}
      >
        <BookmarkAddOutlinedIcon sx={{ fontSize: 15 }} />
      </Box>

      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        onClick={e => e.stopPropagation()}
        slotProps={{
          paper: {
            sx: {
              minWidth: 200, maxWidth: 300, maxHeight: 360,
              bgcolor: 'background.paper',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            },
          },
        }}
      >
        {!menus.length && (
          <MenuItem disabled sx={{ fontSize: '0.8rem' }}>Немає меню у дереві</MenuItem>
        )}
        {menus.map((menu, mi) => {
          const cats   = (menu.children ?? []).filter(c => c.type === 'category');
          const isFlat = !cats.length;
          return [
            mi > 0 && <Divider key={`div-${menu.id}`} sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.06)' }} />,
            <Typography key={`lbl-${menu.id}`}
              sx={{ px: 2, pt: 0.75, pb: 0.25, fontSize: '0.65rem', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase', color: '#d4af37', opacity: 0.8 }}>
              {menu.label || '—'}
            </Typography>,
            isFlat && (() => {
              const productNodeId = placedMap.get(menu.id);
              const placed = productNodeId !== undefined;
              return (
                <MenuItem key={`flat-${menu.id}`}
                  onClick={placed ? undefined : () => handleAdd(menu.id)}
                  disableRipple={placed}
                  sx={{
                    fontSize: '0.8rem', py: 0.5, px: 2, display: 'flex', alignItems: 'center', gap: 0.75,
                    color: placed ? '#64b5f6' : 'text.secondary', fontWeight: placed ? 600 : 400,
                    fontStyle: placed ? 'normal' : 'italic',
                    cursor: placed ? 'default' : 'pointer',
                    '&:hover': placed ? { bgcolor: 'transparent' } : {},
                  }}>
                  {placed && <RoomOutlinedIcon sx={{ fontSize: 13, color: '#64b5f6', flexShrink: 0 }} />}
                  <Box component="span" sx={{ flex: 1 }}>{placed ? 'Додано напряму' : 'Додати напряму до меню'}</Box>
                  {placed && (
                    <IconButton size="small" onClick={e => handleRemove(e, productNodeId)}
                      sx={{ p: 0.3, color: 'text.disabled', '&:hover': { color: 'error.light' } }}>
                      <DeleteOutlineIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  )}
                </MenuItem>
              );
            })(),
            ...(!isFlat ? cats.map(cat => {
              const productNodeId = placedMap.get(cat.id);
              const placed = productNodeId !== undefined;
              return (
                <MenuItem key={cat.id}
                  onClick={placed ? undefined : () => handleAdd(cat.id)}
                  disableRipple={placed}
                  sx={{
                    fontSize: '0.8rem', py: 0.5, px: 2, display: 'flex', alignItems: 'center', gap: 0.75,
                    color: placed ? '#64b5f6' : 'text.primary', fontWeight: placed ? 600 : 400,
                    cursor: placed ? 'default' : 'pointer',
                    '&:hover': placed ? { bgcolor: 'transparent' } : {},
                  }}>
                  {placed && <RoomOutlinedIcon sx={{ fontSize: 13, color: '#64b5f6', flexShrink: 0 }} />}
                  <Box component="span" sx={{ flex: 1 }}>{cat.label || '—'}</Box>
                  {placed && (
                    <IconButton size="small" onClick={e => handleRemove(e, productNodeId)}
                      sx={{ p: 0.3, color: 'text.disabled', '&:hover': { color: 'error.light' } }}>
                      <DeleteOutlineIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  )}
                </MenuItem>
              );
            }) : []),
          ];
        })}
      </Menu>
    </>
  );
}

// ─── Bulk placement menu ──────────────────────────────────────────────────────

function BulkPlacementButton({ tree, onBulkAdd, selectedIds }) {
  const [anchor, setAnchor] = useState(null);
  const menus = tree.filter(n => n.type === 'menu');

  const handleAdd = async (parentId) => {
    setAnchor(null);
    await onBulkAdd([...selectedIds], parentId);
  };

  return (
    <>
      <Button
        size="small"
        startIcon={<BookmarkAddOutlinedIcon sx={{ fontSize: 15 }} />}
        onClick={e => setAnchor(e.currentTarget)}
        variant="outlined"
        sx={{
          fontSize: '0.75rem', py: 0.4, px: 1.25, borderRadius: '8px',
          borderColor: 'rgba(212,175,55,0.35)', color: '#d4af37',
          '&:hover': { borderColor: '#d4af37', bgcolor: 'rgba(212,175,55,0.06)' },
        }}
      >
        Розмістити
      </Button>

      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        slotProps={{
          paper: {
            sx: {
              minWidth: 200, maxWidth: 280, maxHeight: 360,
              bgcolor: 'background.paper',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
            },
          },
        }}
      >
        {!menus.length && (
          <MenuItem disabled sx={{ fontSize: '0.8rem' }}>Немає меню у дереві</MenuItem>
        )}
        {menus.map((menu, mi) => {
          const cats   = (menu.children ?? []).filter(c => c.type === 'category');
          const isFlat = !cats.length;
          return [
            mi > 0 && <Divider key={`div-${menu.id}`} sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.06)' }} />,
            <Typography key={`lbl-${menu.id}`}
              sx={{ px: 2, pt: 0.75, pb: 0.25, fontSize: '0.65rem', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase', color: '#d4af37', opacity: 0.8 }}>
              {menu.label || '—'}
            </Typography>,
            isFlat && (
              <MenuItem key={`flat-${menu.id}`} onClick={() => handleAdd(menu.id)}
                sx={{ fontSize: '0.8rem', py: 0.5, px: 2, fontStyle: 'italic', color: 'text.secondary' }}>
                Напряму до меню
              </MenuItem>
            ),
            ...(!isFlat ? cats.map(cat => (
              <MenuItem key={cat.id} onClick={() => handleAdd(cat.id)}
                sx={{ fontSize: '0.8rem', py: 0.5, px: 2 }}>
                {cat.label || '—'}
              </MenuItem>
            )) : []),
          ];
        })}
      </Menu>
    </>
  );
}

// ─── CatalogCard ──────────────────────────────────────────────────────────────

function CatalogCard({ item, onClick, v3Info, selected, onToggleSelect }) {
  const locations = v3Info?.entityLocationMap?.[item.id] ?? [];
  const cardProps = toCardProps(item, locations);

  const actionButton = v3Info ? (
    <PlacementButton
      entityId={item.id}
      tree={v3Info.tree ?? []}
      onAdd={v3Info.onAdd}
      onRemove={v3Info.onRemove}
    />
  ) : null;

  return (
    <ListCard
      {...cardProps}
      actionButton={actionButton}
      onClick={onClick}
      selected={v3Info ? selected : undefined}
      onSelect={v3Info ? () => onToggleSelect(item.id) : undefined}
    />
  );
}

// ─── Bulk bar ─────────────────────────────────────────────────────────────────

function BulkBar({ count, allCount, onSelectAll, onClearSelection, tree, selectedIds, onBulkAdd }) {
  return (
    <Box
      sx={{
        display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap',
        px: 2, py: 1, mb: 1.5,
        bgcolor: 'rgba(100,181,246,0.06)',
        border: '1px solid rgba(100,181,246,0.2)',
        borderRadius: '10px',
      }}
    >
      <Typography sx={{ fontSize: '0.8rem', color: '#64b5f6', fontWeight: 600 }}>
        Обрано {count} з {allCount}
      </Typography>

      <Button
        size="small"
        onClick={count === allCount ? onClearSelection : onSelectAll}
        sx={{ fontSize: '0.72rem', py: 0.3, px: 1, borderRadius: '6px', color: 'text.secondary' }}
      >
        {count === allCount ? 'Зняти всі' : 'Обрати всі'}
      </Button>

      <BulkPlacementButton tree={tree} onBulkAdd={onBulkAdd} selectedIds={selectedIds} />

      <Button
        size="small"
        onClick={onClearSelection}
        sx={{ fontSize: '0.72rem', py: 0.3, px: 1, borderRadius: '6px', color: 'text.disabled', ml: 'auto' }}
      >
        Скасувати
      </Button>
    </Box>
  );
}

// ─── CatalogGrid ──────────────────────────────────────────────────────────────

export default function CatalogGrid({ items = [], loading = false, onItemClick, v3Info = null }) {
  const [selectedIds, setSelectedIds] = useState(/** @type {Set<string>} */ (new Set()));

  // "Поза меню" — show only items with no V3 placement.
  // All other scope filtering is already done client-side in CatalogPage.
  const displayItems = v3Info?.showOnlyOutsideMenu
    ? items.filter(item => !v3Info.entityLocationMap?.[item.id]?.length)
    : items;

  const toggleSelect  = (id) => setSelectedIds(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  const selectAll      = () => setSelectedIds(new Set(displayItems.map(i => i.id)));
  const clearSelection = () => setSelectedIds(new Set());

  const handleBulkAdd = async (entityIds, parentId) => {
    clearSelection();
    await v3Info.onBulkAdd(entityIds, parentId);
  };

  // ── Initial load (no items yet) — show skeletons ──────────────────────────
  const isInitialLoad = loading && displayItems.length === 0;

  if (isInitialLoad) {
    return (
      <Grid container spacing={{ xs: 2, md: 3 }}>
        {[0, 1, 2, 3, 4, 5].map(i => (
          <Grid key={i} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Skeleton
              variant="rounded"
              height={120}
              sx={{ bgcolor: 'rgba(255,255,255,0.04)', borderRadius: '16px' }}
            />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (!loading && displayItems.length === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 10 }}>
        <Typography variant="body2" color="text.disabled">Нічого не знайдено</Typography>
      </Box>
    );
  }

  return (
    // When re-fetching stale data, dim content subtly instead of replacing with skeletons
    <Box sx={{ opacity: loading ? 0.55 : 1, transition: 'opacity 0.2s ease' }}>
      {v3Info && selectedIds.size > 0 && (
        <BulkBar
          count={selectedIds.size}
          allCount={displayItems.length}
          onSelectAll={selectAll}
          onClearSelection={clearSelection}
          tree={v3Info.tree ?? []}
          selectedIds={selectedIds}
          onBulkAdd={handleBulkAdd}
        />
      )}

      {v3Info && selectedIds.size === 0 && displayItems.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1, opacity: 0.4 }}>
          <PlaylistAddCheckIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
          <Typography sx={{ fontSize: '0.68rem', color: 'text.disabled' }}>
            Позначте картки для масового розміщення
          </Typography>
        </Box>
      )}

      <Grid container spacing={{ xs: 2, md: 3 }}>
        {displayItems.map(item => (
          <Grid key={item.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <CatalogCard
              item={item}
              onClick={onItemClick ? () => onItemClick(item) : undefined}
              v3Info={v3Info}
              selected={selectedIds.has(item.id)}
              onToggleSelect={toggleSelect}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

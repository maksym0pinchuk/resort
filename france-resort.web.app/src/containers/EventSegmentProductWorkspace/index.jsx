import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import {
  Box, Drawer, IconButton, Skeleton, Typography, useMediaQuery, useTheme,
} from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';

import WorkspacePageHeader from '../../components/WorkspacePageHeader';

import { eventBookingFacade }        from '../../singletons.js';
import { useProductSelection }       from './useProductSelection.js';
import CatalogPanel                  from './CatalogPanel.jsx';
import SelectionPanel                from './SelectionPanel.jsx';

const PANEL_WIDTH = 320;

// ─── Loading skeleton ─────────────────────────────────────────────────────────

const skBg     = { bgcolor: 'rgba(255,255,255,0.06)' };
const skBgDim  = { bgcolor: 'rgba(255,255,255,0.04)' };

function LoadingSkeleton() {
  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      height: { xs: 'calc(100vh - 16px)', sm: 'calc(100vh - 48px)', md: 'calc(100vh - 64px)' },
      maxWidth: 1200, mx: 'auto', width: '100%',
    }}>

      {/* Header bar */}
      <Box sx={{ px: 2, py: 1.25, borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
        <Skeleton variant="text" width={340} height={18} sx={skBg} />
      </Box>

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Catalog column */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>

          {/* Menu tabs */}
          <Box sx={{ display: 'flex', gap: 2, px: 2, py: 1.25, borderBottom: '1px solid rgba(255,255,255,0.06)', flexShrink: 0 }}>
            {[80, 110, 70, 95].map((w, i) => (
              <Skeleton key={i} variant="text" width={w} height={22} sx={skBg} />
            ))}
          </Box>

          {/* Category chips */}
          <Box sx={{ display: 'flex', gap: 1, px: 2, py: 1, borderBottom: '1px solid rgba(255,255,255,0.04)', flexShrink: 0 }}>
            {[64, 88, 52, 76, 60].map((w, i) => (
              <Skeleton key={i} variant="rounded" width={w} height={26} sx={{ ...skBgDim, borderRadius: '8px' }} />
            ))}
          </Box>

          {/* Search bar */}
          <Box sx={{ mx: 2, my: 1.25, flexShrink: 0 }}>
            <Skeleton variant="rounded" height={38} sx={{ ...skBgDim, borderRadius: '10px' }} />
          </Box>

          {/* Product grid */}
          <Box sx={{ flex: 1, px: 2, pb: 2, overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {[0, 1, 2, 3, 4, 5].map(i => (
                <Box key={i} sx={{ flex: '1 1 calc(33% - 16px)', minWidth: 160 }}>
                  <Skeleton variant="rounded" height={90} sx={{ ...skBgDim, borderRadius: '14px' }} />
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Selection panel */}
        <Box sx={{
          width: PANEL_WIDTH, flexShrink: 0,
          borderLeft: '1px solid rgba(255,255,255,0.07)',
          display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 1.5, p: 2,
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Skeleton variant="text" width={110} height={22} sx={skBg} />
            <Skeleton variant="text" width={60} height={22} sx={skBg} />
          </Box>
          <Skeleton variant="rounded" height={1} sx={{ bgcolor: 'rgba(255,255,255,0.07)' }} />
          {[0, 1, 2].map(i => (
            <Skeleton key={i} variant="rounded" height={58} sx={{ ...skBgDim, borderRadius: '10px' }} />
          ))}
        </Box>

      </Box>
    </Box>
  );
}

// ─── Loaded body — selection initialised only after ctx is available ──────────
//
// Splitting into a separate component prevents useProductSelection from
// initialising with an empty items list while ctx is still loading.

function WorkspaceBody({ ctx }) {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [cartOpen, setCartOpen] = useState(false);

  const {
    selection,
    add,
    updateQuantity,
    updateNotes,
    remove,
    totalPrice,
    totalItems,
  } = useProductSelection({
    eventId:      ctx.eventId,
    segmentId:    ctx.segmentId,
    initialItems: ctx.items,
  });

  const selectionPanel = (
    <SelectionPanel
      selection={selection}
      totalPrice={totalPrice}
      totalItems={totalItems}
      onUpdateQuantity={updateQuantity}
      onRemove={remove}
    />
  );

  const cartAction = isMobile ? (
    <IconButton size="small" onClick={() => setCartOpen(true)}
      sx={{ color: 'text.secondary', position: 'relative' }}>
      <ShoppingCartOutlinedIcon sx={{ fontSize: 20 }} />
      {totalItems > 0 && (
        <Box sx={{
          position: 'absolute', top: 2, right: 2,
          width: 10, height: 10, borderRadius: '50%', bgcolor: '#64b5f6',
        }} />
      )}
    </IconButton>
  ) : undefined;

  return (
    <Box sx={{
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      height: { xs: 'calc(100vh - 16px)', sm: 'calc(100vh - 48px)', md: 'calc(100vh - 64px)' },
      maxWidth: 1200, mx: 'auto', width: '100%',
    }}>
      <WorkspacePageHeader
        crumbs={[
          { label: ctx.eventTitle   || null, url: `/workspace/event/order/${ctx.eventId}` },
          { label: ctx.segmentTitle || null, url: `/workspace/event/segment/${ctx.segmentId}` },
        ]}
        currentLabel="Замовлення продуктів"
        actions={cartAction}
      />

      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Box sx={{ flex: 1, overflow: 'hidden', minWidth: 0 }}>
          <CatalogPanel
            selection={selection}
            onAdd={add}
            onRemove={remove}
            onUpdateQuantity={updateQuantity}
            onUpdateNotes={updateNotes}
          />
        </Box>

        {!isMobile && (
          <Box sx={{
            width: PANEL_WIDTH, flexShrink: 0,
            borderLeft: '1px solid rgba(255,255,255,0.07)',
            overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0,
            p: 2,
          }}>
            {selectionPanel}
          </Box>
        )}
      </Box>

      {isMobile && (
        <Drawer
          anchor="bottom"
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          PaperProps={{
            sx: {
              borderRadius: '16px 16px 0 0', maxHeight: '75vh',
              bgcolor: 'background.paper', px: 2, pt: 2, pb: 3,
              overflow: 'hidden', display: 'flex', flexDirection: 'column',
            },
          }}
        >
          <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.2)', mx: 'auto', mb: 2, flexShrink: 0 }} />
          {selectionPanel}
        </Drawer>
      )}
    </Box>
  );
}

// ─── Entry point (item-based) ─────────────────────────────────────────────────

/**
 * Route: /workspace/event/product/:id  (id = itemId)
 * Opened from a per-item navigation link in the segment workspace.
 */
export default function EventSegmentProductWorkspace() {
  const { id } = useParams();
  return <ProductWorkspaceLoader queryParams={{ itemId: id }} />;
}

// ─── Entry point (segment-based) ─────────────────────────────────────────────

/**
 * Route: /workspace/event/product-order/:id  (id = segmentId)
 * Opened directly from the "Замовлення продуктів" button in the segment workspace.
 */
export function EventSegmentProductOrderWorkspace() {
  const { id } = useParams();
  return <ProductWorkspaceLoader queryParams={{ segmentId: id }} />;
}

// ─── Shared loader ────────────────────────────────────────────────────────────

function ProductWorkspaceLoader({ queryParams }) {
  const [ctx,     setCtx]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    let cancelled = false;
    setCtx(null);
    setLoading(true);
    setError(null);

    eventBookingFacade.startBooking(queryParams)
      .then(() => eventBookingFacade.getProductWorkspaceView(queryParams))
      .then(data  => { if (!cancelled) { setCtx(data);          setLoading(false); } })
      .catch(err  => { if (!cancelled) { setError(err.message); setLoading(false); } });

    return () => { cancelled = true; };
  }, [JSON.stringify(queryParams)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <LoadingSkeleton />;

  if (error) {
    return (
      <Box sx={{ p: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return <WorkspaceBody ctx={ctx} />;
}

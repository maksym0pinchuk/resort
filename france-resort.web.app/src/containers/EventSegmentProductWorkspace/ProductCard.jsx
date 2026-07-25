import { useEffect, useRef, useState } from 'react';
import { Box, IconButton, InputBase, Typography } from '@mui/material';
import AddIcon           from '@mui/icons-material/Add';
import RemoveIcon        from '@mui/icons-material/Remove';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import CheckIcon         from '@mui/icons-material/Check';

// ─── Card shell ───────────────────────────────────────────────────────────────

function CardShell({ selected, onClick, children }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        borderRadius:  '14px',
        border:        selected
          ? '1px solid rgba(100,181,246,0.45)'
          : '1px solid rgba(255,255,255,0.07)',
        bgcolor:       selected
          ? 'rgba(100,181,246,0.05)'
          : 'rgba(255,255,255,0.03)',
        overflow:      'hidden',
        cursor:        onClick ? 'pointer' : 'default',
        transition:    'border-color 0.15s, background-color 0.15s',
        '&:hover':     !selected ? { borderColor: 'rgba(255,255,255,0.16)', bgcolor: 'rgba(255,255,255,0.05)' } : {},
        display:       'flex',
        flexDirection: 'column',
        minHeight:     88,
      }}
    >
      {children}
    </Box>
  );
}

// ─── Weight formatter ─────────────────────────────────────────────────────────

function formatWeight(weight, subtype) {
  if (!weight) return null;
  const unit = subtype === 'drink' ? ' мл' : ' г';
  return `${weight}${unit}`;
}

// ─── Weight + price meta line ─────────────────────────────────────────────────

function MetaLine({ weight, price }) {
  const hasWeight = !!weight;
  const hasPrice  = price > 0;
  if (!hasWeight && !hasPrice) return null;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.35 }}>
      {hasWeight && (
        <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', lineHeight: 1 }}>
          {weight}
        </Typography>
      )}
      {hasWeight && hasPrice && (
        <Typography sx={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.15)', lineHeight: 1 }}>·</Typography>
      )}
      {hasPrice && (
        <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#d4af37', lineHeight: 1 }}>
          {price} ₴
        </Typography>
      )}
    </Box>
  );
}

// ─── Quantity stepper with editable input ─────────────────────────────────────

function QuantityStepper({ quantity, onIncrease, onDecrease, onChange, focusOnMount }) {
  const [localQty, setLocalQty] = useState(String(quantity));
  const inputRef = useRef(null);

  useEffect(() => { setLocalQty(String(quantity)); }, [quantity]);

  useEffect(() => {
    if (focusOnMount && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = () => {
    const parsed = parseInt(localQty, 10);
    if (!isNaN(parsed) && parsed >= 1) onChange(parsed);
    else setLocalQty(String(quantity));
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
      <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDecrease(); }}
        sx={{ width: 24, height: 24, p: 0, borderRadius: '6px',
          color: quantity <= 1 ? 'text.disabled' : 'text.secondary',
          '&:hover': { color: 'primary.main', bgcolor: 'rgba(100,181,246,0.08)' } }}>
        <RemoveIcon sx={{ fontSize: 14 }} />
      </IconButton>

      <InputBase
        inputRef={inputRef}
        value={localQty}
        onChange={(e) => setLocalQty(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter')  { e.preventDefault(); commit(); inputRef.current?.blur(); }
          if (e.key === 'Escape') { setLocalQty(String(quantity)); inputRef.current?.blur(); }
          e.stopPropagation();
        }}
        onClick={(e) => e.stopPropagation()}
        slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*' } }}
        sx={{
          width: 38,
          bgcolor: 'rgba(255,255,255,0.06)',
          borderRadius: '6px',
          '& input': { textAlign: 'center', p: '2px 0', fontSize: '0.88rem', fontWeight: 700, color: 'text.primary' },
        }}
      />

      <IconButton size="small" onClick={(e) => { e.stopPropagation(); onIncrease(); }}
        sx={{ width: 24, height: 24, p: 0, borderRadius: '6px',
          color: 'text.secondary',
          '&:hover': { color: 'primary.main', bgcolor: 'rgba(100,181,246,0.08)' } }}>
        <AddIcon sx={{ fontSize: 14 }} />
      </IconButton>
    </Box>
  );
}

// ─── ProductCard ──────────────────────────────────────────────────────────────

/**
 * Two states, each with two IA zones:
 *
 *   DEFAULT  (identification + add action)
 *     Zone 1 — Identification: subtype · name · weight
 *     Zone 2 — Action:         unit price + add button
 *
 *   SELECTED (identification + order management)
 *     Zone 1 — Identification: subtype · name · weight · unit price
 *     Zone 2 — Order:          qty stepper · total price · delete · notes
 */
export default function ProductCard({
  product,
  selected,
  entry,
  onAdd,
  onRemove,
  onUpdateQuantity,
  onUpdateNotes,
  autoFocusQty = false,
}) {
  const [showNotes, setShowNotes] = useState(false);

  const price   = product.facets?.price      ?? 0;
  const subtype = product.facets?.subtype    ?? null;
  const weight  = formatWeight(product.attributes?.weight ?? null, subtype);

  // ── DEFAULT ────────────────────────────────────────────────────────────────
  if (!selected) {
    return (
      <CardShell onClick={() => onAdd(product)}>

        {/* Zone 1 — Identification */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.4, p: '12px 14px 10px' }}>
          <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, lineHeight: 1.3 }}>
            {product.title || '—'}
          </Typography>
          {weight && (
            <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', lineHeight: 1 }}>
              {weight}
            </Typography>
          )}
        </Box>

        {/* Zone 2 — Action */}
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          px: '14px', py: '8px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          bgcolor: 'rgba(255,255,255,0.015)',
        }}>
          <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: '#d4af37' }}>
            {price > 0 ? `${price} ₴` : '—'}
          </Typography>
          <Box sx={{
            width: 26, height: 26, borderRadius: '7px',
            border: '1.5px solid rgba(255,255,255,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'text.disabled',
            transition: 'border-color 0.15s, color 0.15s, background-color 0.15s',
            '&:hover': { borderColor: '#64b5f6', color: '#64b5f6', bgcolor: 'rgba(100,181,246,0.08)' },
          }}>
            <AddIcon sx={{ fontSize: 15 }} />
          </Box>
        </Box>

      </CardShell>
    );
  }

  // ── SELECTED ───────────────────────────────────────────────────────────────
  const qty        = entry?.quantity  ?? 1;
  const unitPrice  = entry?.unitPrice ?? 0;
  const totalPrice = unitPrice * qty;

  return (
    <CardShell selected>

      {/* Zone 1 — Identification */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4, p: '12px 14px 10px' }}>
        <Typography noWrap sx={{ fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.3 }}>
          {product.title || '—'}
        </Typography>
        <MetaLine weight={weight} price={unitPrice} />
      </Box>

      {/* Zone 2 — Booking */}
      <Box sx={{
        px: '14px', pt: '8px', pb: '10px',
        borderTop: '1px solid rgba(100,181,246,0.12)',
        bgcolor: 'rgba(100,181,246,0.04)',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <QuantityStepper
            quantity={qty}
            onIncrease={() => onUpdateQuantity(product.id, qty + 1)}
            onDecrease={() => onUpdateQuantity(product.id, Math.max(1, qty - 1))}
            onChange={(v) => onUpdateQuantity(product.id, v)}
            focusOnMount={autoFocusQty}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#64b5f6' }}>
              {totalPrice > 0 ? `${totalPrice} ₴` : '—'}
            </Typography>
            <IconButton size="small"
              onClick={(e) => { e.stopPropagation(); onRemove(product.id); }}
              sx={{ p: 0.3, color: 'text.disabled', '&:hover': { color: 'error.light' } }}>
              <DeleteOutlineIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Box>
        </Box>

        {/* Notes */}
        {!showNotes ? (
          <Typography
            onClick={(e) => { e.stopPropagation(); setShowNotes(true); }}
            sx={{
              fontSize: '0.67rem', mt: 0.75,
              color: entry?.notes ? 'text.secondary' : 'rgba(255,255,255,0.2)',
              cursor: 'pointer',
              '&:hover': { color: 'text.disabled' },
            }}
          >
            {entry?.notes || '+ коментар'}
          </Typography>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mt: 0.75 }}>
            <InputBase
              value={entry?.notes ?? ''}
              onChange={(e) => onUpdateNotes(product.id, e.target.value)}
              onBlur={() => setShowNotes(false)}
              onClick={(e) => e.stopPropagation()}
              placeholder="Коментар…"
              multiline maxRows={2} autoFocus
              sx={{
                flex: 1, fontSize: '0.72rem', color: 'text.secondary', lineHeight: 1.4,
                '& .MuiInputBase-input': { p: 0, '&::placeholder': { color: 'text.disabled', opacity: 1 } },
              }}
            />
            <IconButton size="small"
              onClick={(e) => { e.stopPropagation(); setShowNotes(false); }}
              sx={{ p: 0.2, color: 'text.disabled', flexShrink: 0 }}>
              <CheckIcon sx={{ fontSize: 13 }} />
            </IconButton>
          </Box>
        )}
      </Box>

    </CardShell>
  );
}


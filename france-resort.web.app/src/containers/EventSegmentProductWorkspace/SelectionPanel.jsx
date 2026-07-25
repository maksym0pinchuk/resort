import { useEffect, useRef, useState } from 'react';
import { Box, Divider, IconButton, InputBase, Typography } from '@mui/material';
import AddIcon               from '@mui/icons-material/Add';
import RemoveIcon            from '@mui/icons-material/Remove';
import DeleteOutlineIcon     from '@mui/icons-material/DeleteOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';

// ─── Weight formatter ─────────────────────────────────────────────────────────

function formatWeight(weight, subtype) {
  if (!weight) return null;
  const unit = subtype === 'drink' ? ' мл' : ' г';
  return `${weight}${unit}`;
}

// ─── Editable quantity input ──────────────────────────────────────────────────

function QtyInput({ quantity, onChange }) {
  const [local, setLocal] = useState(String(quantity));
  const inputRef = useRef(null);

  useEffect(() => { setLocal(String(quantity)); }, [quantity]);

  const commit = () => {
    const parsed = parseInt(local, 10);
    if (!isNaN(parsed) && parsed >= 1) onChange(parsed);
    else setLocal(String(quantity));
  };

  return (
    <InputBase
      inputRef={inputRef}
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter')  { e.preventDefault(); commit(); inputRef.current?.blur(); }
        if (e.key === 'Escape') { setLocal(String(quantity)); inputRef.current?.blur(); }
      }}
      slotProps={{ htmlInput: { inputMode: 'numeric', pattern: '[0-9]*' } }}
      sx={{
        width: 34,
        bgcolor: 'rgba(255,255,255,0.06)',
        borderRadius: '6px',
        '& input': {
          textAlign: 'center', p: '2px 0',
          fontSize: '0.82rem', fontWeight: 700, color: 'text.primary',
        },
      }}
    />
  );
}

// ─── Selection item row ───────────────────────────────────────────────────────

function SelectionItemRow({ entry, onUpdateQuantity, onRemove, isFirst }) {
  const { productId, offerSnapshot, quantity, notes, unitPrice } = entry;

  const name       = offerSnapshot?.name  ?? 'Продукт';
  const weight     = formatWeight(offerSnapshot?.weight ?? null, offerSnapshot?.type ?? null);
  const totalPrice = unitPrice * quantity;

  return (
    <Box sx={{
      display: 'flex', alignItems: 'flex-start', gap: 1.5,
      py: 1.25,
      borderTop: isFirst ? 'none' : '1px solid rgba(255,255,255,0.05)',
    }}>

      {/* ── Zone 1: Identification ─────────────────────────────────────── */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography noWrap sx={{ fontSize: '0.84rem', fontWeight: 600, lineHeight: 1.3 }}>
          {name}
        </Typography>

        {(weight || unitPrice > 0) && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.3 }}>
            {weight && (
              <Typography sx={{ fontSize: '0.7rem', color: 'text.disabled', lineHeight: 1 }}>
                {weight}
              </Typography>
            )}
            {weight && unitPrice > 0 && (
              <Typography sx={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.15)', lineHeight: 1 }}>·</Typography>
            )}
            {unitPrice > 0 && (
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: '#d4af37', lineHeight: 1 }}>
                {unitPrice} ₴
              </Typography>
            )}
          </Box>
        )}

        {notes && (
          <Typography noWrap sx={{ fontSize: '0.67rem', color: 'text.disabled', lineHeight: 1.4, mt: 0.35 }}>
            {notes}
          </Typography>
        )}
      </Box>

      {/* ── Zone 2: Booking + controls ───────────────────────────────────── */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5, flexShrink: 0 }}>

        {/* Qty stepper */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <IconButton size="small"
            onClick={() => onUpdateQuantity(productId, Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            sx={{ width: 22, height: 22, p: 0, borderRadius: '6px',
              color: quantity <= 1 ? 'text.disabled' : 'text.secondary',
              '&:hover': { color: 'primary.main', bgcolor: 'rgba(100,181,246,0.08)' } }}>
            <RemoveIcon sx={{ fontSize: 13 }} />
          </IconButton>

          <QtyInput quantity={quantity} onChange={(v) => onUpdateQuantity(productId, v)} />

          <IconButton size="small"
            onClick={() => onUpdateQuantity(productId, quantity + 1)}
            sx={{ width: 22, height: 22, p: 0, borderRadius: '6px',
              color: 'text.secondary',
              '&:hover': { color: 'primary.main', bgcolor: 'rgba(100,181,246,0.08)' } }}>
            <AddIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Box>

        {/* Total + delete */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#64b5f6' }}>
            {totalPrice > 0 ? `${totalPrice} ₴` : '—'}
          </Typography>
          <IconButton size="small" onClick={() => onRemove(productId)}
            sx={{ p: 0.25, color: 'text.disabled', '&:hover': { color: 'error.light' } }}>
            <DeleteOutlineIcon sx={{ fontSize: 14 }} />
          </IconButton>
        </Box>

      </Box>
    </Box>
  );
}

// ─── SelectionPanel ───────────────────────────────────────────────────────────

/**
 * Booking summary panel.
 *
 * Each row follows the same IA as ProductCard:
 *   Zone 1 (left)  — Identification: name · weight · unit price · notes
 *   Zone 2 (right) — Order: qty stepper · total price · delete
 */
export default function SelectionPanel({
  selection,
  totalPrice,
  totalItems,
  onUpdateQuantity,
  onRemove,
}) {
  const entries = Object.values(selection);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, overflow: 'hidden' }}>

      {/* Header + total */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75, flexShrink: 0 }}>
        <ShoppingCartOutlinedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
        <Typography sx={{ fontSize: '0.88rem', fontWeight: 700 }}>Замовлення</Typography>
        {totalItems > 0 && (
          <Box sx={{
            px: 0.9, py: 0.2,
            borderRadius: '20px',
            bgcolor: 'rgba(100,181,246,0.1)',
            border: '1px solid rgba(100,181,246,0.2)',
          }}>
            <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, color: '#64b5f6' }}>
              {totalItems}
            </Typography>
          </Box>
        )}
        {totalItems > 0 && (
          <Typography sx={{ ml: 'auto', fontSize: '1rem', fontWeight: 700, color: '#d4af37' }}>
            {totalPrice} ₴
          </Typography>
        )}
      </Box>

      {totalItems > 0 && (
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.07)', mb: 0.5, flexShrink: 0 }} />
      )}

      {/* Items */}
      <Box sx={{
        flex: 1, overflowY: 'auto', minHeight: 0,
        '&::-webkit-scrollbar': { width: 4 },
        '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(212,175,55,0.25)', borderRadius: 2 },
      }}>
        {entries.length === 0 ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 6 }}>
            <Typography sx={{ fontSize: '0.8rem', color: 'text.disabled', textAlign: 'center' }}>
              Оберіть продукти<br />зі списку зліва
            </Typography>
          </Box>
        ) : entries.map((entry, i) => (
          <SelectionItemRow
            key={entry.productId}
            entry={entry}
            isFirst={i === 0}
            onUpdateQuantity={onUpdateQuantity}
            onRemove={onRemove}
          />
        ))}
      </Box>

    </Box>
  );
}


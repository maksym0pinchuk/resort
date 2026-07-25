// containers/ProductOrderContainer/ProductOfferCard.jsx
import { useState, useRef } from "react";
import { Box, Paper, Typography, IconButton, Stack, InputBase } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutlined";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

const NUM = { fontVariantNumeric: "tabular-nums" };
const CATEGORY_LABELS = { FOOD: "Страва", DRINK: "Напій" };

/**
 * @param {{
 *   offer: Object,
 *   orderedItem: { itemId: string, quantity: number, unitPrice: number, totalPrice: number } | null,
 *   onSave: (offerId: string, quantity: number) => Promise<void>,
 *   onRemove: (offerId: string) => Promise<void>,
 * }} props
 */
export default function ProductOfferCard({ offer, orderedItem, onSave, onRemove }) {
  const isOrdered = !!orderedItem;
  const [mode, setMode]         = useState("view");
  const [draftQty, setDraftQty] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef(null);

  const openEditing = () => {
    setDraftQty(orderedItem?.quantity ?? 1);
    setMode("editing");
  };

  const handleInputFocus = (e) => e.target.select();

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") handleCancel();
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (draftQty <= 0) await onRemove(offer.id);
      else               await onSave(offer.id, draftQty);
      setMode("view");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => setMode("view");

  // ── Derived display values ─────────────────────────────────────────────────

  const categoryLabel  = CATEGORY_LABELS[offer.category] ?? "Продукт";
  const priceText      = offer.price > 0
    ? `${offer.price.toLocaleString("uk-UA")} ${offer.currency ?? "₴"}`
    : null;

  const measurePerItem = offer.category === "FOOD"  && offer.weightG  > 0 ? offer.weightG
                       : offer.category === "DRINK" && offer.volumeMl > 0 ? offer.volumeMl
                       : null;
  const measureUnit    = offer.category === "FOOD"  && offer.weightG  > 0 ? "г"
                       : offer.category === "DRINK" && offer.volumeMl > 0 ? "мл"
                       : null;

  const totalMeasure = measurePerItem != null && orderedItem
    ? `${(measurePerItem * orderedItem.quantity).toLocaleString("uk-UA")} ${measureUnit}`
    : null;

  const isEditing  = mode === "editing";
  const willDelete = draftQty <= 0;

  // ── Action zone bg ─────────────────────────────────────────────────────────

  const actionBg = isEditing  ? "rgba(212,175,55,0.06)"
                 : isOrdered  ? "rgba(212,175,55,0.10)"
                 : "rgba(255,255,255,0.025)";

  const actionBorder = isEditing  ? "rgba(212,175,55,0.3)"
                     : isOrdered  ? "rgba(212,175,55,0.22)"
                     : "rgba(255,255,255,0.06)";

  return (
    <Paper
      sx={{
        borderRadius: "14px",
        border: "1px solid",
        borderColor: isOrdered || isEditing ? "primary.main" : "transparent",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        transition: "border-color 0.2s, box-shadow 0.15s",
        "&:hover": !isEditing ? {
          boxShadow: isOrdered
            ? "0 0 0 1px rgba(212,175,55,0.5)"
            : "0 2px 14px rgba(0,0,0,0.2)",
        } : {},
      }}
    >
      {/* ═══ Zone 1: Product info ════════════════════════════════════════════ */}
      <Box
        onClick={!isEditing ? openEditing : undefined}
        sx={{
          px: 2,
          pt: 1.75,
          pb: 1.5,
          flex: 1,
          cursor: isEditing ? "default" : "pointer",
        }}
      >
        <Typography
          variant="overline"
          sx={{ opacity: 0.38, fontSize: "0.6rem", lineHeight: 1, display: "block" }}
        >
          {categoryLabel}
        </Typography>

        <Typography
          variant="body1"
          sx={{ fontWeight: 700, lineHeight: 1.35, mt: 0.3, mb: 1 }}
          noWrap
          title={offer.title}
        >
          {offer.title || "Без назви"}
        </Typography>

        {/* Per-unit row: price + weight */}
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "baseline" }}>
          {priceText && (
            <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700, ...NUM }}>
              {priceText}
            </Typography>
          )}
          {measurePerItem != null && (
            <Typography variant="caption" sx={{ opacity: 0.38, ...NUM }}>
              {measurePerItem} {measureUnit} / шт
            </Typography>
          )}
        </Stack>
      </Box>

      {/* ═══ Zone 2: Action bar ══════════════════════════════════════════════ */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          bgcolor: actionBg,
          borderTop: "1px solid",
          borderColor: actionBorder,
          transition: "background-color 0.2s, border-color 0.2s",
        }}
      >
        {isEditing ? (
          /* ── Editing ─────────────────────────────────────────────────── */
 <Stack direction="row" spacing={0.75} sx={{alignItems: "center"}}>            <InputBase
              inputRef={inputRef}
              type="number"
              value={draftQty}
              onChange={(e) => setDraftQty(Number(e.target.value))}
              onFocus={handleInputFocus}
              onKeyDown={handleKeyDown}
              autoFocus
              disabled={isSaving}
              slotProps={{ htmlInput: { min: 0 } }}
              endAdornment={
                <Typography variant="caption" sx={{ opacity: 0.45, mr: 0.5, whiteSpace: "nowrap" }}>
                  шт
                </Typography>
              }
              sx={{
                flex: 1,
                border: "1px solid",
                borderColor: willDelete ? "rgba(244,67,54,0.5)" : "rgba(212,175,55,0.45)",
                borderRadius: "8px",
                px: 1,
                py: 0.25,
                fontSize: "1rem",
                fontWeight: 700,
                "& input": { textAlign: "center", p: 0, MozAppearance: "textfield" },
                "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button": {
                  WebkitAppearance: "none",
                },
              }}
            />
            <IconButton
              size="small"
              onClick={handleSave}
              disabled={isSaving}
              sx={{
                color: willDelete ? "error.main" : "primary.main",
                border: "1px solid",
                borderColor: willDelete ? "rgba(244,67,54,0.4)" : "rgba(212,175,55,0.4)",
                borderRadius: "8px",
                p: 0.5,
              }}
            >
              {willDelete
                ? <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                : <CheckIcon sx={{ fontSize: 18 }} />
              }
            </IconButton>
            <IconButton
              size="small"
              onClick={handleCancel}
              disabled={isSaving}
              sx={{
                color: "text.disabled",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                p: 0.5,
              }}
            >
              <CloseIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Stack>

        ) : isOrdered ? (
          /* ── Ordered ─────────────────────────────────────────────────── */
 <Stack direction="row" spacing={0} sx={{alignItems: "center"}}>            {/* Qty badge */}
            <Box
              sx={{
                bgcolor: "primary.main",
                color: "background.default",
                borderRadius: "7px",
                px: 0.85,
                py: 0.2,
                mr: 1,
                flexShrink: 0,
              }}
            >
              <Typography sx={{ fontSize: "0.72rem", fontWeight: 800, lineHeight: 1.4, ...NUM }}>
                ×{orderedItem.quantity}
              </Typography>
            </Box>

            {/* Total weight */}
            {totalMeasure && (
              <Typography variant="caption" sx={{ opacity: 0.5, fontWeight: 500, ...NUM }}>
                {totalMeasure}
              </Typography>
            )}

            <Box sx={{ flex: 1 }} />

            {/* Total price */}
            <Typography
              variant="body2"
              color="primary.main"
              sx={{ fontWeight: 800, ...NUM }}
            >
              {orderedItem.totalPrice.toLocaleString("uk-UA")} ₴
            </Typography>

            {/* Edit */}
            <IconButton
              size="small"
              onClick={(e) => { e.stopPropagation(); openEditing(); }}
              sx={{ color: "primary.main", opacity: 0.6, p: 0.4, ml: 0.5, "&:hover": { opacity: 1 } }}
            >
              <EditOutlinedIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Stack>

        ) : (
          /* ── Idle ────────────────────────────────────────────────────── */
          <Stack
            direction="row"
 
            spacing={0.75}
            onClick={openEditing}
            sx={{ cursor: "pointer", opacity: 0.45, "&:hover": { opacity: 0.75 }, transition: "opacity 0.15s" }}
          >
            <AddCircleOutlineIcon sx={{ fontSize: 17, color: "primary.main" }} />
            <Typography variant="caption" sx={{ fontWeight: 600, color: "primary.main" }}>
              Додати
            </Typography>
          </Stack>
        )}
      </Box>
    </Paper>
  );
}

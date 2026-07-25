// containers/ProductOrderContainer/OrderSummaryDrawer.jsx
import { useState } from "react";
import {
  Box,
  Typography,
  Stack,
  SwipeableDrawer,
  Button,
  Divider,
  IconButton,
} from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import BookingItemRow from "./BookingItemRow";

const NUM = { fontVariantNumeric: "tabular-nums" };

function computeTotals(orderItems) {
  let weightG = 0;
  let volumeMl = 0;
  for (const { itemDTO } of orderItems) {
    const snap = itemDTO.offerSnapshot ?? {};
    if (snap.category === "FOOD" && snap.weightG > 0)
      weightG += snap.weightG * itemDTO.quantity;
    if (snap.category === "DRINK" && snap.volumeMl > 0)
      volumeMl += snap.volumeMl * itemDTO.quantity;
  }
  return { weightG, volumeMl };
}

export default function OrderSummaryDrawer({
  orderItems,
  totalPrice,
  totalItems,
  onRemove,
  onClearAll,
}) {
  const [open, setOpen] = useState(false);
  const isEmpty = totalItems === 0;
  const { weightG, volumeMl } = computeTotals(orderItems);

  return (
    <>
      {/* ── Sticky bottom bar ─────────────────────────────────────────────── */}
      <Box
        onClick={() => !isEmpty && setOpen(true)}
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1200,
          px: 2,
          py: 1.5,
          bgcolor: "background.paper",
          borderTop: "1px solid",
          borderColor: "divider",
          cursor: isEmpty ? "default" : "pointer",
          display: { xs: "flex", md: "none" },
          alignItems: "center",
          justifyContent: "space-between",
          backdropFilter: "blur(16px)",
        }}
      >
 <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>          <ShoppingCartOutlinedIcon sx={{ color: "primary.main", fontSize: 20 }} />
          {isEmpty ? (
            <Typography variant="body2" sx={{ opacity: 0.45 }}>
              Кошик порожній
            </Typography>
          ) : (
 <Stack direction="row" spacing={1} sx={{alignItems: "baseline"}}>              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {totalItems} поз.
              </Typography>
              {weightG > 0 && (
                <Typography variant="caption" sx={{ opacity: 0.5, ...NUM }}>
                  {weightG.toLocaleString("uk-UA")} г
                </Typography>
              )}
              {volumeMl > 0 && (
                <Typography variant="caption" sx={{ opacity: 0.5, ...NUM }}>
                  {volumeMl.toLocaleString("uk-UA")} мл
                </Typography>
              )}
              <Typography component="span" variant="body2" color="primary.main" sx={{ fontWeight: 700, ...NUM }}>
                {totalPrice.toLocaleString("uk-UA")} ₴
              </Typography>
            </Stack>
          )}
        </Stack>
        {!isEmpty && (
          <KeyboardArrowUpIcon sx={{ color: "primary.main", fontSize: 20 }} />
        )}
      </Box>

      {/* ── Bottom drawer ─────────────────────────────────────────────────── */}
      <SwipeableDrawer
        anchor="bottom"
        open={open}
        onClose={() => setOpen(false)}
        onOpen={() => setOpen(true)}
        disableSwipeToOpen
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            maxHeight: "72vh",
            display: "flex",
            flexDirection: "column",
            px: 2,
            pt: 1,
            pb: 3,
          },
        }}
      >
        {/* Drag handle */}
        <Box
          sx={{
            width: 40,
            height: 4,
            bgcolor: "rgba(255,255,255,0.18)",
            borderRadius: 2,
            mx: "auto",
            mb: 2,
            flexShrink: 0,
          }}
        />

        {/* Title row */}
        <Stack
          direction="row"
 
 
          sx={{ mb: 2, flexShrink: 0 }}
        >
 <Stack direction="row" spacing={1} sx={{alignItems: "center"}}>            <ShoppingCartOutlinedIcon sx={{ color: "primary.main", fontSize: 20 }} />
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Замовлення
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.4 }}>
              {totalItems} поз.
            </Typography>
          </Stack>
          <IconButton size="small" onClick={() => setOpen(false)}>
            <KeyboardArrowDownIcon />
          </IconButton>
        </Stack>

        {/* Items */}
        <Box sx={{ flex: 1, overflowY: "auto" }}>
          {orderItems.map(({ itemDTO }) => (
            <BookingItemRow
              key={itemDTO.id}
              itemDTO={itemDTO}
              onRemove={onRemove}
            />
          ))}
        </Box>

        {/* Footer */}
        <Box sx={{ flexShrink: 0, mt: 1.5 }}>
          <Divider sx={{ borderColor: "rgba(212,175,55,0.15)", mb: 1.5 }} />

          {/* Weight / Volume totals */}
          {(weightG > 0 || volumeMl > 0) && (
            <Box sx={{ mb: 1 }}>
              {weightG > 0 && (
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline" }}>
                  <Typography variant="caption" sx={{ opacity: 0.45 }}>Загальна вага</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.65, fontWeight: 600, ...NUM }}>
                    {weightG.toLocaleString("uk-UA")} г
                  </Typography>
                </Stack>
              )}
              {volumeMl > 0 && (
                <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline" }}>
                  <Typography variant="caption" sx={{ opacity: 0.45 }}>Загальний об'єм</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.65, fontWeight: 600, ...NUM }}>
                    {volumeMl.toLocaleString("uk-UA")} мл
                  </Typography>
                </Stack>
              )}
              <Divider sx={{ borderColor: "rgba(255,255,255,0.06)", mt: 1, mb: 1.5 }} />
            </Box>
          )}

          {/* Total price */}
          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 2 }}>
            <Typography variant="body2" sx={{ opacity: 0.6 }}>Разом</Typography>
            <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800, ...NUM }}>
              {totalPrice.toLocaleString("uk-UA")} ₴
            </Typography>
          </Stack>

          <Button
            variant="outlined"
            size="small"
            fullWidth
            onClick={() => { onClearAll(); setOpen(false); }}
            sx={{
              borderRadius: "10px",
              borderColor: "rgba(255,255,255,0.12)",
              color: "text.secondary",
              fontSize: "0.75rem",
              "&:hover": { borderColor: "error.main", color: "error.main" },
            }}
          >
            Очистити все
          </Button>
        </Box>
      </SwipeableDrawer>
    </>
  );
}


// containers/ProductOrderContainer/OrderSummaryPanel.jsx
import { Box, Paper, Typography, Button, Divider, Stack } from "@mui/material";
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

export default function OrderSummaryPanel({ orderItems, totalPrice, onRemove, onClearAll }) {
  const isEmpty = orderItems.length === 0;
  const { weightG, volumeMl } = computeTotals(orderItems);

  return (
    <Paper
      sx={{
        p: 2.5,
        borderRadius: "16px",
        width: 300,
        flexShrink: 0,
        position: "sticky",
        top: 16,
        maxHeight: "calc(100vh - 100px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
 <Stack direction="row" spacing={1} sx={{alignItems: "center", mb: 2, flexShrink: 0 }}>
        <ShoppingCartOutlinedIcon sx={{ color: "primary.main", fontSize: 20 }} />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Замовлення
        </Typography>
        {!isEmpty && (
          <Typography variant="caption" sx={{ opacity: 0.4, ml: "auto !important" }}>
            {orderItems.length} поз.
          </Typography>
        )}
      </Stack>

      {isEmpty ? (
        <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Typography variant="body2" sx={{ opacity: 0.4, textAlign: "center" }}>
            Нічого не обрано
          </Typography>
        </Box>
      ) : (
        <>
          {/* Items list */}
          <Box sx={{ flex: 1, overflowY: "auto", mr: -1, pr: 1 }}>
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
              onClick={onClearAll}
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
        </>
      )}
    </Paper>
  );
}


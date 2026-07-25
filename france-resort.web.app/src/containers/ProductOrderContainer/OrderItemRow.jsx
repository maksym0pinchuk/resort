// containers/ProductOrderContainer/BookingItemRow.jsx
import { Box, IconButton } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import ProductRow from "../../components/ProductRow";

/**
 * Рядок замовлення у редакторі: ProductRow + кнопка видалення.
 */
export default function BookingItemRow({ itemDTO, onRemove }) {
  const snap = itemDTO.offerSnapshot ?? {};

  const item = {
    title:      snap.title      ?? "",
    quantity:   itemDTO.quantity   ?? 1,
    unitPrice:  itemDTO.unitPrice  ?? 0,
    totalPrice: itemDTO.totalPrice ?? 0,
    category:   snap.category   ?? null,
    weightG:    snap.weightG    ?? 0,
    volumeMl:   snap.volumeMl   ?? 0,
  };

  return (
    <Box sx={{ borderBottom:"1px solid rgba(255,255,255,0.06)", "&:last-child":{ borderBottom:"none" } }}>
      <ProductRow
        item={item}
        variant="card"
        action={
          <IconButton
            size="small"
            onClick={() => onRemove(snap.offerId)}
            sx={{ color:"error.main", opacity:0.45, p:0.25, flexShrink:0, "&:hover":{ opacity:1 } }}
          >
            <DeleteOutlineIcon sx={{ fontSize:14 }} />
          </IconButton>
        }
      />
    </Box>
  );
}


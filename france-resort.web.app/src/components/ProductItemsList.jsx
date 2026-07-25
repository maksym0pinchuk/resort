import { Box, Divider, Typography } from "@mui/material";
import ProductRow, { getMeasure } from "./ProductRow";
import groupProductItems from "../../../../applications/OrderManager/groupProductItems";

export { getMeasure } from "./ProductRow";

const HDR_SX = { display:"block", opacity:0.35, textTransform:"uppercase", letterSpacing:"0.07em" };

function ItemGroup({ items, isPast, hasMeasure }) {
  const variant = isPast ? "past" : "card";
  return (
    <>
      {items.map((item, idx) => (
        <Box key={idx}>
          {idx > 0 && <Divider sx={{ borderColor:"rgba(255,255,255,0.07)", my:0 }} />}
          <ProductRow item={item} variant={variant} wide showMeasure={hasMeasure} />
        </Box>
      ))}
    </>
  );
}

/**
 * Тонка обгортка для сумісності — використовує ProductRow.
 */
export function ProductItemRow({ item, isPast = false, action = null }) {
  return <ProductRow item={item} variant={isPast ? "past" : "card"} action={action} />;
}

/**
 * Список замовлених продуктів:
 * - групується за category (FOOD → Страви, DRINK → Напої)
 * - якщо в групі > 5 позицій — ще й за subtype
 */
export default function ProductItemsList({ items, isPast = false }) {
  const hasMeasure  = items.some(i => !!getMeasure(i));
  const grouped     = groupProductItems(items);
  const multicat    = grouped.length > 1;

  return (
    <Box sx={{ display:"flex", flexDirection:"column" }}>
      {grouped.map(({ category, label, groups }) => (
        <Box key={category}>
          {multicat && label && (
            <Typography variant="caption" sx={{ ...HDR_SX, mt:1.5, mb:0.5 }}>
              {label}
            </Typography>
          )}
          {groups.map(({ subtypeLabel, items: groupItems }, gi) => (
            <Box key={gi}>
              {subtypeLabel && (
                <Typography variant="caption" sx={{ ...HDR_SX, mt:1, mb:0.25 }}>
                  {subtypeLabel}
                </Typography>
              )}
              <ItemGroup items={groupItems} isPast={isPast} hasMeasure={hasMeasure} />
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

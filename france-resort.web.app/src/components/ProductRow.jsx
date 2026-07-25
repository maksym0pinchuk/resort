// components/ProductRow.jsx
import { Box, Typography } from "@mui/material";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const NUM = { fontVariantNumeric: "tabular-nums" };
const TITLE_MAX_W = 200;

export function getMeasure(item) {
  if (item.category === "FOOD"  && item.weightG  > 0) return { value: item.weightG,  unit: "г"  };
  if (item.category === "DRINK" && item.volumeMl > 0) return { value: item.volumeMl, unit: "мл" };
  return null;
}

// ─── Variant tokens ───────────────────────────────────────────────────────────

const V = {
  card: {
    accent:     "primary.main",
    dim:        "text.secondary",
    nameColor:  "text.primary",
    badgeBg:    "rgba(212,175,55,0.12)",
    dimOpacity: 0.5,
  },
  past: {
    accent:     "text.disabled",
    dim:        "text.disabled",
    nameColor:  "text.disabled",
    badgeBg:    "rgba(255,255,255,0.05)",
    dimOpacity: 1,
  },
};

// ─── ProductRow ───────────────────────────────────────────────────────────────

/**
 * Універсальний рядок продукту.
 *
 * variant="card"    — компактний, золотий акцент (активні замовлення, темний фон)
 * variant="past"    — компактний, приглушений (минулі замовлення, темний фон)
 * variant="preview" — рядок у таблиці-превʼю (темний фон + білий при друці)
 *                     потребує colTemplate, showMeasure, showUnitPrice
 */
export default function ProductRow({
  item,
  variant    = "card",
  action     = null,
  wide       = false,
  // preview-only props
  colTemplate,
  showMeasure,
  showUnitPrice,
}) {
  if (variant === "preview") {
    return (
      <PreviewRow
        item={item}
        colTemplate={colTemplate}
        showMeasure={showMeasure}
        showUnitPrice={showUnitPrice}
      />
    );
  }
  return <CardRow item={item} variant={variant} action={action} wide={wide} showMeasure={showMeasure} />;
}

// ─── CardRow ──────────────────────────────────────────────────────────────────

function CardRow({ item, variant, action, wide = false, showMeasure: showMeasureProp }) {
  const v       = V[variant] ?? V.card;
  const measure = getMeasure(item);
  const qty     = item.quantity ?? 1;

  const showMeasure = showMeasureProp !== undefined ? showMeasureProp : !!measure;

  const totalMeasureStr = measure && qty > 1
    ? `${(measure.value * qty).toLocaleString("uk-UA")}\u202f${measure.unit}`
    : null;

  const unitMeta = [
    measure ? `${measure.value.toLocaleString("uk-UA")}\u202f${measure.unit}` : null,
    item.unitPrice > 0 ? `${item.unitPrice.toLocaleString("uk-UA")}\u202f₴` : null,
  ].filter(Boolean).join(" · ");

  // ── Компактний (дефолт) ───────────────────────────────────────────────────
  if (!wide) {
    return (
      <Box sx={{ display:"inline-flex", alignItems:"flex-start", gap:1, maxWidth:"100%", py:0.625, verticalAlign:"top" }}>
        <Box sx={{ display:"flex", flexDirection:"column", minWidth:0 }}>
          <Typography variant="caption" sx={{ fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:TITLE_MAX_W, color:v.nameColor }}>
            {item.title || "—"}
          </Typography>
          <Typography variant="caption" sx={{ whiteSpace:"nowrap", color:v.dim, opacity:v.dimOpacity, ...NUM }}>
            {unitMeta}
          </Typography>
        </Box>
        <Box sx={{ flexShrink:0, bgcolor:v.badgeBg, borderRadius:"5px", px:0.75, py:0.2 }}>
          <Typography sx={{ fontSize:"0.68rem", fontWeight:800, lineHeight:1.3, color:v.accent, ...NUM }}>×{qty}</Typography>
        </Box>
        <Box sx={{ flexShrink:0, display:"flex", flexDirection:"column", alignItems:"flex-end" }}>
          <Typography variant="caption" sx={{ fontWeight:700, whiteSpace:"nowrap", color:v.accent, ...NUM }}>
            {item.totalPrice.toLocaleString("uk-UA")}&thinsp;₴
          </Typography>
          {totalMeasureStr && (
            <Typography variant="caption" sx={{ whiteSpace:"nowrap", color:v.dim, opacity:v.dimOpacity, fontSize:"0.7rem", lineHeight:1.2, ...NUM }}>
              {totalMeasureStr}
            </Typography>
          )}
        </Box>
        {action}
      </Box>
    );
  }

  // ── Широкий (wide=true): ліво назва+мета, право qty·вага·сума ─────────────
  return (
    <Box sx={{ display:"flex", alignItems:"center", gap:1, py:0.5, width:"100%", minWidth:0 }}>
      <Box sx={{ display:"flex", flexDirection:"column", flex:"1 1 0%", minWidth:0, overflow:"hidden" }}>
        <Typography variant="caption" sx={{ fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", color:v.nameColor }}>
          {item.title || "—"}
        </Typography>
        <Typography variant="caption" sx={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", color:v.dim, opacity:v.dimOpacity, ...NUM }}>
          {unitMeta}
        </Typography>
      </Box>

      <Box sx={{ display:"flex", alignItems:"center", gap:1.5, flexShrink:0 }}>
        <Box sx={{ bgcolor:v.badgeBg, borderRadius:"5px", px:0.75, py:0.2 }}>
          <Typography sx={{ fontSize:"0.68rem", fontWeight:800, lineHeight:1.3, color:v.accent, ...NUM }}>×{qty}</Typography>
        </Box>
        {showMeasure && (
          <Typography variant="caption" sx={{ whiteSpace:"nowrap", color:v.dim, opacity:v.dimOpacity, ...NUM }}>
            {totalMeasureStr ?? "—"}
          </Typography>
        )}
        <Typography variant="caption" sx={{ fontWeight:700, whiteSpace:"nowrap", color:v.accent, ...NUM }}>
          {item.totalPrice.toLocaleString("uk-UA")}&thinsp;₴
        </Typography>
        {action}
      </Box>
    </Box>
  );
}

// ─── PreviewRow ───────────────────────────────────────────────────────────────

function PreviewRow({ item, colTemplate, showMeasure, showUnitPrice }) {
  const unitW = item.category === "FOOD"  && item.weightG  > 0 ? item.weightG  : null;
  const unitV = item.category === "DRINK" && item.volumeMl > 0 ? item.volumeMl : null;

  const unitMeasure  = unitW  ? `${unitW} г`
                      : unitV ? `${unitV} мл` : null;
  const totalMeasure = unitW  ? `${(unitW * item.quantity).toLocaleString("uk-UA")} г`
                      : unitV ? `${(unitV * item.quantity).toLocaleString("uk-UA")} мл` : null;

  return (
    <Box
      className="preview-menu-row"
      sx={{ display:"grid", gridTemplateColumns:colTemplate, gap:"0 24px", alignItems:"center", py:0.75, borderBottom:"1px solid rgba(255,255,255,0.05)" }}
    >
      <Typography variant="body2" sx={{ opacity:0.88 }}>{item.title}</Typography>
      {showMeasure   && <Typography variant="caption" sx={{ opacity:0.45, textAlign:"right", flexShrink:0, ...NUM }}>{unitMeasure ?? "—"}</Typography>}
      {showUnitPrice && <Typography variant="caption" sx={{ opacity:0.5,  textAlign:"right", flexShrink:0, ...NUM }}>{item.unitPrice > 0 ? `${item.unitPrice.toLocaleString("uk-UA")} ₴` : "—"}</Typography>}
      <Typography variant="caption" sx={{ opacity:0.55, textAlign:"right", flexShrink:0, ...NUM }}>× {item.quantity}</Typography>
      {showMeasure   && <Typography variant="caption" sx={{ opacity:0.45, textAlign:"right", flexShrink:0, ...NUM }}>{totalMeasure ?? "—"}</Typography>}
      <Typography variant="body2" fontWeight={500} sx={{ opacity: item.totalPrice > 0 ? 0.85 : 0.2, textAlign:"right", flexShrink:0, ...NUM }}>
        {item.totalPrice > 0 ? `${item.totalPrice.toLocaleString("uk-UA")} ₴` : "—"}
      </Typography>
    </Box>
  );
}

// ─── ProductMenuTable ─────────────────────────────────────────────────────────

const HDR_SX = { opacity:0.35, textTransform:"uppercase", letterSpacing:"0.07em" };

/**
 * Повна таблиця меню для preview-сторінок: заголовок + рядки.
 * Автоматично визначає видимість колонок за даними позицій.
 */
export function ProductMenuTable({ items }) {
  const hasMeasure   = items.some(i => (i.category === "FOOD" && i.weightG > 0) || (i.category === "DRINK" && i.volumeMl > 0));
  const hasUnitPrice = items.some(i => i.unitPrice > 0);
  const colTpl = [
    "1fr",
    hasMeasure   && "auto",
    hasUnitPrice && "auto",
    "auto",
    hasMeasure   && "auto",
    "auto",
  ].filter(Boolean).join(" ");

  return (
    <Box>
      {/* Заголовок */}
      <Box
        className="preview-menu-header"
        sx={{ display:"grid", gridTemplateColumns:colTpl, gap:"0 24px", mt:1.5, mb:0, pb:0.75, borderBottom:"1px solid rgba(255,255,255,0.07)" }}
      >
        <Typography variant="caption" sx={HDR_SX}>Назва</Typography>
        {hasMeasure   && <Typography variant="caption" sx={{ ...HDR_SX, textAlign:"right" }}>Вага</Typography>}
        {hasUnitPrice && <Typography variant="caption" sx={{ ...HDR_SX, textAlign:"right" }}>Ціна</Typography>}
        <Typography variant="caption" sx={{ ...HDR_SX, textAlign:"right" }}>К-ть</Typography>
        {hasMeasure   && <Typography variant="caption" sx={{ ...HDR_SX, textAlign:"right" }}>Заг.вага</Typography>}
        <Typography variant="caption" sx={{ ...HDR_SX, textAlign:"right" }}>Сума</Typography>
      </Box>

      {/* Рядки */}
      {items.map((item, i) => (
        <ProductRow
          key={i}
          item={item}
          variant="preview"
          colTemplate={colTpl}
          showMeasure={hasMeasure}
          showUnitPrice={hasUnitPrice}
        />
      ))}
    </Box>
  );
}

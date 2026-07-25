// components/OrderContextPanel.jsx
import { Box, Stack, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ScheduleIcon from "@mui/icons-material/Schedule";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutlined";
import { useNavigate } from "react-router";
import dayjs from "dayjs";

import { BOOKING_TYPE_META } from "../utils/orderTypeMetadata";

/**
 * Ієрархічна панель контексту.
 *
 * grandParent — компактний чіп (широкий контекст)
 * parent      — повна картка (прямий батько)
 *
 * @param {{ context: { grandParent?: object, parent?: object } | null }} props
 */
export default function OrderContextPanel({ context }) {
  const navigate = useNavigate();

  if (!context) return null;
  const { grandParent, parent } = context;
  if (!grandParent && !parent) return null;

  return (
 <Stack direction="row" spacing={1} sx={{alignItems: "center", mb: 3, flexWrap: "wrap", gap: 1 }}>
      {grandParent && (
        <ContextChip order={grandParent} navigate={navigate} />
      )}

      {grandParent && parent && (
        <ChevronRightIcon sx={{ fontSize: 18, opacity: 0.25, flexShrink: 0 }} />
      )}

      {parent && (
        <ContextCard order={parent} navigate={navigate} />
      )}
    </Stack>
  );
}

// ─── Compact chip — grandParent (broader context) ─────────────────────────────

function ContextChip({ order, navigate }) {
  const meta = BOOKING_TYPE_META[order.type] ?? { label: order.type, routeSegment: "events" };

  return (
    <Box
      onClick={() => navigate(`../../${meta.routeSegment}/${order.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`../../${meta.routeSegment}/${order.id}`)}
      sx={{
        display: "inline-flex",
        flexDirection: "column",
        px: 1.5,
        py: 0.875,
        borderRadius: "10px",
        border: "1px solid rgba(255,255,255,0.07)",
        bgcolor: "rgba(255,255,255,0.025)",
        cursor: "pointer",
        maxWidth: 200,
        flexShrink: 0,
        transition: "border-color 0.18s, background-color 0.18s",
        "&:hover": {
          borderColor: "rgba(212,175,55,0.35)",
          bgcolor: "rgba(212,175,55,0.04)",
        },
      }}
    >
      <Typography
        variant="caption"
        sx={{ opacity: 0.38, fontWeight: 700, letterSpacing: "0.07em", lineHeight: 1, fontSize: "0.58rem", textTransform: "uppercase" }}
      >
        {meta.label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: 600, lineHeight: 1.3, mt: 0.3, opacity: 0.6 }}
        noWrap
      >
        {order.title || "Без назви"}
      </Typography>
    </Box>
  );
}

// ─── Full card — parent (direct context) ──────────────────────────────────────

function ContextCard({ order, navigate }) {
  const meta = BOOKING_TYPE_META[order.type] ?? { label: order.type, routeSegment: "events" };

  return (
    <Box
      onClick={() => navigate(`../../${meta.routeSegment}/${order.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`../../${meta.routeSegment}/${order.id}`)}
      sx={{
        display: "inline-flex",
        flexDirection: "column",
        px: 2,
        py: 1.25,
        borderRadius: "12px",
        border: "1px solid rgba(255,255,255,0.1)",
        bgcolor: "rgba(255,255,255,0.04)",
        cursor: "pointer",
        minWidth: 160,
        transition: "border-color 0.18s, background-color 0.18s",
        "&:hover": {
          borderColor: "primary.main",
          bgcolor: "rgba(212,175,55,0.05)",
        },
      }}
    >
      <Typography
        variant="caption"
        sx={{ opacity: 0.45, fontWeight: 700, letterSpacing: "0.07em", lineHeight: 1, fontSize: "0.58rem", textTransform: "uppercase" }}
      >
        {meta.label}
      </Typography>

      {/* Title + all details in one row */}
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 0.3, flexWrap: "wrap", gap: 0.75 }}>
        <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
          {order.title || "Без назви"}
        </Typography>

        {order.timeRange?.start && (
          <Stack direction="row" spacing={0.4} sx={{ alignItems: "center" }}>
            <ScheduleIcon sx={{ fontSize: "0.78rem", opacity: 0.38 }} />
            <Typography variant="caption" sx={{ opacity: 0.48 }}>
              {dayjs(order.timeRange.start).format("DD.MM, HH:mm")}
              {order.timeRange.end && `–${dayjs(order.timeRange.end).format("HH:mm")}`}
            </Typography>
          </Stack>
        )}

        {order.guestCount > 0 && (
          <Stack direction="row" spacing={0.4} sx={{ alignItems: "center" }}>
            <PeopleOutlineIcon sx={{ fontSize: "0.78rem", opacity: 0.38 }} />
            <Typography variant="caption" sx={{ opacity: 0.48 }}>
              {order.guestCount}
            </Typography>
          </Stack>
        )}

        {order.totalPrice > 0 && (
          <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
            {order.totalPrice.toLocaleString("uk-UA")} ₴
          </Typography>
        )}
      </Stack>
    </Box>
  );
}


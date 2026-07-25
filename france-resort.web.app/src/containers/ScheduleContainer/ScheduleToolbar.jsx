import { Box, Button, Chip, IconButton, Stack, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery, useTheme } from "@mui/material";
import ChevronLeftIcon  from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import "dayjs/locale/uk";
import dayjs from "dayjs";

import resolveVisibleRange from "../../../../../applications/schedule/ScheduleQuery/resolveVisibleRange.js";

const GOLD = "#D4AF37";

const VIEW_LABELS = { day: "День", week: "Тиждень", month: "Місяць" };
const VIEW_SHORT  = { day: "Д",    week: "Тиж",     month: "Міс"    };

const STATUS_OPTIONS = [
  { value: null,        label: "Всі"          },
  { value: "draft",     label: "Чернетки"     },
  { value: "confirmed", label: "Підтверджено" },
  { value: "completed", label: "Завершено"    },
  { value: "cancelled", label: "Скасовано"    },
];

function buildRangeLabel(date, view) {
  const d = dayjs(date);
  if (view === "day")   return d.format("D MMMM YYYY");
  if (view === "month") return d.format("MMMM YYYY");

  const { start, end } = resolveVisibleRange(date, "week");
  const s = dayjs(start);
  const e = dayjs(end);

  return s.month() === e.month()
    ? `${s.format("D")} – ${e.format("D MMMM YYYY")}`
    : `${s.format("D MMMM")} – ${e.format("D MMMM YYYY")}`;
}

/**
 * Calendar toolbar: date navigation, view switcher, status filter chips.
 *
 * @param {{
 *   date:           string,
 *   view:           'day'|'week'|'month',
 *   onPrev:         () => void,
 *   onNext:         () => void,
 *   onToday:        () => void,
 *   onViewChange:   (view: string) => void,
 *   statusFilter:   string | null,
 *   onStatusChange: (status: string | null) => void,
 * }} props
 */
export default function ScheduleToolbar({
  date, view,
  onPrev, onNext, onToday, onViewChange,
  statusFilter, onStatusChange,
}) {
  const theme   = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down("sm"));

  const rangeLabel = buildRangeLabel(date, view);

  return (
    <Box
      sx={{
        px: { xs: 1.5, md: 2.5 },
        pt: 1.25,
        pb: 1,
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        bgcolor: "rgba(0,0,0,0.18)",
        backdropFilter: "blur(10px)",
        flexShrink: 0,
        zIndex: 1,
      }}
    >
      {/* ── Navigation row ────────────────────────────────────────────────────── */}
 <Stack direction="row" gap={{ xs: 0.5, md: 1 }} sx={{alignItems: "center"}}>
        {/* Prev / Next arrows */}
        <Stack direction="row" gap={0}>
          <IconButton
            size="small"
            onClick={onPrev}
            sx={{ color: "text.secondary", "&:hover": { color: GOLD } }}
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={onNext}
            sx={{ color: "text.secondary", "&:hover": { color: GOLD } }}
          >
            <ChevronRightIcon fontSize="small" />
          </IconButton>
        </Stack>

        {/* Today button */}
        <Button
          size="small"
          onClick={onToday}
          sx={{
            color: GOLD,
            border: "1px solid rgba(212,175,55,0.35)",
            borderRadius: "8px",
            px: 1.25,
            py: 0.35,
            fontSize: "0.72rem",
            fontWeight: 600,
            textTransform: "none",
            minWidth: 0,
            lineHeight: 1.5,
            "&:hover": { bgcolor: "rgba(212,175,55,0.08)", borderColor: GOLD },
          }}
        >
          Сьогодні
        </Button>

        {/* Date range label */}
        <Typography
          variant="subtitle1"
          sx={{
            flex: 1,
            textAlign: "center",
            fontWeight: 700,
            fontSize: { xs: "0.82rem", md: "1rem" },
            textTransform: "capitalize",
            letterSpacing: "0.01em",
            userSelect: "none",
          }}
        >
          {rangeLabel}
        </Typography>

        {/* View toggle */}
        <ToggleButtonGroup
          value={view}
          exclusive
          onChange={(_, v) => v && onViewChange(v)}
          size="small"
          sx={{
            "& .MuiToggleButtonGroup-grouped": {
              border: "1px solid rgba(255,255,255,0.1) !important",
              borderRadius: "8px !important",
              mx: "2px",
            },
            "& .MuiToggleButton-root": {
              color: "text.secondary",
              px: { xs: 0.75, md: 1.5 },
              py: 0.35,
              fontSize: "0.72rem",
              fontWeight: 600,
              textTransform: "none",
              lineHeight: 1.5,
              transition: "color 0.15s, background-color 0.15s",
              "&.Mui-selected": {
                color: "#000",
                bgcolor: GOLD,
                "&:hover": { bgcolor: GOLD },
              },
              "&:hover": { color: GOLD, bgcolor: "rgba(212,175,55,0.08)" },
            },
          }}
        >
          {Object.entries(VIEW_LABELS).map(([val, label]) => (
            <ToggleButton key={val} value={val}>
              {compact ? VIEW_SHORT[val] : label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {/* ── Status filter chips ───────────────────────────────────────────────── */}
      <Stack
        direction="row"
        gap={0.75}
        sx={{ mt: 1, overflowX: "auto", flexWrap: "nowrap", pb: 0.25 }}
      >
        {STATUS_OPTIONS.map(({ value, label }) => {
          const active = statusFilter === value;
          return (
            <Chip
              key={value ?? "all"}
              label={label}
              size="small"
              onClick={() => onStatusChange(active ? null : value)}
              sx={{
                height: 22,
                fontSize: "0.68rem",
                fontWeight: 600,
                borderRadius: "6px",
                flexShrink: 0,
                cursor: "pointer",
                bgcolor:   active ? GOLD                    : "rgba(255,255,255,0.05)",
                color:     active ? "#000"                  : "text.secondary",
                border:    active ? `1px solid ${GOLD}`     : "1px solid rgba(255,255,255,0.1)",
                transition: "all 0.15s",
                "&:hover": {
                  bgcolor: active ? GOLD                    : "rgba(212,175,55,0.1)",
                  color:   active ? "#000"                  : GOLD,
                  borderColor: GOLD,
                },
              }}
            />
          );
        })}
      </Stack>
    </Box>
  );
}

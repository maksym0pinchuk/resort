import { Box, Chip, IconButton, Stack, Tooltip, Typography, alpha } from "@mui/material";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import dayjs from "dayjs";
import { formatTimeRange } from "./groupAndSortEvents";

const GOLD = "#D4AF37";

/**
 * A single compact order row in the schedule view.
 *
 * @param {{ event: object, onClick: () => void, onEditClick?: (event: object) => void }} props
 */
export default function ScheduleItemComponent({ event, onClick, onEditClick }) {
  const isPast = event.timeRange?.start
    ? dayjs(event.timeRange.start).isBefore(dayjs())
    : false;

  const timeText = formatTimeRange(event);
  const priceText = `${(event.totalPrice ?? 0).toLocaleString("uk-UA")} ₴`;

  const guestCount = event.meta?.guestCount ?? event.guestCount ?? event.guests ?? null;

  const tags = (event.serviceOrders ?? [])
    .map(({ title, locationTitle }) =>
      title && locationTitle
        ? `${title} · ${locationTitle}`
        : (title ?? locationTitle ?? "")
    )
    .filter(Boolean);

  return (
    <Box
      onClick={onClick}
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        borderRadius: "10px",
        cursor: "pointer",
        transition: "all 0.15s ease",
        "&:hover": {
          bgcolor: alpha(GOLD, 0.06),
          outline: `1px solid rgba(212,175,55,0.22)`,
          transform: "translateY(-1px)",
        },
      }}
    >
      {/* Status dot */}
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          flexShrink: 0,
          mt: "7px",
          bgcolor: isPast ? "text.disabled" : "primary.main",
          boxShadow: isPast ? "none" : `0 0 6px rgba(212,175,55,0.4)`,
        }}
      />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        {/* Top row: time | title | guests | price */}
 <Stack direction="row" spacing={2} sx={{alignItems: "baseline"}}>          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
              flexShrink: 0,
              minWidth: 108,
              color: isPast ? "text.disabled" : "text.primary",
              opacity: isPast ? 0.6 : 1,
            }}
          >
            {timeText}
          </Typography>

          <Stack
            direction="row"
 
            spacing={1}
            sx={{ flex: 1, minWidth: 0 }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                color: isPast ? "text.secondary" : "text.primary",
              }}
            >
              {event.title || "Без назви"}
            </Typography>

            {guestCount != null && (
              <Stack
                direction="row"
 
                spacing={0.4}
                sx={{
                  flexShrink: 0,
                  px: 0.75,
                  py: 0.25,
                  borderRadius: "6px",
                  bgcolor: isPast
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(212,175,55,0.08)",
                  border: "1px solid",
                  borderColor: isPast
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(212,175,55,0.2)",
                }}
              >
                <PeopleAltOutlinedIcon
                  sx={{
                    fontSize: "0.85rem",
                    color: isPast ? "text.disabled" : "primary.main",
                    opacity: isPast ? 0.5 : 0.8,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1,
                    color: isPast ? "text.disabled" : "primary.main",
                    opacity: isPast ? 0.5 : 1,
                  }}
                >
                  {guestCount}
                </Typography>
              </Stack>
            )}
          </Stack>

          <Typography
            variant="body2"
            sx={{
              fontWeight: 700,
              flexShrink: 0,
              color: isPast ? "text.disabled" : "primary.main",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {priceText}
          </Typography>

          {onEditClick && (
            <Tooltip title="Редагувати">
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); onEditClick(event); }}
                sx={{
                  flexShrink: 0,
                  color: isPast ? "rgba(255,255,255,0.2)" : "primary.main",
                  opacity: isPast ? 0.5 : 0.7,
                  "&:hover": { opacity: 1, bgcolor: "rgba(212,175,55,0.08)" },
                  transition: "opacity 0.15s, background-color 0.15s",
                  p: 0.25,
                }}
              >
                <EditOutlinedIcon sx={{ fontSize: "1rem" }} />
              </IconButton>
            </Tooltip>
          )}
        </Stack>

        {/* Tags row */}
        {tags.length > 0 && (
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", mt: 0.75 }}>
            {tags.map((tag, i) => (
              <Chip
                key={i}
                label={tag}
                size="small"
                variant="outlined"
                sx={{
                  height: 22,
                  fontSize: "0.68rem",
                  fontWeight: 600,
                  borderRadius: "6px",
                  color: isPast ? "text.disabled" : "text.secondary",
                  borderColor: isPast ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.15)",
                  bgcolor: "transparent",
                }}
              />
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  );
}

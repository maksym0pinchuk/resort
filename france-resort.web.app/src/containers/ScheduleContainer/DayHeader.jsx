import { Box, Typography } from "@mui/material";
import dayjs from "dayjs";

/**
 * Day group header: large day number + weekday/month + horizontal rule.
 *
 * @param {{ date?: import('dayjs').Dayjs, undated?: boolean }} props
 */
export default function DayHeader({ date, undated }) {
  if (undated) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          py: 1.5,
          mb: 0.5,
          opacity: 0.5,
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>
          Без дати
        </Typography>
        <Box sx={{ flex: 1, height: "1px", bgcolor: "divider" }} />
      </Box>
    );
  }

  const isToday = date.isSame(dayjs(), "day");
  const isPast = date.isBefore(dayjs(), "day");

  const dayNumber = date.format("D");
  const weekdayMonth = date.format("dd, D MMMM"); // "пн, 5 квітня" (Ukrainian locale)

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        py: 1.5,
        mb: 0.5,
        opacity: isPast ? 0.45 : 1,
      }}
    >
      {/* Day number circle */}
      <Box
        sx={
          isToday
            ? {
                width: 40,
                height: 40,
                borderRadius: "50%",
                bgcolor: "primary.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }
            : { flexShrink: 0, width: 40, display: "flex", alignItems: "center", justifyContent: "center" }
        }
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            lineHeight: 1,
            color: isToday ? "#000" : "text.primary",
          }}
        >
          {dayNumber}
        </Typography>
      </Box>

      {/* Weekday + month */}
      <Typography
        variant="body2"
        sx={{
          fontWeight: 500,
          color: isToday ? "primary.main" : "text.secondary",
          flexShrink: 0,
          textTransform: "capitalize",
        }}
      >
        {weekdayMonth}
      </Typography>

      {/* Divider line */}
      <Box sx={{ flex: 1, height: "1px", bgcolor: "divider", ml: 0.5 }} />
    </Box>
  );
}

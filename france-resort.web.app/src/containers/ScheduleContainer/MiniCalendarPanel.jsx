import { Box, Paper } from "@mui/material";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { PickerDay as PickersDay } from "@mui/x-date-pickers/PickerDay";

function EventDay({ eventDays, day, ...pickersDayProps }) {
  const dateKey = day.format("YYYY-MM-DD");
  const hasEvent = eventDays?.has(dateKey) ?? false;

  return (
    <Box sx={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      <PickersDay
        day={day}
        {...pickersDayProps}
        sx={{
          fontWeight: 600,
          "&.Mui-selected": {
            bgcolor: "primary.main",
            color: "#000",
            fontWeight: 800,
            "&:hover": { bgcolor: "primary.main" },
          },
          "&.MuiPickersDay-today:not(.Mui-selected)": {
            border: "1px solid",
            borderColor: "primary.main",
            color: "primary.main",
          },
        }}
      />
      {hasEvent && (
        <Box
          sx={{
            position: "absolute",
            bottom: 1,
            width: 4,
            height: 4,
            borderRadius: "50%",
            bgcolor: pickersDayProps.selected ? "#000" : "primary.main",
            pointerEvents: "none",
          }}
        />
      )}
    </Box>
  );
}

/**
 * Left panel: mini month-calendar with gold dots on days that have events.
 *
 * @param {{
 *   selectedDay: import('dayjs').Dayjs,
 *   onChange: (day: import('dayjs').Dayjs) => void,
 *   eventDays: Set<string>,
 * }} props
 */
export default function MiniCalendarPanel({ selectedDay, onChange, eventDays }) {
  return (
    <Paper
      elevation={0}
      sx={{
        width: 280,
        flexShrink: 0,
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        bgcolor: "rgba(255,255,255,0.02)",
        backdropFilter: "blur(10px)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        overflow: "hidden",
      }}
    >
      <DateCalendar
        value={selectedDay}
        onChange={onChange}
        slots={{ day: EventDay }}
        slotProps={{ day: { eventDays } }}
        sx={{
          width: "100%",
          "& .MuiPickersCalendarHeader-root": {
            color: "text.primary",
            pl: 2,
            pr: 1,
          },
          "& .MuiDayCalendar-weekDayLabel": {
            color: "text.disabled",
            fontSize: "0.7rem",
            fontWeight: 600,
          },
          "& .MuiPickersDay-root": {
            color: "text.primary",
            fontSize: "0.8rem",
          },
          "& .MuiPickersDay-root.Mui-disabled": {
            color: "text.disabled",
          },
          "& .MuiPickersArrowSwitcher-button": {
            color: "text.secondary",
          },
          "& .MuiPickersCalendarHeader-label": {
            fontWeight: 700,
            textTransform: "capitalize",
          },
        }}
      />
    </Paper>
  );
}

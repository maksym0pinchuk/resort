import { forwardRef } from "react";
import { Box } from "@mui/material";
import DayHeader from "./DayHeader";
import ScheduleItemComponent from "./ScheduleItemComponent";

/**
 * A single day group: header + list of event rows.
 * Accepts a ref for scroll-into-view from the mini-calendar.
 */
const DaySection = forwardRef(function DaySection({ date, undated, events, onItemClick, onEditClick, RowComponent = ScheduleItemComponent, rowGap = 0.25 }, ref) {
  return (
    <Box ref={ref} sx={{ mb: 1 }}>
      <DayHeader date={date} undated={undated} />
      <Box sx={{ display: "flex", flexDirection: "column", gap: rowGap }}>
        {events.map((event) => (
          <RowComponent
            key={event.id}
            event={event}
            onClick={() => onItemClick(event)}
            onEditClick={onEditClick ?? undefined}
          />
        ))}
      </Box>
    </Box>
  );
});

export default DaySection;

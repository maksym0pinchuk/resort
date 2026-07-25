import { useMemo } from "react";
import { Box, Skeleton, Typography } from "@mui/material";
import dayjs from "dayjs";
import DaySection from "./DaySection.jsx";

// ─── Entry extraction ─────────────────────────────────────────────────────────

/**
 * Collects unique entries from all slots of a projection day, sorted by start
 * time.  Entries spanning multiple hourly slots are deduplicated by id.
 *
 * @param {{ slots: Array<{ entries: object[] }> }} day
 * @returns {object[]}
 */
function extractDayEntries(day) {
  const seen    = new Set();
  const entries = [];

  for (const slot of day.slots) {
    for (const entry of slot.entries) {
      if (!seen.has(entry.id)) {
        seen.add(entry.id);
        entries.push(entry);
      }
    }
  }

  entries.sort((a, b) => {
    const ta = a.timeRange?.start ? new Date(a.timeRange.start).getTime() : 0;
    const tb = b.timeRange?.start ? new Date(b.timeRange.start).getTime() : 0;
    return ta - tb;
  });

  return entries;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Scrollable right panel driven by a CalendarProjection.
 *
 * Maps projection.days[].slots[] → per-day DaySection list.
 * Passes each entry to RowComponent as the `event` prop (shape-compatible with
 * the EventOverviewDTO that ScheduleRepository returns).
 *
 * @param {{
 *   projection:     object | null,
 *   undatedEntries: object[],
 *   loading:        boolean,
 *   dayRefs:        React.MutableRefObject<{}>,
 *   onEntryClick?:  (entry: object) => void,
 *   RowComponent?:  React.ComponentType,
 *   rowGap?:        number,
 * }} props
 */
export default function SchedulePanel({
  projection,
  undatedEntries,
  loading,
  dayRefs,
  onEntryClick,
  RowComponent,
  rowGap,
}) {
  // Build per-day groups from the projection's slot tree (all in useMemo so
  // SchedulePanel itself has no business logic — just a pure transformation).
  const datedGroups = useMemo(() => {
    if (!projection?.days) return [];

    return projection.days
      .map(day => ({
        dateKey: day.date,
        date:    dayjs(day.date),
        entries: extractDayEntries(day),
      }))
      .filter(group => group.entries.length > 0);
  }, [projection]);

  // ── Loading skeleton ──────────────────────────────────────────────────────────

  if (loading) {
    return (
      <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 2, md: 3 }, py: 2 }}>
        {[0, 1, 2].map(i => (
          <Box key={i} sx={{ mb: 3 }}>
            <Skeleton variant="text"    width={200} height={32} sx={{ bgcolor: "rgba(255,255,255,0.06)", mb: 1 }} />
            <Skeleton variant="rounded" height={44} sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "10px", mb: 0.5 }} />
            <Skeleton variant="rounded" height={44} sx={{ bgcolor: "rgba(255,255,255,0.04)", borderRadius: "10px" }} />
          </Box>
        ))}
      </Box>
    );
  }

  // ── Empty state ───────────────────────────────────────────────────────────────

  if (datedGroups.length === 0 && undatedEntries.length === 0) {
    return (
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography variant="body1" sx={{ opacity: 0.35 }}>
          Замовлень поки немає
        </Typography>
      </Box>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 2, md: 3 }, py: 2 }}>
      {datedGroups.map(group => (
        <DaySection
          key={group.dateKey}
          ref={el => { dayRefs.current[group.dateKey] = el; }}
          date={group.date}
          events={group.entries}
          onItemClick={onEntryClick}
          onEditClick={onEntryClick}
          RowComponent={RowComponent}
          rowGap={rowGap}
        />
      ))}

      {undatedEntries.length > 0 && (
        <DaySection
          ref={el => { dayRefs.current["undated"] = el; }}
          undated
          events={undatedEntries}
          onItemClick={onEntryClick}
          onEditClick={onEntryClick}
          RowComponent={RowComponent}
          rowGap={rowGap}
        />
      )}
    </Box>
  );
}

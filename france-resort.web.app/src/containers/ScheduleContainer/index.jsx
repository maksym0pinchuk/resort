import { useRef, useCallback, useMemo, useEffect, useState } from "react";
import { Box } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import "dayjs/locale/uk";
import dayjs from "dayjs";

import {
  CONTEXT_SELECTED,
  DATE_CHANGED,
  VIEW_CHANGED,
} from "../../../../../applications/schedule/ScheduleSession/ScheduleEvents.js";
import buildCalendarProjection from "../../../../../applications/schedule/ScheduleQuery/buildCalendarProjection.js";
import useScheduleSession from "./useScheduleSession.js";
import ScheduleToolbar   from "./ScheduleToolbar.jsx";
import MiniCalendarPanel from "./MiniCalendarPanel.jsx";
import SchedulePanel     from "./SchedulePanel.jsx";

dayjs.locale("uk");

const ALL_CONTEXT = { type: "all", id: "all" };

/**
 * State-driven schedule container.
 *
 * Layout:
 *   ┌─────────────────────────────────────────────┐
 *   │ ScheduleToolbar (nav + view + status filter) │
 *   ├──────────────┬──────────────────────────────-┤
 *   │ MiniCalendar │ SchedulePanel (scrollable)     │
 *   └──────────────┴────────────────────────────────┘
 *
 * All async logic → ScheduleEffects.
 * All projections → buildCalendarProjection (pure, called here for filter support).
 * UI → stateless render of derived values.
 *
 * @param {{
 *   repository:    import('../../../../../applications/schedule/SchedulePorts/IScheduleRepository.js').default,
 *   onEntryClick?: (entry: object) => void,
 *   RowComponent?: React.ComponentType,
 *   rowGap?:       number,
 * }} props
 */
export default function ScheduleContainer({ repository, onEntryClick, RowComponent, rowGap }) {
  const { state, dispatch } = useScheduleSession(repository);
  const dayRefs = useRef({});

  // Status filter is a pure UI concern — kept local, applied before projection.
  const [statusFilter, setStatusFilter] = useState(null);

  // Bootstrap: load all entries once the session is ready.
  useEffect(() => {
    dispatch({ type: CONTEXT_SELECTED, context: ALL_CONTEXT });
  }, [dispatch]);

  // ── Navigation handlers ───────────────────────────────────────────────────────

  const handlePrev = useCallback(() => {
    const unit = state.view === "day" ? "day" : state.view === "week" ? "week" : "month";
    dispatch({ type: DATE_CHANGED, date: dayjs(state.date).subtract(1, unit).format("YYYY-MM-DD") });
  }, [state.date, state.view, dispatch]);

  const handleNext = useCallback(() => {
    const unit = state.view === "day" ? "day" : state.view === "week" ? "week" : "month";
    dispatch({ type: DATE_CHANGED, date: dayjs(state.date).add(1, unit).format("YYYY-MM-DD") });
  }, [state.date, state.view, dispatch]);

  const handleToday = useCallback(() => {
    dispatch({ type: DATE_CHANGED, date: dayjs().format("YYYY-MM-DD") });
  }, [dispatch]);

  const handleViewChange = useCallback(view => {
    dispatch({ type: VIEW_CHANGED, view });
  }, [dispatch]);

  const handleCalendarChange = useCallback(newDay => {
    const dateStr = newDay.format("YYYY-MM-DD");
    dispatch({ type: DATE_CHANGED, date: dateStr });

    const el =
      dayRefs.current[dateStr] ??
      dayRefs.current[Object.keys(dayRefs.current).sort().find(k => k >= dateStr)];
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [dispatch]);

  // ── Derived values ────────────────────────────────────────────────────────────

  // Mini-calendar dots span ALL loaded entries regardless of visible window.
  const eventDays = useMemo(() => {
    const days = new Set();
    for (const entry of state.entries) {
      if (entry.timeRange?.start)
        days.add(new Date(entry.timeRange.start).toISOString().slice(0, 10));
    }
    return days;
  }, [state.entries]);

  // Compute projection locally so status filter is applied before windowing.
  const viewProjection = useMemo(() => {
    const entries = statusFilter
      ? state.entries.filter(e => e.status === statusFilter)
      : state.entries;

    return buildCalendarProjection({
      date:         state.date,
      view:         state.view,
      entries,
      availability: state.availability,
    });
  }, [state.entries, state.date, state.view, state.availability, statusFilter]);

  const undatedEntries = useMemo(
    () => state.entries.filter(
      e => !e.timeRange?.start && (!statusFilter || e.status === statusFilter),
    ),
    [state.entries, statusFilter],
  );

  const selectedDay = useMemo(() => dayjs(state.date), [state.date]);
  const isLoading   = state.loading.entries || state.loading.availability;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="uk">
      <Box sx={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>

        <ScheduleToolbar
          date={state.date}
          view={state.view}
          onPrev={handlePrev}
          onNext={handleNext}
          onToday={handleToday}
          onViewChange={handleViewChange}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        <Box sx={{ display: "flex", flex: 1, overflow: "hidden" }}>
          <MiniCalendarPanel
            selectedDay={selectedDay}
            onChange={handleCalendarChange}
            eventDays={eventDays}
          />
          <SchedulePanel
            projection={viewProjection}
            undatedEntries={undatedEntries}
            loading={isLoading}
            dayRefs={dayRefs}
            onEntryClick={onEntryClick}
            RowComponent={RowComponent}
            rowGap={rowGap}
          />
        </Box>

      </Box>
    </LocalizationProvider>
  );
}

import {
  CONTEXT_SELECTED,
  DATE_CHANGED,
  VIEW_CHANGED,
  ENTRIES_LOADED,
  DRAFT_UPDATED,
  PROJECTION_BUILT,
  CONFLICTS_DETECTED,
} from './ScheduleEvents.js';
import buildCalendarProjection from '../ScheduleQuery/buildCalendarProjection.js';
import detectConflicts         from '../ScheduleQuery/detectConflicts.js';

// ─── Side-effect helpers ───────────────────────────────────────────────────────

async function loadEntries(repository, context, range, dispatch) {
  try {
    const entries = await repository.loadEntries(context, range);
    dispatch({ type: 'ENTRIES_LOADED', entries });
  } catch (err) {
    dispatch({ type: 'LOAD_ERROR', error: err.message });
  }
}

async function loadAvailability(repository, context, dispatch) {
  try {
    const availability = await repository.loadAvailability(context);
    dispatch({ type: 'AVAILABILITY_LOADED', availability });
  } catch (err) {
    dispatch({ type: 'LOAD_ERROR', error: err.message });
  }
}

function rebuildProjection(state, dispatch) {
  const projection = buildCalendarProjection({
    date:         state.date,
    view:         state.view,
    entries:      state.entries,
    availability: state.availability,
  });
  dispatch({ type: PROJECTION_BUILT, projection });
}

function runConflictDetection(state, dispatch) {
  if (!state.draft?.timeRange) return;
  const conflicts = detectConflicts(state.draft, state.entries);
  dispatch({ type: CONFLICTS_DETECTED, conflicts });
}

// ─── Range helper (resolves after reducer sets date/view) ──────────────────────

import resolveVisibleRange from '../ScheduleQuery/resolveVisibleRange.js';

// ─── Effect map ───────────────────────────────────────────────────────────────

/**
 * Each effect receives (action, nextState, dispatch) where nextState is already
 * the result of the reducer — so it reflects the change the action just made.
 *
 * @type {Record<string, (action: object, state: object, dispatch: Function, repository: object) => Promise<void>|void>}
 */
export const EFFECTS = {
  [CONTEXT_SELECTED]: async (action, state, dispatch, repository) => {
    const range = resolveVisibleRange(state.date, state.view);
    await Promise.all([
      loadEntries(repository, state.context, range, dispatch),
      loadAvailability(repository, state.context, dispatch),
    ]);
  },

  [DATE_CHANGED]: (_action, state, dispatch) => {
    rebuildProjection(state, dispatch);
  },

  [VIEW_CHANGED]: (_action, state, dispatch) => {
    rebuildProjection(state, dispatch);
  },

  [ENTRIES_LOADED]: (_action, state, dispatch) => {
    rebuildProjection(state, dispatch);
    runConflictDetection(state, dispatch);
  },

  [DRAFT_UPDATED]: (_action, state, dispatch) => {
    runConflictDetection(state, dispatch);
  },
};

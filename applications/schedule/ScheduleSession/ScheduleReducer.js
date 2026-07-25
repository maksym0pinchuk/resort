import {
  CONTEXT_SELECTED,
  DATE_CHANGED,
  VIEW_CHANGED,
  ENTRIES_LOADED,
  AVAILABILITY_LOADED,
  SLOT_SELECTED,
  DRAFT_UPDATED,
  DRAFT_CLEARED,
  PROJECTION_BUILT,
  CONFLICTS_DETECTED,
} from './ScheduleEvents.js';

/**
 * Pure state reducer. No side effects — all async work lives in ScheduleEffects.
 *
 * @param {import('./ScheduleState.js').ScheduleState} state
 * @param {{ type: string, [key: string]: any }} action
 * @returns {import('./ScheduleState.js').ScheduleState}
 */
export function reduce(state, action) {
  switch (action.type) {

    case CONTEXT_SELECTED:
      return {
        ...state,
        context:    action.context,
        entries:    [],
        projection: null,
        conflicts:  [],
        draft:      null,
        loading:    { entries: true, availability: true },
        error:      null,
      };

    case DATE_CHANGED:
      return { ...state, date: action.date, projection: null };

    case VIEW_CHANGED:
      return { ...state, view: action.view, projection: null };

    case ENTRIES_LOADED:
      return {
        ...state,
        entries:  action.entries,
        loading:  { ...state.loading, entries: false },
        error:    null,
      };

    case AVAILABILITY_LOADED:
      return {
        ...state,
        availability: action.availability,
        loading:      { ...state.loading, availability: false },
      };

    case SLOT_SELECTED:
      return {
        ...state,
        draft: { timeRange: action.timeRange },
      };

    case DRAFT_UPDATED:
      return {
        ...state,
        draft: state.draft ? { ...state.draft, ...action.patch } : null,
      };

    case DRAFT_CLEARED:
      return { ...state, draft: null, conflicts: [] };

    case PROJECTION_BUILT:
      return { ...state, projection: action.projection };

    case CONFLICTS_DETECTED:
      return { ...state, conflicts: action.conflicts };

    default:
      return state;
  }
}

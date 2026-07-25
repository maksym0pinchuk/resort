import { createInitialState }  from './ScheduleState.js';
import { reduce }               from './ScheduleReducer.js';
import { EFFECTS }              from './ScheduleEffects.js';

export { createInitialState } from './ScheduleState.js';
export * from './ScheduleEvents.js';

/**
 * Factory: creates a self-contained schedule session — a reactive state machine
 * that orchestrates the calendar view via a reducer → effects → dispatch pipeline.
 *
 * The repository is injected here so effects can call ports without coupling to
 * any specific infrastructure.
 *
 * @param {{ repository: import('../SchedulePorts/IScheduleRepository.js').default }} deps
 * @param {{ date?: string, view?: 'day'|'week'|'month' }} [options]
 * @returns {{
 *   getState:  () => import('./ScheduleState.js').ScheduleState,
 *   dispatch:  (action: object) => Promise<void>,
 *   subscribe: (listener: (state: object, action: object) => void) => () => void,
 * }}
 */
export function createScheduleSession({ repository }, options = {}) {
  let state = createInitialState(options);
  const listeners = new Set();

  /**
   * Dispatch pipeline:
   *   1. Reducer: compute next state (synchronous, pure)
   *   2. Notify subscribers with the new state
   *   3. Effects: trigger async side-effects that may dispatch further actions
   */
  async function dispatch(action) {
    state = reduce(state, action);
    listeners.forEach(fn => fn(state, action));

    const effect = EFFECTS[action.type];
    if (effect) await effect(action, state, dispatch, repository);
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState: () => state, dispatch, subscribe };
}

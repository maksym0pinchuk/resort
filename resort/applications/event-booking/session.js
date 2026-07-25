import { handleEventBookingEffect }    from './effects/handleEventBookingEffect.js';
import { resolveEventBookingEffects }  from './effects/resolveEventBookingEffects.js';
import { reduceEventBookingState }     from './reducer.js';
import { createInitialEventBookingState } from './state.js';
import { eventBookingMachine, resolveEventBookingStep } from './machine.js';

export function createEventBookingSession({ deps = {}, initialState, initialBooking = null } = {}) {
  let state   = createInitialEventBookingState(initialState);
  let booking = initialBooking;
  let meta    = { userId: initialState?.bookingDraft?.userId ?? null };

  const listeners = new Set();
  const machine   = deps.machine ?? eventBookingMachine;

  function getState()    { return state; }
  function getBooking()  { return booking; }
  function getSnapshot() { return { state, booking }; }

  function notify(event) {
    listeners.forEach(listener => listener(getSnapshot(), event));
  }

  async function dispatch(event) {
    if (!event?.type) return state;

    // 1. FSM — invalid transitions are silently ignored (submitting is fully locked)
    const nextStep = resolveEventBookingStep(machine, state.step, event.type);
    if (!nextStep) return state;

    // 2. Step transition
    state = { ...state, step: nextStep };

    // 3. Reducer — pure data projection (activeSegmentId, customer, selectedSlot, error)
    const { state: nextState } = reduceEventBookingState(state, event);
    state = nextState;

    // 4. Notify synchronously (optimistic UI update)
    notify(event);

    // 5. Effects — domain/infra orchestration; apply results via context.patchState
    const effects = resolveEventBookingEffects(event);
    if (effects.length) {
      const context = {
        deps,
        getState,
        getBooking,
        getMeta:     () => meta,
        setBooking(b)       { booking = b; },
        setMeta(patch = {}) { meta = { ...meta, ...patch }; },
        patchState(patch = {}) {
          state = { ...state, ...patch };
          notify();
        },
      };
      for (const effect of effects) {
        await handleEventBookingEffect(effect, context);
      }
    }

    return state;
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { dispatch, getBooking, getSnapshot, getState, subscribe };
}

import { EVENT_BOOKING_EVENTS } from './events.js';

// ─── Helper ───────────────────────────────────────────────────────────────────

function withResult(state, updates = {}) {
  return { state: { ...state, ...updates } };
}

// ─── Handlers ─────────────────────────────────────────────────────────────────
//
// Pure state projection: updates only activeSegmentId, customer, selectedSlot, error.
// Step transitions are the FSM's responsibility.
// Domain result state (booking load, confirm, error) is applied directly by effects
// via context.patchState — not through events.

const HANDLERS = {
  [EVENT_BOOKING_EVENTS.START_BOOKING]: (state, event) => withResult(state, {
    activeSegmentId: event.activeSegmentId ?? event.segmentId ?? null,
    selectedSlot:    event.selectedSlot ?? null,
    customer:        event.customer ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SLOT_SELECTED]: (state, event) => withResult(state, {
    selectedSlot: event.selectedSlot ?? null,
    error:        null,
  }),

  [EVENT_BOOKING_EVENTS.CUSTOMER_UPDATED]: (state, event) => withResult(state, {
    customer: event.customer ?? null,
    error:    null,
  }),

  [EVENT_BOOKING_EVENTS.EVENT_UPDATED]: (state, event) => withResult(state, {
    customer: event.fields?.customer ?? state.customer,
    error:    null,
  }),

  [EVENT_BOOKING_EVENTS.ACTIVE_SEGMENT_SET]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SEGMENT_ADDED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SEGMENT_UPDATED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SEGMENT_REMOVED]: (state, event) => withResult(state, {
    activeSegmentId: state.activeSegmentId === event.segmentId ? null : state.activeSegmentId,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.LOCATION_ADDED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.LOCATION_UPDATED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.LOCATION_REMOVED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.PRODUCT_ADDED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.PRODUCT_UPDATED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.PRODUCT_REMOVED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SERVICE_ADDED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SERVICE_UPDATED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SERVICE_REMOVED]: (state, event) => withResult(state, {
    activeSegmentId: event.segmentId ?? state.activeSegmentId ?? null,
    error:           null,
  }),

  [EVENT_BOOKING_EVENTS.SUBMIT_BOOKING]: (state) => withResult(state, {
    error: null,
  }),
};

// ─── Entry point ──────────────────────────────────────────────────────────────

export function reduceEventBookingState(state, event) {
  if (!event?.type) return { state };

  const handler = HANDLERS[event.type];
  return handler ? handler(state, event) : { state };
}

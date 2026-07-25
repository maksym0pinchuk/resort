export const EVENT_BOOKING_STEPS = Object.freeze({
  IDLE: 'idle',
  EDITING: 'editing',
  SUBMITTING: 'submitting',
  CONFIRMED: 'confirmed',
  ERROR: 'error',
});

export function deriveStepFromBooking(order, fallback = EVENT_BOOKING_STEPS.EDITING) {
  if (!order) return fallback;

  const status = typeof order.toDTO === 'function'
    ? order.toDTO()?.status
    : order.status;

  return status === 'confirmed'
    ? EVENT_BOOKING_STEPS.CONFIRMED
    : EVENT_BOOKING_STEPS.EDITING;
}

export function createInitialEventBookingState(overrides = {}) {
  return {
    step: EVENT_BOOKING_STEPS.IDLE,
    activeSegmentId: null,
    selectedSlot: null,
    customer: null,
    error: null,
    ...overrides,
  };
}

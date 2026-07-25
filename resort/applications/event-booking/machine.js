import { EVENT_BOOKING_EVENTS } from './events.js';

/**
 * Booking FSM — transition table
 *
 * FROM         EVENT                  TO
 * ─────────────────────────────────────────────────────────────────────
 * idle         START_BOOKING          editing
 * ─────────────────────────────────────────────────────────────────────
 * editing      START_BOOKING          editing   (re-init: navigating to a new context)
 * editing      SLOT_SELECTED          editing
 * editing      CUSTOMER_UPDATED       editing
 * editing      EVENT_UPDATED          editing
 * editing      ACTIVE_SEGMENT_SET     editing
 * editing      SEGMENT_{ADDED|…}      editing
 * editing      LOCATION_{ADDED|…}     editing
 * editing      PRODUCT_{ADDED|…}      editing
 * editing      SERVICE_{ADDED|…}      editing
 * editing      SUBMIT_BOOKING         submitting
 * ─────────────────────────────────────────────────────────────────────
 * submitting   —                      (locked: all events ignored until effects resolve)
 * ─────────────────────────────────────────────────────────────────────
 * confirmed    START_BOOKING          confirmed (re-init: navigating to a new context)
 * confirmed    ACTIVE_SEGMENT_SET     confirmed
 * confirmed    SEGMENT_{ADDED|…}      confirmed
 * confirmed    LOCATION_{ADDED|…}     confirmed
 * confirmed    PRODUCT_{ADDED|…}      confirmed
 * confirmed    SERVICE_{ADDED|…}      confirmed
 * confirmed    EVENT_UPDATED          confirmed
 * confirmed    CUSTOMER_UPDATED       confirmed
 * confirmed    SUBMIT_BOOKING         submitting
 * ─────────────────────────────────────────────────────────────────────
 * error        START_BOOKING          editing
 * ─────────────────────────────────────────────────────────────────────
 *
 * Step transitions driven by domain results (submit success/fail, booking load)
 * are applied directly by effects via context.patchState — not through events.
 */

const stayEditing = [
  EVENT_BOOKING_EVENTS.START_BOOKING,
  EVENT_BOOKING_EVENTS.SLOT_SELECTED,
  EVENT_BOOKING_EVENTS.CUSTOMER_UPDATED,
  EVENT_BOOKING_EVENTS.EVENT_UPDATED,
  EVENT_BOOKING_EVENTS.ACTIVE_SEGMENT_SET,
  EVENT_BOOKING_EVENTS.SEGMENT_ADDED,
  EVENT_BOOKING_EVENTS.SEGMENT_UPDATED,
  EVENT_BOOKING_EVENTS.SEGMENT_REMOVED,
  EVENT_BOOKING_EVENTS.LOCATION_ADDED,
  EVENT_BOOKING_EVENTS.LOCATION_UPDATED,
  EVENT_BOOKING_EVENTS.LOCATION_REMOVED,
  EVENT_BOOKING_EVENTS.PRODUCT_ADDED,
  EVENT_BOOKING_EVENTS.PRODUCT_UPDATED,
  EVENT_BOOKING_EVENTS.PRODUCT_REMOVED,
  EVENT_BOOKING_EVENTS.SERVICE_ADDED,
  EVENT_BOOKING_EVENTS.SERVICE_UPDATED,
  EVENT_BOOKING_EVENTS.SERVICE_REMOVED,
];

const stayConfirmed = [
  EVENT_BOOKING_EVENTS.START_BOOKING,
  EVENT_BOOKING_EVENTS.ACTIVE_SEGMENT_SET,
  EVENT_BOOKING_EVENTS.SEGMENT_ADDED,
  EVENT_BOOKING_EVENTS.SEGMENT_UPDATED,
  EVENT_BOOKING_EVENTS.SEGMENT_REMOVED,
  EVENT_BOOKING_EVENTS.LOCATION_ADDED,
  EVENT_BOOKING_EVENTS.LOCATION_UPDATED,
  EVENT_BOOKING_EVENTS.LOCATION_REMOVED,
  EVENT_BOOKING_EVENTS.PRODUCT_ADDED,
  EVENT_BOOKING_EVENTS.PRODUCT_UPDATED,
  EVENT_BOOKING_EVENTS.PRODUCT_REMOVED,
  EVENT_BOOKING_EVENTS.SERVICE_ADDED,
  EVENT_BOOKING_EVENTS.SERVICE_UPDATED,
  EVENT_BOOKING_EVENTS.SERVICE_REMOVED,
  EVENT_BOOKING_EVENTS.EVENT_UPDATED,
  EVENT_BOOKING_EVENTS.CUSTOMER_UPDATED,
];

function mapTransitions(events, target) {
  return Object.freeze(
    Object.fromEntries(events.map(eventType => [eventType, target])),
  );
}

export const eventBookingMachine = Object.freeze({
  idle: Object.freeze({
    [EVENT_BOOKING_EVENTS.START_BOOKING]: 'editing',
  }),

  editing: Object.freeze({
    ...mapTransitions(stayEditing, 'editing'),
    [EVENT_BOOKING_EVENTS.SUBMIT_BOOKING]: 'submitting',
  }),

  // Locked until effects resolve — patchState transitions to confirmed or error.
  submitting: Object.freeze({}),

  confirmed: Object.freeze({
    ...mapTransitions(stayConfirmed, 'confirmed'),
    [EVENT_BOOKING_EVENTS.SUBMIT_BOOKING]: 'submitting',
  }),

  error: Object.freeze({
    [EVENT_BOOKING_EVENTS.START_BOOKING]: 'editing',
  }),
});

export function resolveEventBookingStep(machine, currentStep, eventType) {
  return machine?.[currentStep]?.[eventType] ?? null;
}

import { EVENT_BOOKING_EFFECTS } from './effectTypes.js';
import { EVENT_BOOKING_STEPS }   from '../state.js';
import { syncBooking }   from './handlers/syncBooking.js';
import { submitBooking } from './handlers/submitBooking.js';

export async function handleEventBookingEffect(effect, context) {
  try {
    switch (effect?.type) {
      case EVENT_BOOKING_EFFECTS.SYNC_BOOKING:
        return await syncBooking(effect.payload, context);
      case EVENT_BOOKING_EFFECTS.SUBMIT_BOOKING:
        return await submitBooking(effect.payload, context);
      default:
        return;
    }
  } catch (error) {
    context.patchState({
      step:  EVENT_BOOKING_STEPS.ERROR,
      error: error instanceof Error ? error.message : String(error ?? 'Booking failed'),
    });
  }
}

import Booking from '../../../../event/Booking/index.js';
import { EVENT_BOOKING_STEPS } from '../../state.js';
import { toBookingData, toBookingAggregate, generateId, saveBooking } from './bookingHelpers.js';

async function ensureAvailability(availabilityService, payload) {
  if (!availabilityService) return;
  if (typeof availabilityService.ensureAvailable === 'function') {
    await availabilityService.ensureAvailable(payload);
    return;
  }
  if (typeof availabilityService.validateSlot === 'function') {
    await availabilityService.validateSlot(payload);
    return;
  }
  if (typeof availabilityService.isSlotAvailable === 'function') {
    const ok = await availabilityService.isSlotAvailable(payload);
    if (!ok) throw new Error('Selected slot is unavailable');
  }
}

async function processPayment(paymentService, payload) {
  if (!paymentService) return null;
  if (typeof paymentService.authorizePayment === 'function') return paymentService.authorizePayment(payload);
  if (typeof paymentService.processPayment   === 'function') return paymentService.processPayment(payload);
  if (typeof paymentService.charge           === 'function') return paymentService.charge(payload);
  return null;
}

export async function submitBooking({ event }, { getBooking, setBooking, getState, getMeta, patchState, deps }) {
  const processState = getState();
  const booking      = getBooking();
  if (!booking) throw new Error('Booking is not initialized');

  if (booking.getId?.()) {
    booking.confirm();
    setBooking(booking);
    await saveBooking(booking, deps);
    const dto = toBookingData(booking);
    patchState({
      step:            EVENT_BOOKING_STEPS.CONFIRMED,
      activeSegmentId: processState.activeSegmentId,
      customer:        dto?.customer ?? processState.customer ?? null,
      error:           null,
    });
    return;
  }

  const userId = getMeta().userId ?? event.bookingDraft?.userId ?? null;
  const dto    = toBookingData(booking);
  const submitPayload = {
    userId,
    title:      event.bookingDraft?.title      ?? dto?.title      ?? '',
    notes:      event.bookingDraft?.notes      ?? dto?.notes      ?? '',
    customer:   processState.customer          ?? dto?.customer   ?? {},
    guestCount: event.bookingDraft?.guestCount ?? dto?.guestCount ?? 0,
    timeRange:  processState.selectedSlot?.timeRange ?? event.bookingDraft?.timeRange ?? null,
  };

  await ensureAvailability(deps.locationService ?? deps.availabilityService, {
    selectedSlot: processState.selectedSlot,
    customer:     submitPayload.customer,
    bookingDraft: submitPayload,
  });
  await processPayment(deps.paymentService, submitPayload);

  let persisted;
  if (deps.eventRepo?.createDraftBooking) {
    persisted = toBookingAggregate(await deps.eventRepo.createDraftBooking(submitPayload));
  } else {
    persisted = Booking.create({
      id:         generateId(deps),
      title:      submitPayload.title,
      notes:      submitPayload.notes,
      customer:   submitPayload.customer,
      guestCount: submitPayload.guestCount,
      timeRange:  submitPayload.timeRange,
    });
    await saveBooking(persisted, deps);
  }

  setBooking(persisted);
  const persistedDto = toBookingData(persisted);
  patchState({
    step:            EVENT_BOOKING_STEPS.CONFIRMED,
    activeSegmentId: processState.activeSegmentId,
    customer:        persistedDto?.customer ?? processState.customer ?? null,
    error:           null,
  });
}

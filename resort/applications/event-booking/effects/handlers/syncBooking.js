import Booking from '../../../../event/Booking/index.js';
import { EVENT_BOOKING_EVENTS } from '../../events.js';
import { deriveStepFromBooking } from '../../state.js';
import {
  toBookingData, toBookingAggregate,
  generateId, saveBooking,
} from './bookingHelpers.js';

// ─── Context resolution ───────────────────────────────────────────────────────

async function resolveBookingContext({ event, getBooking, setBooking, deps }) {
  const currentBooking  = getBooking();
  const targetBookingId = event.eventId ?? event.bookingId ?? event.orderId ?? null;

  if (targetBookingId) {
    if (currentBooking?.getId?.() === targetBookingId) {
      return { booking: currentBooking, activeSegmentId: event.segmentId ?? null };
    }
    const loaded = await deps.eventRepo?.getById?.(targetBookingId);
    if (!loaded) throw new Error(`Booking not found: ${targetBookingId}`);
    const aggregate = toBookingAggregate(loaded);
    setBooking(aggregate);
    return { booking: aggregate, activeSegmentId: event.segmentId ?? null };
  }

  const resolvers = [
    ['segmentId',  deps.eventRepo?.getContextBySessionId],
    ['locationId', deps.eventRepo?.getContextByLocationId],
    ['serviceId',  deps.eventRepo?.getContextByServiceId],
    ['itemId',     deps.eventRepo?.getContextByItemId],
  ];

  for (const [field, resolver] of resolvers) {
    if (!event[field] || !resolver) continue;
    const ctx = await resolver(event[field]);
    if (!ctx?.order) continue;
    const aggregate = toBookingAggregate(ctx.order);
    setBooking(aggregate);
    return {
      booking:         aggregate,
      activeSegmentId: ctx.sessionId ?? event.segmentId ?? null,
    };
  }

  return { booking: currentBooking, activeSegmentId: event.segmentId ?? null };
}

function createDraftBooking(event) {
  return new Booking({
    title:      event.bookingDraft?.title      ?? '',
    notes:      event.bookingDraft?.notes      ?? '',
    customer:   event.customer ?? event.bookingDraft?.customer ?? {},
    guestCount: event.bookingDraft?.guestCount ?? 0,
  });
}

function buildCatalogSnapshot(event, productService) {
  if (event.catalogSnapshot) return event.catalogSnapshot;
  if (event.offerSnapshot)   return event.offerSnapshot;
  if (event.product) {
    return productService?.buildCatalogSnapshot
      ? productService.buildCatalogSnapshot(event.product)
      : event.product;
  }
  return null;
}

// ─── Domain operations (keyed by event type) ──────────────────────────────────

const DOMAIN_OPS = {

  async [EVENT_BOOKING_EVENTS.START_BOOKING](event, { setBooking, setMeta, getState, patchState, getBooking, deps }) {
    const hasContext = !!(
      event.eventId || event.bookingId || event.orderId
      || event.segmentId || event.locationId || event.serviceId || event.itemId
    );

    if (!hasContext) {
      const draft = createDraftBooking(event);
      setMeta({ userId: event.bookingDraft?.userId ?? null });
      setBooking(draft);
      const dto = toBookingData(draft);
      patchState({
        activeSegmentId: null,
        customer:        dto?.customer ?? null,
        error:           null,
      });
      return;
    }

    const { booking, activeSegmentId } = await resolveBookingContext({ event, getBooking, setBooking, deps });
    if (!booking) throw new Error('Unable to resolve booking context');
    const dto = toBookingData(booking);
    patchState({
      step:            deriveStepFromBooking(dto, getState().step),
      activeSegmentId: activeSegmentId,
      customer:        dto?.customer ?? null,
      error:           null,
    });
  },

  async [EVENT_BOOKING_EVENTS.EVENT_UPDATED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.updateInfo(event.fields ?? {});
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.CUSTOMER_UPDATED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.updateInfo({ customer: event.customer ?? null });
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.SEGMENT_ADDED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');

    const template = event.offerId
      ? await deps.segmentRepo?.getById?.(event.offerId)
      : null;
    if (event.offerId && !template) throw new Error(`CatalogSession not found: ${event.offerId}`);

    const segmentId = generateId(deps);
    booking.addSession(segmentId, {
      title:      event.title      ?? template?.title      ?? '',
      notes:      event.notes      ?? template?.notes      ?? '',
      guestCount: event.guestCount ?? template?.guestCount,
      timeRange:  event.timeRange  ?? template?.timeRange  ?? null,
      totalPrice: event.totalPrice ?? template?.totalPrice ?? 0,
    });
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({ activeSegmentId: segmentId });
  },

  async [EVENT_BOOKING_EVENTS.SEGMENT_UPDATED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.updateSession(event.segmentId, event.fields ?? {});
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.SEGMENT_REMOVED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.removeSession(event.segmentId);
    setBooking(booking);
    await saveBooking(booking, deps);
    const nextSegmentId = toBookingData(booking)?.sessions?.[0]?.id ?? null;
    patchState({ activeSegmentId: nextSegmentId });
  },

  async [EVENT_BOOKING_EVENTS.LOCATION_ADDED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');

    const roomSnapshot = await deps.locationService?.getRoomSnapshot?.({
      roomType: event.roomType,
      roomId:   event.roomId,
    });
    if (!roomSnapshot) throw new Error(`Room not found: ${event.roomType}/${event.roomId}`);

    const locationId = generateId(deps);
    booking.addSessionLocation(event.segmentId, locationId);
    booking.assignSessionLocationRoom(event.segmentId, locationId, { roomType: event.roomType, roomSnapshot });
    booking.updateSessionLocation(event.segmentId, locationId, { price: event.price ?? 0, notes: event.notes ?? '' });
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.LOCATION_UPDATED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.updateSessionLocation(event.segmentId, event.locationId, event.fields ?? {});
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.LOCATION_REMOVED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.removeSessionLocation(event.segmentId, event.locationId);
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.PRODUCT_ADDED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');

    const itemId          = event.itemId ?? generateId(deps);
    const catalogSnapshot = buildCatalogSnapshot(event, deps.productService);
    booking.addSessionItem(event.segmentId, itemId, {
      contextId:       event.contextId ?? 'restaurant',
      catalogSnapshot,
      quantity:        event.quantity ?? 1,
      notes:           event.notes    ?? '',
      totalPrice:      event.totalPrice ?? catalogSnapshot?.price ?? 0,
    });
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.PRODUCT_UPDATED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');

    const catalogSnapshot = buildCatalogSnapshot(event, deps.productService);
    const fields = { ...(event.fields ?? {}) };
    if (catalogSnapshot) {
      fields.catalogSnapshot = catalogSnapshot;
      fields.contextId       = event.contextId ?? fields.contextId ?? 'restaurant';
    }
    booking.updateSessionItem(event.segmentId, event.itemId, fields);
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.PRODUCT_REMOVED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.removeSessionItem(event.segmentId, event.itemId);
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.SERVICE_ADDED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');

    const catalogService = event.offerId
      ? await deps.serviceService?.getById?.(event.offerId)
      : null;
    if (event.offerId && !catalogService) throw new Error(`CatalogService not found: ${event.offerId}`);

    const serviceId = generateId(deps);
    booking.addSessionService(event.segmentId, serviceId, {
      title:      event.title      ?? catalogService?.title ?? '',
      notes:      event.notes      ?? catalogService?.notes ?? '',
      totalPrice: event.totalPrice ?? 0,
    });
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.SERVICE_UPDATED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.updateSessionService(event.segmentId, event.serviceId, event.fields ?? {});
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },

  async [EVENT_BOOKING_EVENTS.SERVICE_REMOVED](event, { getBooking, setBooking, patchState, deps }) {
    const booking = getBooking();
    if (!booking) throw new Error('Booking is not initialized');
    booking.removeSessionService(event.segmentId, event.serviceId);
    setBooking(booking);
    await saveBooking(booking, deps);
    patchState({});
  },
};

// ─── Entry point ──────────────────────────────────────────────────────────────

export async function syncBooking({ event }, context) {
  const op = DOMAIN_OPS[event?.type];
  if (!op) return;
  await op(event, context);
}

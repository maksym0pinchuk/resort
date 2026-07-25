import Booking         from '../../../event/Booking/index.js';
import authorizeAction from '../../../../applications/access/authorizeAction.js';

/**
 * @param {{
 *   eventRepository:    import('../../../event/ports/IBookingRepository.js').default,
 *   userSnapshotReader: object,
 *   roleRepository:     object,
 *   eventBus:           object,
 * }} deps
 * @param {{
 *   userId:      string,
 *   title?:      string,
 *   notes?:      string,
 *   customer?:   object,
 *   guestCount?: number,
 *   timeRange?:  object | null,
 * }} input
 */
export default async function createBooking(
  { eventRepository, userSnapshotReader, roleRepository, eventBus },
  { userId, title = '', notes = '', customer = {}, guestCount = 0, timeRange = null },
) {
  if (!userId) throw new Error('userId is required');

  const [userSnapshot] = await Promise.all([
    userSnapshotReader.getSnapshot({ userId }),
    authorizeAction(
      { roleRepository, userSnapshotReader },
      { action: 'EVENT_BOOKING.CREATE', userId },
    ),
  ]);

  if (!userSnapshot) throw new Error(`User not found: ${userId}`);

  const id = eventRepository.generateId();

  const booking = Booking.create({
    id,
    title,
    notes,
    customer,
    manager: {
      id:    userSnapshot.id,
      name:  userSnapshot.name  ?? '',
      phone: userSnapshot.phone ?? '',
      email: userSnapshot.email ?? '',
    },
    guestCount,
    timeRange,
  });

  await eventRepository.save(booking);

  const events = booking.pullEvents();
  await Promise.all(events.map(e => eventBus.publish(e)));

  return booking.toDTO();
}

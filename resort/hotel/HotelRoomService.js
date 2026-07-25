import HotelRoom from './HotelRoom/index.js';

// ─── RoomOfferSnapshot ────────────────────────────────────────────────────────
//
// Read-only DTO consumed by other bounded contexts (e.g. event/).
// External contexts MUST NOT import HotelRoom directly — they receive
// data exclusively through these service functions.
//
// Shape:
//   {
//     id:          string,
//     name:        string,
//     description: string,
//     roomNumber:  string,
//     capacity:    number,
//     floorArea:   number,   // m²
//     floor:       number,
//     isAvailable: boolean,
//   }
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {import('./HotelRoom/index.js').default} room
 * @returns {RoomOfferSnapshot}
 */
function toRoomOfferSnapshot(room) {
  const dto = room.toDTO();
  return {
    id:          dto.id,
    name:        dto.name,
    description: dto.description,
    roomNumber:  dto.roomNumber,
    capacity:    dto.capacity,
    floorArea:   dto.floorArea,
    floor:       dto.floor,
    isAvailable: room.status.isAvailable(),
  };
}

// ─── Service functions ────────────────────────────────────────────────────────

/**
 * Returns the RoomOfferSnapshot for a single room.
 *
 * @param {{ repository: import('./HotelRepository.js').default }} deps
 * @param {{ roomId: string }} input
 * @returns {Promise<RoomOfferSnapshot>}
 */
export async function getRoomOfferSnapshot({ repository }, { roomId }) {
  if (!roomId) throw new Error('roomId is required');

  const room = await repository.getNodeById(HotelRoom, roomId);
  if (!room) throw new Error(`HotelRoom not found: ${roomId}`);

  return toRoomOfferSnapshot(room);
}

/**
 * Returns RoomOfferSnapshot list for all rooms that are currently available.
 *
 * @param {{ repository: import('./HotelRepository.js').default }} deps
 * @returns {Promise<RoomOfferSnapshot[]>}
 */
export async function getAvailableRoomOfferSnapshots({ repository }) {
  const rooms = await repository.getAvailableRooms();
  return rooms.map(toRoomOfferSnapshot);
}

/**
 * Returns RoomOfferSnapshot list for rooms that fit the requested guest count.
 * Rooms are not pre-filtered by status — the caller decides what to do with
 * isAvailable on each snapshot.
 *
 * @param {{ repository: import('./HotelRepository.js').default }} deps
 * @param {{ guestCount: number }} input
 * @returns {Promise<RoomOfferSnapshot[]>}
 */
export async function getRoomOfferSnapshotsByCapacity({ repository }, { guestCount }) {
  if (!guestCount || guestCount <= 0) throw new Error('guestCount must be a positive number');

  const rooms = await repository.getRoomsByMinCapacity(guestCount);
  return rooms.map(toRoomOfferSnapshot);
}

/**
 * Returns RoomOfferSnapshot list for all rooms on the given floor.
 *
 * @param {{ repository: import('./HotelRepository.js').default }} deps
 * @param {{ floor: number }} input
 * @returns {Promise<RoomOfferSnapshot[]>}
 */
export async function getRoomOfferSnapshotsByFloor({ repository }, { floor }) {
  if (floor === undefined || floor === null) throw new Error('floor is required');

  const rooms = await repository.getRoomsByFloor(floor);
  return rooms.map(toRoomOfferSnapshot);
}

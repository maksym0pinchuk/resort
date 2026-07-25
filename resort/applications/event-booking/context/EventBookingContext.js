function sum(list = [], pick) {
  return list.reduce((total, item) => total + (pick(item) ?? 0), 0);
}

function toBookingData(booking) {
  if (!booking) return null;
  return typeof booking.toDTO === 'function' ? booking.toDTO() : booking;
}

function getSource(snapshot) {
  return {
    state:   snapshot?.state ?? snapshot ?? {},
    booking: toBookingData(snapshot?.booking ?? snapshot?.order),
  };
}

function mapLocation(location = {}) {
  return {
    id: location.id ?? null,
    name: location.roomSnapshot?.name ?? '',
    roomType: location.roomType ?? null,
    capacity: location.roomSnapshot?.capacity ?? 0,
    roomNumber: location.roomSnapshot?.roomNumber ?? null,
    price: location.price ?? 0,
    notes: location.notes ?? '',
    roomSnapshot: location.roomSnapshot ?? null,
  };
}

function mapService(service = {}) {
  return {
    id: service.id ?? null,
    title: service.title ?? '',
    totalPrice: service.totalPrice ?? 0,
    notes: service.notes ?? '',
  };
}

function mapProduct(item = {}) {
  const catalogSnapshot = item.catalogSnapshot ?? item.offerSnapshot ?? null;

  return {
    id: item.id ?? null,
    productId: catalogSnapshot?.id ?? null,
    name: catalogSnapshot?.name ?? '',
    subtype: catalogSnapshot?.type ?? null,
    weight: catalogSnapshot?.weight ?? null,
    unitPrice: catalogSnapshot?.price ?? 0,
    quantity: item.quantity ?? 1,
    totalPrice: item.totalPrice ?? 0,
    notes: item.notes ?? '',
    contextId: item.contextId ?? null,
    catalogSnapshot,
    offerSnapshot: catalogSnapshot,
  };
}

function mapSegment(segment = {}) {
  const locations = (segment.locations ?? []).map(mapLocation);
  const services = (segment.services ?? []).map(mapService);
  const products = (segment.products ?? []).map(mapProduct);

  const locationsTotal = sum(locations, item => item.price);
  const servicesTotal  = sum(services, item => item.totalPrice);
  const productsTotal  = sum(products, item => item.totalPrice);

  return {
    id: segment.id ?? null,
    title: segment.title ?? '',
    notes: segment.notes ?? '',
    guestCount: segment.guestCount ?? 0,
    totalPrice: locationsTotal + servicesTotal + productsTotal,
    timeRange: segment.timeRange ?? null,
    locations,
    services,
    products,
    locationsTotal,
    servicesTotal,
    productsTotal,
    productsQty:         sum(products, item => item.quantity ?? 1),
    productsTotalWeight: sum(products, item => (item.weight ?? 0) * (item.quantity ?? 1)),
    type: segment.type ?? null,
  };
}

function permissionsFor(booking) {
  const status = booking?.status ?? 'draft';
  return {
    canEdit:    status !== 'cancelled',
    canDelete:  status === 'draft',
    canConfirm: status === 'draft',
  };
}

export function getEventView(snapshot) {
  const { state, booking } = getSource(snapshot);
  const segments = (booking?.sessions ?? []).map(mapSegment);
  const totalPrice = segments.reduce((acc, s) => acc + s.totalPrice, 0);

  return {
    id:         booking?.id ?? null,
    title:      booking?.title ?? '',
    notes:      booking?.notes ?? '',
    status:     booking?.status ?? 'draft',
    guestCount: booking?.guestCount ?? 0,
    totalPrice,
    customer:   booking?.customer ?? state.customer ?? { id: null, name: null, phone: null, email: null },
    createdAt:  booking?.createdAt ?? null,
    updatedAt:  booking?.updatedAt ?? null,
    sessions:   segments,
    permissions: permissionsFor(booking),
    process: {
      step: state.step,
      error: state.error,
      activeSegmentId: state.activeSegmentId,
      selectedSlot: state.selectedSlot,
      isBusy: state.step === 'submitting',
    },
  };
}

export function getSegments(snapshot) {
  return getEventView(snapshot).sessions;
}

export function getActiveSegment(snapshot) {
  const { state } = getSource(snapshot);
  return getSegments(snapshot).find(segment => segment.id === state.activeSegmentId) ?? null;
}

export function getSegmentById(snapshot, segmentId) {
  return getSegments(snapshot).find(segment => segment.id === segmentId) ?? null;
}

export function getSegmentByType(snapshot, type) {
  return getSegments(snapshot).find(segment => segment.type === type) ?? null;
}

export function getSegmentView(snapshot, segmentId = getSource(snapshot).state.activeSegmentId) {
  const segment = getSegmentById(snapshot, segmentId);
  const { booking } = getSource(snapshot);
  if (!segment) return null;

  return {
    ...segment,
    eventId:     booking?.id ?? null,
    permissions: permissionsFor(booking),
  };
}

export function getLocationView(snapshot, locationId) {
  const { booking } = getSource(snapshot);
  const segment = getSegments(snapshot).find(candidate =>
    (candidate.locations ?? []).some(location => location.id === locationId),
  );
  if (!segment) return null;

  const location = segment.locations.find(item => item.id === locationId);
  return {
    ...location,
    eventId:   booking?.id ?? null,
    segmentId: segment.id,
  };
}

export function getServiceView(snapshot, serviceId) {
  const { booking } = getSource(snapshot);
  const segment = getSegments(snapshot).find(candidate =>
    (candidate.services ?? []).some(service => service.id === serviceId),
  );
  if (!segment) return null;

  const service = segment.services.find(item => item.id === serviceId);
  return {
    ...service,
    eventId:   booking?.id ?? null,
    segmentId: segment.id,
  };
}

export function getProductWorkspaceView(snapshot, { itemId = null, segmentId = null } = {}) {
  const { booking } = getSource(snapshot);
  const targetSegment = segmentId
    ? getSegmentById(snapshot, segmentId)
    : getSegments(snapshot).find(candidate =>
        (candidate.products ?? []).some(product => product.id === itemId),
      );

  if (!targetSegment) return null;

  return {
    itemId,
    segmentId:    targetSegment.id,
    eventId:      booking?.id ?? null,
    eventTitle:   booking?.title ?? '',
    segmentTitle: targetSegment.title ?? '',
    items:        targetSegment.products ?? [],
    permissions:  permissionsFor(booking),
  };
}

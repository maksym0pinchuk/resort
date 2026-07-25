import { eventBookingFacade } from "../../singletons.js";

export const config = {
  routing: {
    paramName:   "id",
    afterDelete: ({ eventId }) => `/workspace/event/order/${eventId}`,
    contextFromProjection: (p) => ({ eventId: p?.eventId }),
  },

  query: async (_, { id: segmentId }) => {
    await eventBookingFacade.startBooking({ segmentId });
    return eventBookingFacade.getSegmentView(segmentId);
  },

  caption: "Сегмент події",

  label: (_, p) => p?.title || "Сегмент",

  actions: {
    update: async (_, payload, { id: segmentId, eventId }) => {
      await eventBookingFacade.startBooking({ eventId, segmentId });
      await eventBookingFacade.updateSegment(segmentId, payload);
      return eventBookingFacade.getSegmentView(segmentId);
    },

    delete: async (_, __, { id: segmentId, eventId }) => {
      await eventBookingFacade.startBooking({ eventId, segmentId });
      await eventBookingFacade.removeSegment(segmentId);
      return eventBookingFacade.getEventView();
    },
  },

  breadcrumbs: [
    {
      labelQuery: async (_, { eventId }) => {
        await eventBookingFacade.startBooking({ eventId });
        return eventBookingFacade.getEventView()?.title || `Подія ${eventId}`;
      },
      url: ({ eventId }) => `/workspace/event/order/${eventId}`,
    },
  ],

  nodes: [
    {
      type:          "title",
      key:           "title",
      path:          "title",
      placeholder:   "Назва сегменту",
      readOnly:      true,
      statPath:      "totalPrice",
      statAdornment: "₴",
      order:         0,
    },
    {
      type:     "number",
      key:      "guestCount",
      path:     "guestCount",
      label:    "Кількість гостей",
      gridSize: 6,
      order:    10,
    },
    {
      type:      "timerange",
      key:       "timeRange",
      path:      "timeRange",
      label:     "Часовий проміжок",
      startPath: "timeRange.start",
      endPath:   "timeRange.end",
      gridSize:  6,
      order:     15,
    },
    {
      type:        "collection",
      key:         "locations",
      path:        "locations",
      label:       "Локації",
      order:       20,
      layout:      "scroll",
      createLabel: "Додати локацію",

      actions: {
        delete: async (_, locationId, { id: segmentId, eventId }) => {
          await eventBookingFacade.startBooking({ eventId, segmentId });
          await eventBookingFacade.removeLocation(segmentId, locationId);
          return eventBookingFacade.getSegmentView(segmentId);
        },
      },

      picker: {
        title:        "Оберіть кімнату",
        fetchOptions: () => eventBookingFacade.getLocationOptions(),
        mapToListItem: (room) => ({
          id:       room.id,
          title:    room.name,
          subtitle: room.type === 'hotel' ? `Готель · кімн. ${room.roomNumber ?? ''}` : 'Ресторан',
          meta:     room.capacity ? `до ${room.capacity} гостей` : undefined,
        }),
        createFromPicker: async (_, room, { id: segmentId, eventId }) => {
          await eventBookingFacade.startBooking({ eventId, segmentId });
          await eventBookingFacade.addLocation({
            eventId,
            segmentId,
            roomType: room.type,
            roomId: room.id,
          });
          const segment = eventBookingFacade.getSegmentView(segmentId);
          const newLocationId = segment?.locations?.at(-1)?.id ?? null;
          return newLocationId ? eventBookingFacade.getLocationView(newLocationId) : null;
        },
      },

      navigate: {
        getUrl: (item) => `/workspace/event/location/${item.id}`,
      },

      mapToCardProps: (item, { index }) => ({
        title:       item.roomSnapshot?.name ?? item.name ?? `Локація ${index + 1}`,
        primaryStat: item.price ? `${item.price} ₴` : undefined,
        compact:     true,
      }),

      getTotalStat: (data) => {
        const total = (data?.locations ?? []).reduce((sum, item) => sum + (item.price ?? 0), 0);
        return total > 0 ? `${total} ₴` : null;
      },
    },
    {
      type:        "collection",
      key:         "services",
      path:        "services",
      label:       "Послуги",
      order:       25,
      layout:      "scroll",
      createLabel: "Додати послугу",

      actions: {
        delete: async (_, serviceId, { id: segmentId, eventId }) => {
          await eventBookingFacade.startBooking({ eventId, segmentId });
          await eventBookingFacade.removeService(segmentId, serviceId);
          return eventBookingFacade.getSegmentView(segmentId);
        },
      },

      picker: {
        title:        "Оберіть послугу",
        fetchOptions: () => eventBookingFacade.getServiceOptions(),
        mapToListItem: (offer) => ({ id: offer.id, title: offer.title, subtitle: offer.notes || undefined }),
        createFromPicker: async (_, offer, { id: segmentId, eventId }) => {
          await eventBookingFacade.startBooking({ eventId, segmentId });
          await eventBookingFacade.addService({ eventId, segmentId, offerId: offer.id });
          const segment = eventBookingFacade.getSegmentView(segmentId);
          const newServiceId = segment?.services?.at(-1)?.id ?? null;
          return newServiceId ? eventBookingFacade.getServiceView(newServiceId) : null;
        },
      },

      navigate: {
        getUrl: (item) => `/workspace/event/service/${item.id}`,
      },

      mapToCardProps: (item, { index }) => ({
        title:       item.title ?? `Послуга ${index + 1}`,
        primaryStat: item.totalPrice ? `${item.totalPrice} ₴` : undefined,
        compact:     true,
      }),

      getTotalStat: (data) => {
        const total = (data?.services ?? []).reduce((sum, item) => sum + (item.totalPrice ?? 0), 0);
        return total > 0 ? `${total} ₴` : null;
      },
    },
    {
      type:               "collection",
      key:                "products",
      path:               "products",
      label:              "Продукти",
      order:              30,
      layout:             "table",
      openWorkspace:      ({ id: segmentId }) => `/workspace/event/product-order/${segmentId}`,
      openWorkspaceLabel: "Замовлення продуктів",

      filterItem: (item) => !!item.offerSnapshot?.id,

      mapToRowData: (item, index) => {
        const snap = item.offerSnapshot ?? {};
        const qty = item.quantity ?? 1;
        const unitWeight = snap.weight ?? null;
        const unitPrice = snap.price ?? null;
        const unitMetaParts = [
          unitWeight ? `${unitWeight} г` : null,
          unitPrice ? `${unitPrice} ₴` : null,
        ].filter(Boolean);

        return {
          title:       snap.name ?? item.name ?? `Продукт ${index + 1}`,
          unitMeta:    unitMetaParts.length ? unitMetaParts.join(" · ") : null,
          quantity:    qty,
          totalWeight: unitWeight ? `${unitWeight * qty} г` : null,
          totalPrice:  item.totalPrice ? `${item.totalPrice} ₴` : null,
          notes:       item.notes || null,
        };
      },

      getTotalStat: (data) => {
        const items = (data?.products ?? []).filter(item => !!item.offerSnapshot?.id);
        const total = items.reduce((sum, item) => sum + (item.totalPrice ?? 0), 0);
        return total > 0 ? `${total} ₴` : null;
      },

      getSubStats: (data) => {
        const items = (data?.products ?? []).filter(item => !!item.offerSnapshot?.id);
        if (items.length <= 1) return null;
        const totalPrice = items.reduce((sum, item) => sum + (item.totalPrice ?? 0), 0);
        const totalWeight = items.reduce((sum, item) => sum + (item.offerSnapshot?.weight ?? 0) * (item.quantity ?? 1), 0);
        return {
          left: [
            { value: `×${items.length}`, primary: true },
            ...(totalWeight > 0 ? [{ value: `${totalWeight} г` }] : []),
          ],
          right: totalPrice > 0 ? `${totalPrice} ₴` : null,
        };
      },
    },
    {
      type:  "text",
      key:   "notes",
      path:  "notes",
      label: "Нотатки",
      order: 50,
    },
  ],
};

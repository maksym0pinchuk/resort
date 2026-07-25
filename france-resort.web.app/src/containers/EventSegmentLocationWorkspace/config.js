import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutlined";
import TagIcon from "@mui/icons-material/Tag";

import { eventBookingFacade } from "../../singletons.js";

export const config = {
  routing: {
    paramName:   "id",
    afterDelete: ({ eventId, segmentId }) => `/workspace/event/segment/${segmentId}`,
    contextFromProjection: (p) => ({ eventId: p?.eventId, segmentId: p?.segmentId }),
  },

  query: async (_, { id: locationId }) => {
    await eventBookingFacade.startBooking({ locationId });
    return eventBookingFacade.getLocationView(locationId);
  },

  caption: "Локація сегменту",

  label: (_, p) => p?.name || "Локація",

  actions: {
    update: async (_, payload, { id: locationId, eventId, segmentId }) => {
      await eventBookingFacade.startBooking({ eventId, segmentId, locationId });
      await eventBookingFacade.updateLocation(segmentId, locationId, payload);
      return eventBookingFacade.getLocationView(locationId);
    },

    delete: async (_, __, { id: locationId, eventId, segmentId }) => {
      await eventBookingFacade.startBooking({ eventId, segmentId, locationId });
      await eventBookingFacade.removeLocation(segmentId, locationId);
      return eventBookingFacade.getSegmentView(segmentId);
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
    {
      labelQuery: async (_, { segmentId }) => {
        await eventBookingFacade.startBooking({ segmentId });
        return eventBookingFacade.getSegmentView(segmentId)?.title || `Сегмент ${segmentId}`;
      },
      url: ({ segmentId }) => `/workspace/event/segment/${segmentId}`,
    },
  ],

  nodes: [
    {
      type:     "title",
      key:      "name",
      path:     "name",
      readOnly: true,
      order:    0,
    },
    {
      type:  "meta",
      key:   "locationMeta",
      order: 5,
      items: [
        {
          icon: MeetingRoomIcon,
          getValue: (p) => {
            if (p.roomType === "restaurant") return "Ресторан";
            if (p.roomType === "hotel") return "Готель";
            return p.roomType ?? null;
          },
        },
        {
          icon: PeopleOutlineIcon,
          getValue: (p) => p.capacity ? `${p.capacity} місць` : null,
        },
        {
          icon: TagIcon,
          getValue: (p) => p.roomNumber || null,
        },
      ],
    },
    {
      type:         "number",
      key:          "price",
      path:         "price",
      label:        "Ціна",
      endAdornment: "₴",
      gridSize:     6,
      order:        25,
    },
    {
      type:  "text",
      key:   "notes",
      path:  "notes",
      label: "Нотатки",
      order: 30,
    },
  ],
};

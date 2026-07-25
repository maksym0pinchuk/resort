import CheckCircleOutlineIcon            from "@mui/icons-material/CheckCircleOutlined";
import PlaceOutlinedIcon                 from "@mui/icons-material/PlaceOutlined";
import MiscellaneousServicesOutlinedIcon from "@mui/icons-material/MiscellaneousServicesOutlined";
import RestaurantOutlinedIcon            from "@mui/icons-material/RestaurantOutlined";
import LocalBarOutlinedIcon              from "@mui/icons-material/LocalBarOutlined";

const PRODUCT_ICON = {
  dish:  RestaurantOutlinedIcon,
  drink: LocalBarOutlinedIcon,
};

import { eventBookingFacade, eventRepository, eventBus } from "../../singletons.js";
import deleteBooking from "../../../../../resort/applications/event-booking/deleteBooking/index.js";

export const config = {
  routing: {
    paramName:   "id",
    afterDelete: "/schedule",
  },

  query: async (_, { id: eventId }) => {
    await eventBookingFacade.startBooking({ eventId });
    return eventBookingFacade.getEventView();
  },

  caption: (_, p) => {
    const labels = { draft: "Чернетка", confirmed: "Підтверджено", completed: "Завершено", cancelled: "Скасовано" };
    return `${labels[p?.status] ?? ""} Замовлення події`.trim();
  },

  label: (_, p) => p?.title || "Подія",

  actions: {
    update: async (_, payload, { id: eventId }) => {
      await eventBookingFacade.startBooking({ eventId });
      await eventBookingFacade.updateEvent(payload);
      return eventBookingFacade.getEventView();
    },

    delete: (_, __, { id: eventId }) =>
      deleteBooking({ eventRepository, eventBus, eventId }),

    items: [
      {
        key:     "confirm",
        label:   "Підтвердити замовлення",
        icon:    CheckCircleOutlineIcon,
        color:   "success",
        hidden:  (p) => p?.status !== "draft",
        execute: async (_, __, { id: eventId }) => {
          await eventBookingFacade.startBooking({ eventId });
          await eventBookingFacade.submitBooking();
          return eventBookingFacade.getEventView();
        },
      },
    ],
  },

  nodes: [
    {
      type:          "title",
      key:           "title",
      path:          "title",
      placeholder:   "Назва події",
      statPath:      "totalPrice",
      statAdornment: "₴",
      order:         10,
    },
    {
      type:     "number",
      key:      "guestCount",
      path:     "guestCount",
      label:    "Кількість гостей",
      gridSize: 6,
      order:    20,
    },
    {
      type:     "object",
      key:      "customer",
      path:     "customer",
      label:    "Клієнт",
      gridSize: 6,
      order:    30,
      fields: [
        { path: "customer.name",  label: "Ім'я" },
        { path: "customer.phone", label: "Телефон", type: "tel",   gridSize: 6 },
        { path: "customer.email", label: "Email",   type: "email", gridSize: 6 },
      ],
    },
    {
      type:        "collection",
      key:         "sessions",
      path:        "sessions",
      label:       "Сесії",
      order:       40,
      layout:      "timeline",
      createLabel: "Додати сесію",

      actions: {
        delete: async (_, segmentId, { id: eventId }) => {
          await eventBookingFacade.startBooking({ eventId });
          await eventBookingFacade.removeSegment(segmentId);
          return eventBookingFacade.getEventView();
        },
      },

      picker: {
        title:         "Оберіть пропозицію сесії",
        fetchOptions:  () => eventBookingFacade.getSegmentOptions(),
        mapToListItem: (offer) => ({ id: offer.id, title: offer.title }),
        createFromPicker: async (_, offer, { id: eventId }) => {
          await eventBookingFacade.startBooking({ eventId });
          await eventBookingFacade.addSegment({ eventId, offerId: offer.id });
          return eventBookingFacade.getActiveSegment();
        },
      },

      navigate: {
        getUrl: (session) => `/workspace/event/segment/${session.id}`,
      },

      mapToCardProps: (session, { index }) => {
        const details = [];

        if (session.locations?.length > 0) {
          const priceStr = session.locationsTotal > 0 ? `${session.locationsTotal} ₴` : undefined;
          const headerRight = session.locations.length > 1
            ? [`×${session.locations.length}`, priceStr].filter(Boolean).join(" · ")
            : undefined;
          details.push({ sectionLabel: "Локації", price: headerRight });
          session.locations.forEach(l => {
            details.push({
              namedItem: {
                Icon:  PlaceOutlinedIcon,
                name:  l.name ?? "Локація",
                price: l.price > 0 ? `${l.price} ₴` : undefined,
              },
            });
          });
        }

        if (details.length > 0 && session.services?.length > 0) details.push({ flexBreak: true });

        if (session.services?.length > 0) {
          const priceStr = session.servicesTotal > 0 ? `${session.servicesTotal} ₴` : undefined;
          const headerRight = session.services.length > 1
            ? [`×${session.services.length}`, priceStr].filter(Boolean).join(" · ")
            : undefined;
          details.push({ sectionLabel: "Послуги", price: headerRight });
          session.services.forEach(sv => {
            details.push({
              namedItem: {
                Icon:  MiscellaneousServicesOutlinedIcon,
                name:  sv.title ?? "Послуга",
                price: sv.totalPrice > 0 ? `${sv.totalPrice} ₴` : undefined,
              },
            });
          });
        }

        if (details.length > 0 && session.products?.length > 0) details.push({ flexBreak: true });

        if (session.products?.length > 0) {
          const priceStr = session.productsTotal > 0 ? `${session.productsTotal} ₴` : undefined;
          const qtyStr = session.products.length > 0 ? `×${session.products.length}` : undefined;
          const headerRight = [qtyStr, priceStr].filter(Boolean).join(" · ") || undefined;
          details.push({ sectionLabel: "Продукти", price: headerRight });
          session.products.forEach((p, i) => {
            if (i > 0) details.push({ divider: true });
            const unitParts = [
              p.weight > 0 ? `${p.weight} г` : null,
              p.unitPrice > 0 ? `${p.unitPrice} ₴` : null,
            ].filter(Boolean);
            details.push({
              productRow: {
                Icon:        PRODUCT_ICON[p.subtype] ?? RestaurantOutlinedIcon,
                name:        p.name ?? "Продукт",
                unitMeta:    unitParts.length ? unitParts.join(" · ") : undefined,
                qty:         p.quantity,
                totalWeight: p.weight > 0 ? `${p.weight * p.quantity} г` : undefined,
                totalPrice:  p.totalPrice > 0 ? `${p.totalPrice} ₴` : undefined,
              },
            });
          });
        }

        return {
          title:         session.title || `Сесія ${index + 1}`,
          primaryStat:   session.totalPrice > 0 ? `${session.totalPrice} ₴` : undefined,
          secondaryStat: session.guestCount > 0 ? `${session.guestCount} гост.` : undefined,
          details,
        };
      },

      getTimeLabel: (session) => {
        if (!session.timeRange?.start) return null;
        const start = new Date(session.timeRange.start);
        const datePart = start.toLocaleDateString("uk-UA", { day: "numeric", month: "short" });
        const startTime = start.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
        if (!session.timeRange?.end) return `${datePart}  ${startTime}`;
        const end = new Date(session.timeRange.end);
        const endTime = end.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" });
        const endDate = end.toLocaleDateString("uk-UA", { day: "numeric", month: "short" });
        const crossDay = endDate !== datePart;
        return `${datePart}  ${startTime} – ${crossDay ? `${endDate} ` : ""}${endTime}`;
      },

      sortByTime: (session) => session.timeRange?.start ?? null,
    },
    {
      type:  "text",
      key:   "notes",
      path:  "notes",
      label: "Нотатки",
      order: 60,
    },
  ],
};


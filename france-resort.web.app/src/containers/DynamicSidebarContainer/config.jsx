import EventNoteIcon  from "@mui/icons-material/EventNote";
import ViewListIcon   from "@mui/icons-material/ViewList";

const sidebarConfig = [
  {
    label: "Бронювання",
    items: [
      { path: "/schedule", label: "Розклад", icon: EventNoteIcon },
    ],
  },
  {
    label: "Каталог",
    items: [
      { path: "/catalog", label: "Каталог", icon: ViewListIcon },
    ],
  },
];

export default sidebarConfig;

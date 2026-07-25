import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { Box, CircularProgress, Fab, Tooltip } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

import ScheduleContainer   from "../ScheduleContainer/index.jsx";
import useUserCapabilities from "../../hooks/useUserCapabilities.jsx";
import {
  authGateway,
  eventBookingFacade,
  scheduleRepository,
} from "../../singletons.js";

export default function EventScheduleContainer() {
  const navigate = useNavigate();
  const { capabilities } = useUserCapabilities();
  const [creating, setCreating] = useState(false);

  const handleEntryClick = useCallback(
    entry => navigate(`/workspace/event/order/${entry.bookingId ?? entry.id}`),
    [navigate],
  );

  const handleCreate = useCallback(async () => {
    if (creating) return;
    setCreating(true);
    try {
      const session = await authGateway.getSession();
      if (!session) return;

      await eventBookingFacade.startBooking({
        customer: null,
        bookingDraft: {
          userId: session.userId,
        },
      });

      await eventBookingFacade.submitBooking();
      const order = eventBookingFacade.getView();
      if (!order?.id) {
        throw new Error("Booking did not produce an order");
      }

      navigate(`/workspace/event/order/${order.id}`);
    } catch (err) {
      console.error("[EventScheduleContainer] createBooking:", err);
    } finally {
      setCreating(false);
    }
  }, [creating, navigate]);

  return (
    <Box sx={{ position: "relative", height: "100%", overflow: "hidden" }}>
      <ScheduleContainer
        repository={scheduleRepository}
        onEntryClick={handleEntryClick}
      />

      {capabilities.canCreateEvent && (
        <Tooltip title="Новий івент" placement="left">
          <Box
            sx={{
              position: "fixed",
              bottom: { xs: 80, md: 28 },
              right: { xs: 16, md: 28 },
              zIndex: 1300,
            }}
          >
            <Fab
              color="primary"
              onClick={handleCreate}
              disabled={creating}
              sx={{
                bgcolor: "primary.main",
                color: "#000",
                boxShadow: "0 4px 24px rgba(212,175,55,0.35)",
                "&:hover": { bgcolor: "primary.light" },
              }}
            >
              {creating
                ? <CircularProgress size={22} thickness={5} sx={{ color: "#000" }} />
                : <AddIcon />
              }
            </Fab>
          </Box>
        </Tooltip>
      )}
    </Box>
  );
}


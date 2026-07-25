import { Box } from "@mui/material";
import { Outlet } from "react-router";
import DynamicSidebarContainer from "../containers/DynamicSidebarContainer";
import NavigationProvider from "../providers/NavigationProvider";

export default function MainLayout() {
  return (
    <NavigationProvider>
      <Box sx={{
        display: "flex",
        minHeight: "100vh",
        background: "radial-gradient(circle at top left, #1a1a2e 0%, #0a0a0a 60%, #000000 100%)",
        backgroundAttachment: "fixed",
      }}>
        <DynamicSidebarContainer />

        <Box sx={{
          flexGrow: 1,
          p: { xs: 1, sm: 3, md: 4 },
          width: "100%",
        }}>
          <Outlet />
        </Box>
      </Box>
    </NavigationProvider>
  );
}

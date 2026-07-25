import { Box, Paper, Stack, Typography } from "@mui/material";

/**
 * Wrapper-картка для полів робочої області.
 *
 * @param {{ children: React.ReactNode, title: string, icon: React.ReactNode, focusRef?: React.RefObject, noPadding?: boolean }} props
 */
export default function SmartCard({ children, title, icon, focusRef, noPadding = false }) {
  const handleClick = (e) => {
    if (e.target.closest("input, textarea, button, .no-focus-trigger")) return;
    focusRef?.current?.openPicker ? focusRef.current.openPicker() : focusRef?.current?.focus();
  };

  return (
    <Paper
      onClick={handleClick}
      sx={{
        p: noPadding ? 0 : 3,
        height: "100%",
        cursor: focusRef ? "text" : "default",
        position: "relative",
        overflow: "hidden",
        bgcolor: "rgba(255, 255, 255, 0.02)",
        backdropFilter: "blur(10px)",
        borderRadius: "16px",
        border: "1px solid rgba(255,255,255,0.06)",
        transition: "box-shadow 0.25s ease, border-color 0.25s ease",
        "&:hover, &:focus-within": {
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          borderColor: "rgba(212, 175, 55, 0.25)",
        },
      }}
    >
      {/* Left accent line */}
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "3px",
          backgroundColor: "primary.main",
          opacity: 0.7,
        }}
      />
      <Box sx={{ p: noPadding ? 3 : 0, pb: noPadding ? 2 : 2.5 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          <Box sx={{ color: "primary.main", display: "flex" }}>{icon}</Box>
          <Typography
            variant="caption"
            sx={{
              textTransform: "uppercase",
              letterSpacing: 1.2,
              fontWeight: 700,
              color: "text.secondary",
            }}
          >
            {title}
          </Typography>
        </Stack>
      </Box>
      {children}
    </Paper>
  );
}

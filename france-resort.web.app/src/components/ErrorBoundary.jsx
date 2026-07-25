import { Component } from "react";
import { Box, Typography } from "@mui/material";

function DefaultFallback() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: 160,
        gap: 1,
        opacity: 0.5,
      }}
    >
      <Typography variant="body2">Щось пішло не так</Typography>
    </Box>
  );
}

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.error) {
      return this.props.fallback ?? <DefaultFallback />;
    }
    return this.props.children;
  }
}

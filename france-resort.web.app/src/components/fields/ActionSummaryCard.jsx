import { Box, Paper, Stack, Typography } from "@mui/material";
import { CardActionArea } from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

/**
 * Картка-кнопка навігації з іконкою та підсумком.
 *
 * @param {{ icon: React.ReactNode, title: string, summary?: string, onClick: () => void }} props
 */
export default function ActionSummaryCard({ icon, title, summary, onClick }) {
  return (
    <CardActionArea onClick={onClick} sx={{ borderRadius: "16px", height: "100%" }}>
      <Paper
        sx={{
          p: 3,
          height: "100%",
          bgcolor: "rgba(255, 255, 255, 0.02)",
          border: "1px dashed rgba(255,255,255,0.15)",
          borderRadius: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transition: "all 0.3s",
          "&:hover": { borderColor: "primary.main", bgcolor: "rgba(212, 175, 55, 0.05)" },
        }}
      >
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "rgba(255,255,255,0.05)", color: "primary.main", display: "flex" }}>
            {icon}
          </Box>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>{title}</Typography>
            <Typography variant="body2" color="text.secondary">{summary || "Не обрано"}</Typography>
          </Box>
        </Stack>
        <ArrowForwardIosIcon sx={{ fontSize: 16, opacity: 0.5 }} />
      </Paper>
    </CardActionArea>
  );
}

import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router";

export default function Page403() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, px: 2 }}>
      <Box sx={{ textAlign: "center" }}>
        <Typography variant="h1" fontWeight={800} sx={{ lineHeight: 1, fontSize: "6rem", color: "primary.main" }}>
          403
        </Typography>
        <Typography variant="h6" fontWeight={600} sx={{ mt: 1 }}>
          Доступ заборонено
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 340 }}>
          У вас недостатньо прав для перегляду цієї сторінки. Зверніться до адміністратора.
        </Typography>
      </Box>
      <Button variant="outlined" onClick={() => navigate(-1)}>
        Назад
      </Button>
    </Box>
  );
}

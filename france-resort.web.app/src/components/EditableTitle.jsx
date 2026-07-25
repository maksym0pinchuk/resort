import { useState, useEffect } from "react";
import { TextField, Typography, Box, InputAdornment, IconButton } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

export default function EditableTitle({
  value,
  onSave,
  placeholder = "Без назви",
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  // Синхронізація, якщо значення змінилося ззовні
  useEffect(() => {
    setDraft(value);
  }, [value]);

  const startEdit = () => {
    setDraft(value);
    setEditing(true);
  };

  const handleSave = () => {
    if (draft !== value) {
      onSave(draft);
    }
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(value);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      handleCancel();
    }
  };

  if (!editing) {
    return (
      <Typography
        variant="h4"
        onClick={startEdit}
        sx={{
          cursor: "text",
          fontWeight: 600,
          "&:hover": { backgroundColor: "action.hover" },
          px: 1,
          ml: -1, // компенсуємо padding, щоб текст не "стрибав" вліво
          borderRadius: 1,
          display: "inline-block",
          minWidth: "200px"
        }}
      >
        {value || placeholder}
      </Typography>
    );
  }

  return (
    <Box sx={{ py: 0.5 }}>
      <TextField
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        autoFocus
        variant="standard"
        fullWidth
        onBlur={handleSave} 
        onKeyDown={handleKeyDown}
        slotProps={{
          input: {
            sx: {
              fontSize: "2.125rem",
              fontWeight: 600,
              lineHeight: 1.235,
            },
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  color="success"
                  onClick={handleSave}
                  onMouseDown={(e) => e.preventDefault()}
                  title="Зберегти (Enter)"
                >
                  <CheckIcon />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={handleCancel}
                  onMouseDown={(e) => e.preventDefault()}
                  title="Скасувати (Esc)"
                >
                  <CloseIcon />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
    </Box>
  );
}
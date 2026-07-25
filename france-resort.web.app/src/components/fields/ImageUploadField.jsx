import { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Typography,
  LinearProgress,
  IconButton,
  Stack,
  Paper,
  Tooltip,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";

import { useRepository } from "../../hooks/useRepository";

/**
 * Компонент завантаження зображення з прев'ю.
 *
 * imageName у DTO зберігає повний логічний шлях у Firebase Storage,
 * наприклад: "offers/locations/abc123/image_1700000000000.jpg".
 * Репозиторій перетворює цей шлях на download URL через resolveFileUrl().
 *
 * @param {{
 *   value: string | null,
 *   onChange: (storagePath: string | null) => void,
 *   itemId: string,
 *   uploadFolder: string,
 * }} props
 */
export default function ImageUploadField({ value, onChange, itemId, uploadFolder }) {
  const repository = useRepository();
  const inputRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState(null);

  // ─── Resolve preview URL when value changes ──────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setPreviewUrl(null);

    if (!value) return;

    repository
      .resolveFileUrl(value)
      .then((url) => { if (!cancelled) setPreviewUrl(url); })
      .catch(() => { if (!cancelled) setPreviewUrl(null); });

    return () => { cancelled = true; };
  }, [value, repository]);

  // ─── Upload handler ──────────────────────────────────────────────────────
  const handleUpload = useCallback(
    async (file) => {
      if (!file) return;

      const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
      if (!allowed.includes(file.type)) {
        setError("Підтримуються лише JPEG, PNG, WebP, GIF");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError("Файл перевищує 5 МБ");
        return;
      }

      setError(null);
      setUploading(true);
      setUploadProgress(10);

      try {
        const folder = `${uploadFolder}/${itemId}`;
        const storagePath = repository.buildStoragePath(folder, file);

        // Показуємо локальний прев'ю одразу (не чекаємо URL від Firebase)
        const localUrl = URL.createObjectURL(file);
        setPreviewUrl(localUrl);
        setUploadProgress(40);

        // Якщо було старе зображення — видаляємо його
        if (value) {
          await repository.deleteFile(value).catch(() => {});
        }

        setUploadProgress(70);
        await repository.uploadFile(file, storagePath);
        setUploadProgress(100);

        onChange(storagePath);
      } catch (err) {
        console.error("[ImageUploadField] upload failed:", err);
        setError("Помилка завантаження. Спробуйте ще раз.");
        setPreviewUrl(null);
      } finally {
        setUploading(false);
        setUploadProgress(0);
      }
    },
    [repository, uploadFolder, itemId, value, onChange]
  );

  // ─── Delete handler ──────────────────────────────────────────────────────
  const handleDelete = useCallback(async () => {
    if (!value) return;
    try {
      await repository.deleteFile(value);
    } catch {
      // Silently ignore — file may not exist
    }
    setPreviewUrl(null);
    onChange(null);
  }, [repository, value, onChange]);

  // ─── Drag & Drop ─────────────────────────────────────────────────────────
  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };
  const handleDragLeave = () => setDragOver(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  };

  // ─── Render: image exists ─────────────────────────────────────────────────
  if (previewUrl && !uploading) {
    return (
      <Box sx={{ position: "relative", borderRadius: "12px", overflow: "hidden", lineHeight: 0 }}>
        <Box
          component="img"
          src={previewUrl}
          alt="preview"
          sx={{
            width: "100%",
            maxHeight: 260,
            objectFit: "cover",
            display: "block",
            borderRadius: "12px",
          }}
        />
        {/* Overlay on hover */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            bgcolor: "rgba(0,0,0,0)",
            borderRadius: "12px",
            transition: "background-color 0.2s",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "flex-end",
            p: 1.5,
            "&:hover": { bgcolor: "rgba(0,0,0,0.45)" },
            "& .actions": { opacity: 0, transition: "opacity 0.2s" },
            "&:hover .actions": { opacity: 1 },
          }}
        >
          <Stack className="actions" direction="row" spacing={1}>
            <Tooltip title="Замінити зображення">
              <IconButton
                size="small"
                onClick={() => inputRef.current?.click()}
                sx={{ bgcolor: "rgba(255,255,255,0.12)", backdropFilter: "blur(4px)", color: "white" }}
              >
                <CloudUploadOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Видалити зображення">
              <IconButton
                size="small"
                onClick={handleDelete}
                sx={{ bgcolor: "rgba(255,255,255,0.12)", backdropFilter: "blur(4px)", color: "error.light" }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          style={{ display: "none" }}
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />
      </Box>
    );
  }

  // ─── Render: uploading ────────────────────────────────────────────────────
  if (uploading) {
    return (
      <Box sx={{ p: 3 }}>
        <Stack spacing={1.5} sx={{ alignItems: "center" }}>
          <CloudUploadOutlinedIcon sx={{ opacity: 0.4, fontSize: 32 }} />
          <Typography variant="caption" color="text.secondary">
            Завантаження…
          </Typography>
          <LinearProgress
            variant="determinate"
            value={uploadProgress}
            sx={{
              width: "100%",
              borderRadius: 4,
              height: 4,
              bgcolor: "rgba(255,255,255,0.07)",
              "& .MuiLinearProgress-bar": { bgcolor: "primary.main" },
            }}
          />
        </Stack>
      </Box>
    );
  }

  // ─── Render: upload zone ──────────────────────────────────────────────────
  return (
    <Paper
      onClick={() => inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="no-focus-trigger"
      elevation={0}
      sx={{
        p: 4,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1.5,
        cursor: "pointer",
        border: "1px dashed",
        borderRadius: "12px",
        borderColor: dragOver ? "primary.main" : "rgba(255,255,255,0.12)",
        bgcolor: dragOver ? "rgba(212,175,55,0.06)" : "transparent",
        transition: "all 0.2s ease",
        "&:hover": {
          borderColor: "rgba(212,175,55,0.4)",
          bgcolor: "rgba(212,175,55,0.04)",
        },
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          bgcolor: "rgba(255,255,255,0.05)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "primary.main",
        }}
      >
        {dragOver ? (
          <CloudUploadOutlinedIcon />
        ) : (
          <ImageOutlinedIcon />
        )}
      </Box>
      <Typography variant="body2" fontWeight={600} color="text.secondary">
        {dragOver ? "Відпустіть для завантаження" : "Перетягніть або оберіть файл"}
      </Typography>
      <Typography variant="caption" color="text.disabled">
        JPEG, PNG, WebP · до 5 МБ
      </Typography>
      {error && (
        <Typography variant="caption" color="error.main">
          {error}
        </Typography>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        style={{ display: "none" }}
        onChange={(e) => handleUpload(e.target.files?.[0])}
      />
    </Paper>
  );
}

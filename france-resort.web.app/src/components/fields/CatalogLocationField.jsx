import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Chip,
  IconButton,
  Skeleton,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import { useRepository } from "../../hooks/useRepository";
import listFoldersForEntity from "../../../../../applications/FolderManager/listFoldersForEntity.js";
import addEntityToFolder from "../../../../../applications/FolderManager/addEntityToFolder.js";
import removeEntityFromSpecificFolder from "../../../../../applications/FolderManager/removeEntityFromSpecificFolder.js";
import listFoldersByEntityType from "../../../../../applications/FolderManager/listFoldersByEntityType.js";
import { buildFolderTree } from "../../containers/CatalogWorkspaceContainer/buildFolderTree.js";
import AssignFolderDialog from "../../containers/CatalogWorkspaceContainer/AssignFolderDialog.jsx";

/**
 * Shows where an entity lives in the catalog (can be multiple folders).
 * Allows adding to more folders and removing from individual ones.
 *
 * @param {{ itemId: string, entityType: string }} props
 */
export default function CatalogLocationField({ itemId, entityType }) {
  const repository = useRepository();
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [folderTree, setFolderTree] = useState([]);

  const refresh = useCallback(async () => {
    if (!itemId) return;
    setLoading(true);
    try {
      const result = await listFoldersForEntity({ repository, entityId: itemId });
      setLocations(result);
    } catch (err) {
      console.error("[CatalogLocationField] listFoldersForEntity:", err);
    } finally {
      setLoading(false);
    }
  }, [repository, itemId]);

  useEffect(() => { refresh(); }, [refresh]);

  async function openDialog() {
    try {
      const allFolders = await listFoldersByEntityType({ repository, entityType });
      setFolderTree(buildFolderTree(allFolders));
    } catch (err) {
      console.error("[CatalogLocationField] listFoldersByEntityType:", err);
    }
    setDialogOpen(true);
  }

  async function handleAssign(folderId) {
    try {
      await addEntityToFolder({ repository, folderId, entityId: itemId, entityType });
      await refresh();
    } catch (err) {
      console.error("[CatalogLocationField] addEntityToFolder:", err);
    }
  }

  async function handleRemove(folderId) {
    try {
      await removeEntityFromSpecificFolder({ repository, folderId, entityId: itemId });
      await refresh();
    } catch (err) {
      console.error("[CatalogLocationField] removeEntityFromSpecificFolder:", err);
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {[0, 1].map((i) => <Skeleton key={i} variant="rounded" width={120} height={28} sx={{ borderRadius: "14px" }} />)}
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
        {locations.length === 0 && (
          <Typography variant="body2" color="text.disabled" sx={{ fontSize: "0.8125rem" }}>
            Не вказано
          </Typography>
        )}

        {locations.map(({ folder, path }) => {
          const label = [...path.map((f) => f.title || "—"), folder.title || "—"].join(" › ");
          return (
            <Chip
              key={folder.id}
              icon={<FolderOutlinedIcon sx={{ fontSize: "14px !important" }} />}
              label={label}
              size="small"
              onDelete={() => handleRemove(folder.id)}
              sx={{
                fontSize: "0.75rem",
                fontWeight: 500,
                borderRadius: "8px",
                bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
                color: "primary.main",
                border: "1px solid",
                borderColor: (t) => alpha(t.palette.primary.main, 0.2),
                "& .MuiChip-deleteIcon": { color: "primary.main", opacity: 0.5, fontSize: 14, "&:hover": { opacity: 1 } },
                "& .MuiChip-icon": { color: "primary.main", opacity: 0.7 },
              }}
            />
          );
        })}

        <Tooltip title="Додати до категорії">
          <IconButton
            size="small"
            onClick={openDialog}
            sx={{
              p: 0.5,
              color: "text.disabled",
              "&:hover": { color: "primary.main", bgcolor: (t) => alpha(t.palette.primary.main, 0.08) },
            }}
          >
            <AddOutlinedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>

      <AssignFolderDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        folderTree={folderTree}
        onAssign={handleAssign}
        onRemove={() => {}}
      />
    </>
  );
}

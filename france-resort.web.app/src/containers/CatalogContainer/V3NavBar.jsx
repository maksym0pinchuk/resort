import {
  Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, InputBase, Skeleton, TextField, Tooltip, Typography,
} from '@mui/material';
import AddIcon              from '@mui/icons-material/Add';
import DeleteOutlineIcon    from '@mui/icons-material/DeleteOutlined';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import { useCallback, useEffect, useRef, useState } from 'react';
import { OUTSIDE_MENU_ID } from '../../../../../applications/catalog/CatalogNavigation/index.js';

// ─── Inline-editable label (tab or chip) ─────────────────────────────────────

function EditableLabel({ label, color, isActive, isTab, onSelect, onRename, onRequestDelete }) {
  const [editing,   setEditing]   = useState(false);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      setEditValue(label);
      setTimeout(() => inputRef.current?.select(), 0);
    }
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const commitEdit = () => {
    setEditing(false);
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== label) onRename(trimmed);
  };

  if (isTab) {
    return (
      <Box
        sx={{
          display:      'flex',
          alignItems:   'center',
          gap:          0.25,
          px:           1.5,
          py:           '6px',
          cursor:       'pointer',
          borderBottom: isActive ? `2px solid ${color}` : '2px solid transparent',
          color:        isActive ? color : 'text.secondary',
          fontWeight:   isActive ? 700 : 500,
          fontSize:     '0.82rem',
          transition:   'color 0.15s, border-color 0.15s',
          userSelect:   'none',
          '&:hover':    { color: isActive ? color : 'text.primary' },
          whiteSpace:   'nowrap',
        }}
        onClick={editing ? undefined : onSelect}
      >
        {editing ? (
          <InputBase
            inputRef={inputRef}
            value={editValue}
            onChange={e => setEditValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={e => {
              if (e.key === 'Enter')  { e.preventDefault(); commitEdit(); }
              if (e.key === 'Escape') { e.preventDefault(); setEditing(false); }
            }}
            onClick={e => e.stopPropagation()}
            sx={{
              fontSize:   '0.82rem',
              fontWeight: 600,
              color:      'text.primary',
              minWidth:   60,
              maxWidth:   160,
              px:         0.5,
              borderRadius: '4px',
              bgcolor:    'rgba(255,255,255,0.08)',
              border:     `1px solid ${color}60`,
              '& input':  { p: 0 },
            }}
          />
        ) : (
          <Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 'inherit', color: 'inherit' }}>
            {label}
          </Typography>
        )}

        {isActive && !editing && (
          <>
            <Tooltip title="Перейменувати" placement="top">
              <IconButton
                size="small"
                onClick={e => { e.stopPropagation(); setEditing(true); }}
                sx={{ p: 0.2, ml: 0.25, color: 'text.disabled', '&:hover': { color } }}
              >
                <DriveFileRenameOutlineIcon sx={{ fontSize: 12 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Видалити меню" placement="top">
              <IconButton
                size="small"
                onClick={e => { e.stopPropagation(); onRequestDelete(); }}
                sx={{ p: 0.2, color: 'text.disabled', '&:hover': { color: 'error.light' } }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 12 }} />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Box>
    );
  }

  // ── Chip style (categories) ───────────────────────────────────────────────
  if (editing) {
    return (
      <InputBase
        inputRef={inputRef}
        value={editValue}
        onChange={e => setEditValue(e.target.value)}
        onBlur={commitEdit}
        onKeyDown={e => {
          if (e.key === 'Enter')  { e.preventDefault(); commitEdit(); }
          if (e.key === 'Escape') { e.preventDefault(); setEditing(false); }
        }}
        sx={{
          fontSize:   '0.75rem',
          fontWeight: 600,
          color:      'text.primary',
          minWidth:   60,
          maxWidth:   140,
          px:         0.75,
          py:         '2px',
          borderRadius: '8px',
          bgcolor:    'rgba(255,255,255,0.08)',
          border:     `1px solid ${color}60`,
          '& input':  { p: 0 },
        }}
      />
    );
  }

  const chipLabel = isActive ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
      <Box component="span">{label}</Box>
      <Tooltip title="Перейменувати" placement="top">
        <IconButton
          size="small"
          onClick={e => { e.stopPropagation(); setEditing(true); }}
          sx={{ p: 0, ml: 0.25, color: `${color}80`, '&:hover': { color, bgcolor: 'transparent' } }}
        >
          <DriveFileRenameOutlineIcon sx={{ fontSize: 11 }} />
        </IconButton>
      </Tooltip>
      <Tooltip title="Видалити категорію" placement="top">
        <IconButton
          size="small"
          onClick={e => { e.stopPropagation(); onRequestDelete(); }}
          sx={{ p: 0, color: `${color}80`, '&:hover': { color: 'error.light', bgcolor: 'transparent' } }}
        >
          <DeleteOutlineIcon sx={{ fontSize: 11 }} />
        </IconButton>
      </Tooltip>
    </Box>
  ) : label;

  return (
    <Chip
      label={chipLabel}
      size="small"
      variant={isActive ? 'filled' : 'outlined'}
      onClick={onSelect}
      sx={{
        height:      26,
        fontSize:    '0.75rem',
        fontWeight:  isActive ? 700 : 500,
        borderRadius: '8px',
        cursor:      'pointer',
        borderColor:  isActive ? `${color}50` : 'rgba(255,255,255,0.1)',
        bgcolor:      isActive ? `${color}18` : 'transparent',
        color:        isActive ? color : 'text.secondary',
        transition:   'all 0.15s ease',
        '& .MuiChip-label': { display: 'flex', alignItems: 'center', px: isActive ? 1 : 1.5 },
        '&:hover': {
          bgcolor:     isActive ? `${color}22` : 'rgba(255,255,255,0.05)',
          borderColor: `${color}40`,
        },
      }}
    />
  );
}

// ─── Add label dialog ─────────────────────────────────────────────────────────

function AddLabelDialog({ open, title, placeholder, onConfirm, onClose }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    if (open) setValue('');
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontSize: '0.95rem', pb: 1 }}>{title}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus fullWidth size="small" variant="outlined"
          placeholder={placeholder}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') onConfirm(value); }}
          sx={{ mt: 0.5 }}
        />
      </DialogContent>
      <DialogActions>
        <Button size="small" onClick={onClose}>Скасувати</Button>
        <Button size="small" variant="contained" onClick={() => onConfirm(value)}>Створити</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Delete confirm dialog ────────────────────────────────────────────────────

function DeleteConfirmDialog({ open, label, onConfirm, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontSize: '0.95rem', pb: 1 }}>Підтвердити видалення</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary">
          Видалити <strong style={{ color: '#fff' }}>«{label}»</strong>?
          Усі дочірні вузли також будуть видалені.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button size="small" onClick={onClose}>Скасувати</Button>
        <Button size="small" color="error" variant="contained" onClick={onConfirm}>Видалити</Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export { OUTSIDE_MENU_ID };

const MENU_COLOR         = '#d4af37';
const OUTSIDE_MENU_COLOR = '#9e9e9e';
const CATEGORY_COLOR     = '#64b5f6';

/**
 * Catalog v3 navigation bar.
 *
 * Receives tree data and CRUD handlers from the parent (CatalogPage).
 * Menus (root nodes) → horizontal Tabs row.
 * Categories (children of selected menu) → Chips row.
 * Inline management: double-click rename, trash icon delete (with confirm), + add.
 *
 * @param {{
 *   tree:               import('../CatalogTreeContainer/useCatalogTree.js').CatalogNodeDTO[],
 *   loading:            boolean,
 *   createNode:         Function,
 *   renameNode:         Function,
 *   deleteNode:         Function,
 *   selectedMenuId:     string | null,
 *   onMenuSelect:       (id: string | null) => void,
 *   selectedCategoryId: string | null,
 *   onCategorySelect:   (id: string | null) => void,
 * }} props
 */
export default function CatalogV3NavBar({
  tree, loading, categoryLoading,
  createNode, renameNode, moveNode, deleteNode,
  selectedMenuId,     onMenuSelect,
  selectedCategoryId, onCategorySelect,
}) {
  const rootMenus     = tree.filter(n => n.type === 'menu');
  const selectedMenu  = rootMenus.find(n => n.id === selectedMenuId);
  const categoryNodes = selectedMenu?.children?.filter(n => n.type === 'category') ?? [];

  // A menu is "flat" when it has direct product children (no categories allowed then)
  const isFlat = !!(selectedMenu?.children ?? []).find(n => n.type === 'product');

  // ── Drag & drop state ─────────────────────────────────────────────────────
  const [dragOverMenuId, setDragOverMenuId] = useState(null);
  const [dragOverCatId,  setDragOverCatId]  = useState(null);
  const dragNodeId = useRef(null);

  const handleMenuDragStart = (e, nodeId) => {
    dragNodeId.current = nodeId;
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleMenuDragOver = (e, nodeId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (nodeId !== dragNodeId.current) setDragOverMenuId(nodeId);
  };
  const handleMenuDrop = (e, targetId) => {
    e.preventDefault();
    setDragOverMenuId(null);
    const nodeId = dragNodeId.current;
    dragNodeId.current = null;
    if (!nodeId || nodeId === targetId) return;
    const targetIdx = rootMenus.findIndex(m => m.id === targetId);
    moveNode(nodeId, null, targetIdx);
  };

  const handleCatDragStart = (e, nodeId) => {
    dragNodeId.current = nodeId;
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleCatDragOver = (e, nodeId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (nodeId !== dragNodeId.current) setDragOverCatId(nodeId);
  };
  const handleCatDrop = (e, targetId) => {
    e.preventDefault();
    setDragOverCatId(null);
    const nodeId = dragNodeId.current;
    dragNodeId.current = null;
    if (!nodeId || nodeId === targetId) return;
    const targetIdx = categoryNodes.findIndex(c => c.id === targetId);
    moveNode(nodeId, selectedMenuId, targetIdx);
  };

  // ── Add dialogs ───────────────────────────────────────────────────────────
  const [addMenuOpen,     setAddMenuOpen]     = useState(false);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);

  const handleAddMenu = async (labelValue) => {
    setAddMenuOpen(false);
    const label = labelValue.trim() || 'Нове меню';
    try {
      await createNode({ type: 'menu', entityId: crypto.randomUUID(), label, parentId: null });
    } catch (err) {
      console.error('[CatalogV3NavBar] addMenu:', err);
    }
  };

  const handleAddCategory = async (labelValue) => {
    setAddCategoryOpen(false);
    if (!selectedMenuId) return;
    const label = labelValue.trim() || 'Нова категорія';
    try {
      await createNode({ type: 'category', entityId: crypto.randomUUID(), label, parentId: selectedMenuId });
    } catch (err) {
      console.error('[CatalogV3NavBar] addCategory:', err);
    }
  };

  // ── Delete confirm ────────────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, label, isMenu }

  const requestDelete = useCallback((id, label, isMenu) => {
    setDeleteTarget({ id, label, isMenu });
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    const { id, isMenu } = deleteTarget;
    setDeleteTarget(null);
    if (isMenu && selectedMenuId === id)         onMenuSelect(null);
    if (!isMenu && selectedCategoryId === id)    onCategorySelect(null);
    try {
      await deleteNode(id);
    } catch (err) {
      console.error('[CatalogV3NavBar] deleteNode:', err);
    }
  }, [deleteTarget, selectedMenuId, selectedCategoryId, deleteNode, onMenuSelect, onCategorySelect]);

  // ── Skeleton nav (tree not yet loaded) ────────────────────────────────────
  if (loading && !tree.length) {
    return (
      <Box sx={{ flexShrink: 0, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>

        {/* Skeleton menu tabs */}
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, gap: 1.5, height: 42 }}>
          {[88, 112, 76].map((w, i) => (
            <Skeleton
              key={i} variant="rounded" width={w} height={16}
              sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '4px', flexShrink: 0 }}
            />
          ))}
        </Box>

        {/* Skeleton category chips */}
        <Box
          sx={{
            display: 'flex', alignItems: 'center', gap: 0.75,
            px: 2, py: 0.75,
            borderTop: '1px solid rgba(255,255,255,0.04)',
            bgcolor: 'rgba(255,255,255,0.015)',
          }}
        >
          {[64, 96, 72, 80].map((w, i) => (
            <Skeleton
              key={i} variant="rounded" width={w} height={26}
              sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '8px', flexShrink: 0 }}
            />
          ))}
        </Box>

      </Box>
    );
  }

  return (
    <Box sx={{ flexShrink: 0, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>

      {/* ── Menus row (tabs) ──────────────────────────────────────────────── */}
      <Box
        sx={{
          display:   'flex',
          alignItems: 'stretch',
          px:         2,
          overflowX:  'auto',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {rootMenus.map(menu => (
          <Box
            key={menu.id}
            draggable
            onDragStart={e => handleMenuDragStart(e, menu.id)}
            onDragOver={e => handleMenuDragOver(e, menu.id)}
            onDragLeave={() => setDragOverMenuId(null)}
            onDrop={e => handleMenuDrop(e, menu.id)}
            onDragEnd={() => { setDragOverMenuId(null); dragNodeId.current = null; }}
            sx={{
              display:    'flex',
              alignItems: 'stretch',
              cursor:     'grab',
              borderLeft: dragOverMenuId === menu.id
                ? `2px solid ${MENU_COLOR}`
                : '2px solid transparent',
              transition: 'border-color 0.1s',
              '&:active': { cursor: 'grabbing' },
            }}
          >
            <EditableLabel
              label={menu.label || '—'}
              color={MENU_COLOR}
              isActive={selectedMenuId === menu.id}
              isTab
              onSelect={() => onMenuSelect(menu.id)}
              onRename={label => renameNode(menu.id, label)}
              onRequestDelete={() => requestDelete(menu.id, menu.label || '—', true)}
            />
          </Box>
        ))}

        {/* "Поза меню" special tab */}
        <Box
          sx={{
            display:      'flex',
            alignItems:   'center',
            px:           1.5,
            py:           '6px',
            cursor:       'pointer',
            borderBottom: selectedMenuId === OUTSIDE_MENU_ID
              ? `2px solid ${OUTSIDE_MENU_COLOR}`
              : '2px solid transparent',
            color:      selectedMenuId === OUTSIDE_MENU_ID ? OUTSIDE_MENU_COLOR : 'text.disabled',
            fontWeight: selectedMenuId === OUTSIDE_MENU_ID ? 700 : 400,
            fontSize:   '0.82rem',
            transition: 'color 0.15s, border-color 0.15s',
            userSelect: 'none',
            whiteSpace: 'nowrap',
            fontStyle:  'italic',
            '&:hover':  { color: OUTSIDE_MENU_COLOR },
          }}
          onClick={() => onMenuSelect(OUTSIDE_MENU_ID)}
        >
          Поза меню
        </Box>

        <Tooltip title="Додати меню" placement="top">
          <IconButton
            size="small"
            onClick={() => setAddMenuOpen(true)}
            sx={{
              my: 'auto', ml: 0.5, p: 0.4,
              color: 'text.disabled',
              '&:hover': { color: MENU_COLOR },
            }}
          >
            <AddIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>

        {!rootMenus.length && !loading && (
          <Typography
            variant="body2"
            sx={{ my: 'auto', fontSize: '0.78rem', color: 'text.disabled', px: 0.5, py: 1 }}
          >
            Немає меню — додайте перше
          </Typography>
        )}
      </Box>

      {/* ── Skeleton categories row ──────────────────────────────────────── */}
      {/* Stage 2: menus loaded, no menu selected yet (auto-select pending) */}
      {categoryLoading && !selectedMenu && (
        <Box
          sx={{
            display: 'flex', alignItems: 'center', gap: 0.75,
            px: 2, py: 0.75,
            borderTop: '1px solid rgba(255,255,255,0.04)',
            bgcolor: 'rgba(255,255,255,0.015)',
          }}
        >
          {[64, 96, 72, 80].map((w, i) => (
            <Skeleton
              key={i} variant="rounded" width={w} height={26}
              sx={{ bgcolor: 'rgba(255,255,255,0.06)', borderRadius: '8px', flexShrink: 0 }}
            />
          ))}
        </Box>
      )}

      {/* ── Categories row (chips) ────────────────────────────────────────── */}
      {selectedMenu && selectedMenuId !== OUTSIDE_MENU_ID && !isFlat && (
        <Box
          sx={{
            display:   'flex',
            alignItems: 'center',
            flexWrap:   'wrap',
            gap:        0.75,
            px:         2,
            py:         0.75,
            borderTop:  '1px solid rgba(255,255,255,0.04)',
            bgcolor:    'rgba(255,255,255,0.015)',
          }}
        >
          {categoryNodes.map(cat => (
            <Box
              key={cat.id}
              draggable
              onDragStart={e => handleCatDragStart(e, cat.id)}
              onDragOver={e => handleCatDragOver(e, cat.id)}
              onDragLeave={() => setDragOverCatId(null)}
              onDrop={e => handleCatDrop(e, cat.id)}
              onDragEnd={() => { setDragOverCatId(null); dragNodeId.current = null; }}
              sx={{
                display:    'flex',
                alignItems: 'center',
                cursor:     'grab',
                borderLeft: dragOverCatId === cat.id
                  ? `2px solid ${CATEGORY_COLOR}`
                  : '2px solid transparent',
                borderRadius: '8px',
                transition: 'border-color 0.1s',
                '&:active': { cursor: 'grabbing' },
              }}
            >
              <EditableLabel
                label={cat.label || '—'}
                color={CATEGORY_COLOR}
                isActive={selectedCategoryId === cat.id}
                isTab={false}
                onSelect={() => onCategorySelect(prev => prev === cat.id ? null : cat.id)}
                onRename={label => renameNode(cat.id, label)}
                onRequestDelete={() => requestDelete(cat.id, cat.label || '—', false)}
              />
            </Box>
          ))}

          <Tooltip title="Додати категорію" placement="top">
            <IconButton
              size="small"
              onClick={() => setAddCategoryOpen(true)}
              sx={{ p: 0.3, color: 'text.disabled', '&:hover': { color: CATEGORY_COLOR } }}
            >
              <AddIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>

          {!categoryNodes.length && (
            <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>
              Немає категорій
            </Typography>
          )}
        </Box>
      )}

      {/* ── Flat-mode notice ──────────────────────────────────────────────── */}
      {selectedMenu && selectedMenuId !== OUTSIDE_MENU_ID && isFlat && (
        <Box
          sx={{
            px:        2,
            py:        0.6,
            borderTop: '1px solid rgba(255,255,255,0.04)',
            bgcolor:   'rgba(255,255,255,0.015)',
          }}
        >
          <Typography sx={{ fontSize: '0.68rem', color: 'text.disabled', fontStyle: 'italic' }}>
            Продукти додані напряму — категорії недоступні
          </Typography>
        </Box>
      )}

      {/* ── Dialogs ───────────────────────────────────────────────────────── */}
      <AddLabelDialog
        open={addMenuOpen}
        title="Нове меню"
        placeholder="Назва меню"
        onConfirm={handleAddMenu}
        onClose={() => setAddMenuOpen(false)}
      />
      <AddLabelDialog
        open={addCategoryOpen}
        title="Нова категорія"
        placeholder="Назва категорії"
        onConfirm={handleAddCategory}
        onClose={() => setAddCategoryOpen(false)}
      />
      <DeleteConfirmDialog
        open={!!deleteTarget}
        label={deleteTarget?.label ?? ''}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </Box>
  );
}

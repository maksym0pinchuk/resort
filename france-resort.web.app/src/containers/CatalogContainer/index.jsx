import { Box, Divider }  from '@mui/material';
import { useCatalogPage } from './useCatalogPage.js';
import NavPanel            from './NavPanel.jsx';
import V3NavBar            from './V3NavBar.jsx';
import Workspace           from './Workspace.jsx';

export default function CatalogContainer() {
  const {
    context, activeType, onSelect,
    showV3,
    tree, treeLoading, categoryLoading,
    selectedMenuId, selectedCategoryId, onMenuSelect, onCategorySelect,
    createNode, renameNode, moveNode, deleteNode,
    items, itemsLoading,
    v3Info,
  } = useCatalogPage();

  return (
    <Box sx={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      <NavPanel context={context} activeType={activeType} onSelect={onSelect} />

      <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {showV3 && (
          <V3NavBar
            tree={tree}
            loading={treeLoading}
            categoryLoading={categoryLoading}
            createNode={createNode}
            renameNode={renameNode}
            moveNode={moveNode}
            deleteNode={deleteNode}
            selectedMenuId={selectedMenuId}
            onMenuSelect={onMenuSelect}
            selectedCategoryId={selectedCategoryId}
            onCategorySelect={onCategorySelect}
          />
        )}

        <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <Workspace
            context={context}
            activeType={activeType}
            allItems={items}
            loading={itemsLoading}
            v3Info={v3Info}
          />
        </Box>

      </Box>
    </Box>
  );
}

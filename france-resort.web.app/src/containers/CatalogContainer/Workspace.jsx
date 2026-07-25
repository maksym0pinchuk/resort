import { Box } from '@mui/material';
import ErrorBoundary from '../../components/ErrorBoundary';
import { useCatalog }  from './useCatalog.js';
import SearchBar       from './SearchBar.jsx';
import Grid            from './Grid.jsx';
import FAB             from './FAB.jsx';

export default function Workspace({ context, activeType, allItems = [], loading = false, v3Info }) {
  const catalog = useCatalog({ allItems, loading, context, activeType });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      <Box sx={{ px: { xs: 2, md: 3 }, pt: { xs: 1.5, md: 2 }, pb: 1.5, flexShrink: 0 }}>
        <SearchBar value={catalog.query} onChange={catalog.handleQueryChange} />
      </Box>

      <ErrorBoundary>
        <Box sx={{ flexGrow: 1, overflowY: 'auto', p: { xs: 2, md: 3 } }}>
          <Grid
            items={catalog.items}
            loading={catalog.loading}
            onItemClick={catalog.openWorkspace}
            v3Info={v3Info}
          />
        </Box>
      </ErrorBoundary>

      <FAB options={catalog.createOptions} />

    </Box>
  );
}

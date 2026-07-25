import WorkspaceContainer from '../WorkspaceContainer';
import { config } from './config.js';

export default function CatalogSessionWorkspace() {
  return <WorkspaceContainer config={config} />;
}


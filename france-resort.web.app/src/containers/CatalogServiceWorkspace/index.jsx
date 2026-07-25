import WorkspaceContainer from '../WorkspaceContainer';
import { config } from './config.js';

export default function CatalogServiceWorkspace() {
  return <WorkspaceContainer config={config} />;
}


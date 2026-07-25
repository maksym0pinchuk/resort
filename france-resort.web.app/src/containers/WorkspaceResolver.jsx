import { useParams } from 'react-router';
import { workspaceRegistry } from './workspaceRegistry.js';
import Page404 from '../pages/Page404.jsx';

/**
 * WorkspaceResolver — single entry point for all workspace routes.
 *
 * Route: /workspace/:context/:entity/:id
 *
 * Reads context and entity from URL params, looks up the matching
 * workspace component from the registry, and renders it.
 * The workspace component receives the :id param via useParams() as normal.
 *
 * This keeps routing flat and domain-agnostic: the URL describes
 * "which use case to open" rather than "where in the domain hierarchy we are".
 */
export default function WorkspaceResolver() {
  const { context, entity } = useParams();
  const Component = workspaceRegistry[context]?.[entity];

  if (!Component) return <Page404 />;

  return <Component />;
}

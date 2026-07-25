/**
 * openResourceWorkspace — resolves the workspace route for a selected catalog resource.
 *
 * This is the ONLY place where context × type → route mapping lives.
 * UI components never construct workspace URLs directly.
 *
 * @param {import('../model/BusinessResource.js').BusinessResource} resource
 * @returns {string}
 */
export default function openResourceWorkspace(resource) {
  return `/workspace/${resource.context}/${resource.type}/${resource.id}`;
}

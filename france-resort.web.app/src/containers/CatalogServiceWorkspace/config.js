import NotesIcon from '@mui/icons-material/Notes';

import { entityWorkspaceApi } from '../../singletons.js';

/**
 * WorkspaceConfig: CatalogService.
 * Route: /workspace/event/service-offer/:id
 */
export const config = {
  routing: {
    paramName:   'id',
    afterDelete: '/catalog',
  },

  query: async (_, { id: offerId }) =>
    entityWorkspaceApi.viewWorkspace(offerId),

  caption: () => 'Пропозиція послуги',
  label:   (_, p) => p?.title || 'Пропозиція',

  breadcrumbs: [
    { label: 'Каталог', url: '/catalog' },
  ],

  actions: {
    update: (_, payload, { id: offerId }) =>
      entityWorkspaceApi.updateWorkspace(offerId, payload),

    delete: (_, __, { id: offerId }) =>
      entityWorkspaceApi.deleteWorkspace(offerId),
  },

  nodes: [
    {
      type:        'title',
      key:         'title',
      path:        'title',
      placeholder: 'Назва послуги',
      order:       10,
    },
    {
      type:  'text',
      key:   'notes',
      path:  'notes',
      label: 'Нотатки',
      icon:  NotesIcon,
      order: 20,
    },
  ],
};

import PeopleIcon     from '@mui/icons-material/People';
import NotesIcon      from '@mui/icons-material/Notes';

import { entityWorkspaceApi } from '../../singletons.js';

/**
 * WorkspaceConfig: EventSegmentOffer.
 * Route: /workspace/event/segment-offer/:id
 */
export const config = {
  routing: {
    paramName:   'id',
    afterDelete: '/catalog',
  },

  query: async (_, { id: offerId }) =>
    entityWorkspaceApi.viewWorkspace(offerId),

  caption: () => 'Пропозиція сегменту',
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
      placeholder: 'Назва пропозиції',
      order:       10,
    },
    {
      type:     'number',
      key:      'guestCount',
      path:     'guestCount',
      label:    'К-сть гостей',
      icon:     PeopleIcon,
      gridSize: 6,
      order:    20,
    },
    {
      type:  'text',
      key:   'notes',
      path:  'notes',
      label: 'Нотатки',
      icon:  NotesIcon,
      order: 30,
    },
  ],
};

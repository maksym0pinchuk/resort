import PeopleIcon     from '@mui/icons-material/People';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import TableRestaurantIcon from '@mui/icons-material/TableRestaurant';

import { entityWorkspaceApi } from '../../singletons.js';

const STATUS_LABELS = {
  available:   'Вільна',
  reserved:    'Зарезервована',
  maintenance: 'Обслуговування',
  closed:      'Закрита',
};

/**
 * WorkspaceConfig: Restaurant Room.
 * Route: /workspace/restaurant/room/:roomId
 */
export const config = {
  routing: {
    paramName:   'id',
    afterDelete: '/catalog',
  },

  query: async (_, { id: roomId }) =>
    entityWorkspaceApi.viewWorkspace(roomId),

  caption: () => 'Ресторанний зал',
  label:   (_, p) => p?.title || 'Зал',

  breadcrumbs: [
    { label: 'Каталог', url: '/catalog' },
  ],

  actions: {
    update: (_, payload, { id: roomId }) =>
      entityWorkspaceApi.updateWorkspace(roomId, payload),

    delete: (_, __, { id: roomId }) =>
      entityWorkspaceApi.deleteWorkspace(roomId),
  },

  nodes: [
    {
      type:        'title',
      key:         'title',
      path:        'title',
      placeholder: 'Назва залу',
      order:       10,
    },
    {
      type:     'number',
      key:      'capacity',
      path:     'capacity',
      label:    'Місткість (гостей)',
      icon:     PeopleIcon,
      gridSize: 6,
      order:    20,
    },
    {
      type:         'number',
      key:          'floorArea',
      path:         'floorArea',
      label:        'Площа',
      icon:         SquareFootIcon,
      endAdornment: 'м²',
      gridSize:     6,
      order:        30,
    },
    {
      type:  'text',
      key:   'description',
      path:  'description',
      label: 'Опис',
      order: 40,
    },
    {
      type:  'meta',
      key:   'status',
      path:  'status',
      order: 50,
      items: [
        {
          getValue: (data) => STATUS_LABELS[data.status] ?? data.status ?? null,
          icon:     TableRestaurantIcon,
        },
      ],
    },
  ],
};

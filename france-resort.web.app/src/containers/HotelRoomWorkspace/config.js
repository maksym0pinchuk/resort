import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import PeopleIcon       from '@mui/icons-material/People';
import LayersIcon       from '@mui/icons-material/Layers';
import SquareFootIcon   from '@mui/icons-material/SquareFoot';

import { entityWorkspaceApi } from '../../singletons.js';

const STATUS_LABELS = {
  available:   'Вільна',
  occupied:    'Зайнята',
  maintenance: 'Обслуговування',
  closed:      'Закрита',
};

/**
 * WorkspaceConfig: Hotel Room.
 * Route: /workspace/hotel/room/:roomId
 */
export const config = {
  routing: {
    paramName:   'id',
    afterDelete: '/catalog',
  },

  query: async (_, { id: roomId }) =>
    entityWorkspaceApi.viewWorkspace(roomId),

  caption: () => 'Готельна кімната',
  label:   (_, p) => p?.title || 'Кімната',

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
      placeholder: 'Назва кімнати',
      order:       10,
    },
    {
      type:     'text',
      key:      'roomNumber',
      path:     'roomNumber',
      label:    'Номер кімнати',
      icon:     MeetingRoomIcon,
      gridSize: 6,
      order:    20,
    },
    {
      type:     'number',
      key:      'capacity',
      path:     'capacity',
      label:    'Місткість (гостей)',
      icon:     PeopleIcon,
      gridSize: 6,
      order:    30,
    },
    {
      type:     'number',
      key:      'floor',
      path:     'floor',
      label:    'Поверх',
      icon:     LayersIcon,
      gridSize: 6,
      order:    40,
    },
    {
      type:         'number',
      key:          'floorArea',
      path:         'floorArea',
      label:        'Площа',
      icon:         SquareFootIcon,
      endAdornment: 'м²',
      gridSize:     6,
      order:        50,
    },
    {
      type:  'text',
      key:   'description',
      path:  'description',
      label: 'Опис',
      order: 60,
    },
    {
      type:  'meta',
      key:   'status',
      path:  'status',
      order: 70,
      items: [
        {
          getValue: (data) => STATUS_LABELS[data.status] ?? data.status ?? null,
          icon:     MeetingRoomIcon,
        },
      ],
    },
  ],
};

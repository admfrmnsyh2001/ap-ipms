import { Crud } from '@lib/crud/Crud.js';
import { api } from './api.js';
import { ApiDao } from '@lib/api/ApiDao.js';
import { t } from './i18n.js';

const dao = new ApiDao(api);

export const crud = new Crud({
  dao,
  collections: [
    {
      name: 'user',
      list: {
        fields: [
          { name: 'username' },
          { name: 'email' },
          { name: 'last_name' },
          { name: 'role.name', label: t('Role') },
        ],
      },
    },
    {
      name: 'role',
      list: {
        canRemove: true,
      },
    },
    {
      name: 'location',
    },
    {
      name: 'checkpoint',
      list: {
        fields: [
          { name: 'name' },
          { name: 'location.name', label: t('Location') },
          { name: 'supervisor.name', label: t('Supervisor') },
          { name: 'shift' },
        ],
      },
    },
    {
      name: 'device',
      list: {
        fields: [{ name: 'name' }],
      },
    },
    {
      name: 'organization',
    },
    {
      name: 'driver',
    },
    {
      name: 'vehicle',
    },
  ],
});

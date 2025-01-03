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
      label: t('User'),
    },
    {
      name: 'role',
    },
  ],
});

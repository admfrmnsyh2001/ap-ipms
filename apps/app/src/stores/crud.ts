import { Crud } from '@lib/crud/Crud.js';
import { api } from './api.js';
import { ApiDao } from '@lib/api/ApiDao.js';

const dao = new ApiDao(api);

export const crud = new Crud({
  dao,
  config: {
    user: {
      list: {
        fields: {
          username: {},
          email: {},
          'role.name': {},
        },
      },
      add: {
        fields: {
          username: {},
          email: {},
          password: {},
          first_name: {},
          last_name: {},
          role: {},
        },
      },
      edit: {
        fields: {
          username: {},
          email: {},
          password: {
            required: false,
          },
          first_name: {},
          last_name: {},
          role: {},
        },
      },
    },
    role: {
      list: {
        fields: {
          name: {},
        },
      },
      form: {
        fields: {
          name: {},
        },
      },
    },
  },
});

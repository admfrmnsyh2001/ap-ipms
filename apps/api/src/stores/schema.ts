import { Schema } from '@roh/schema';

export const schema = new Schema({
  collections: [
    {
      name: 'user',
      fields: [
        { name: 'id', type: 'integer', primary: true, auto: 'increment', hidden: true },
        { name: 'username', type: 'string', required: true },
        { name: 'email', type: 'string', required: true },
        { name: 'password', type: 'string', required: true },
        { name: 'first_name', type: 'string' },
        { name: 'last_name', type: 'string' },
        { name: 'role', type: 'integer', required: true, relation: { collection: 'role', field: 'id' } },
      ],
      indexes: [
        { unique: true, fields: ['username'] },
        { unique: true, fields: ['email'] },
      ],
    },
    {
      name: 'role',
      fields: [
        { name: 'id', type: 'integer', primary: true, auto: 'increment', hidden: true },
        { name: 'name', type: 'string' },
      ],
    },
  ],
});

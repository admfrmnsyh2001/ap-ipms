import { Crud } from '@lib/crud/Crud.js';
import { api } from './api.js';
import { ApiDao } from '@lib/api/ApiDao.js';

export const crud = new Crud({ dao: new ApiDao(api) });

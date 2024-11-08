import { api } from './api.js';
import { ApiAuth } from '@lib/api/ApiAuth.js';

export const auth = new ApiAuth(api);

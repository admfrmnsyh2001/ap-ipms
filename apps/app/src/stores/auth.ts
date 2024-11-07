import { Auth } from '@lib/auth/Auth.js';
import { api } from './api.js';
import { ApiAuthAdapter } from '@lib/api/ApiAuthAdapter.js';

export const auth = new Auth(new ApiAuthAdapter(api));

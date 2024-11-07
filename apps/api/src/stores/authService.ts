import { AuthService } from '@lib/auth/AuthService.js';
import { db } from './db.js';
import { config } from './config.js';

export const authService = new AuthService({
  ...config.auth,
  db,
});

import { DirectusAuth } from '@lib/auth/DirectusAuth.js';
import { directusClient } from './directusClient.js';
import { config } from './config.js';

export const auth = new DirectusAuth(directusClient, config.authDomain);

import { authentication, createDirectus, realtime, rest } from '@directus/sdk';
import { config } from './config.js';

export const directusClient = createDirectus(config.directusBaseUrl)
  .with(
    authentication('json', {
      storage: {
        get() {
          try {
            const sess = JSON.parse(localStorage.getItem('directus_sess') ?? '');
            return sess;
          } catch {
            console.error('unparsed session');
          }
        },

        set(value) {
          localStorage.setItem('directus_sess', JSON.stringify(value));
        },
      },
    }),
  )
  .with(rest())
  .with(realtime());

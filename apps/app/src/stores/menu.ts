import type { MenuGroup } from '@lib/components/Menu.js';
import { i18n } from './i18n.js';
import { router } from './router.js';
import { Toast } from '@lib/components/Toast.js';
import { config } from './config.js';
import { auth } from './auth.js';

const t = i18n.createTranslator('menu');

export function createMenu(): MenuGroup[] {
  const groups: MenuGroup[] = [
    {
      items: [
        {
          active: () => router.ctx.path === '/',
          url: router.link('/'),
          label: t('Home'),
        },
      ],
    },

    {
      items: [
        {
          active: () => router.ctx.path.startsWith('/user'),
          url: router.link('/user'),
          label: t('User'),
        },
        {
          active: () => router.ctx.path.startsWith('/role'),
          url: router.link('/role'),
          label: t('Role'),
        },
      ],
    },

    {
      items: [
        {
          active: () => router.ctx.path.startsWith('/checkpoint'),
          url: router.link('/checkpoint'),
          label: t('Checkpoint'),
        },
        {
          active: () => router.ctx.path.startsWith('/device'),
          url: router.link('/device'),
          label: t('Device'),
        },
      ],
    },

    {
      items: [
        {
          active: () => router.ctx.path.startsWith('/organization'),
          url: router.link('/organization'),
          label: t('Organization'),
        },
        {
          active: () => router.ctx.path.startsWith('/vehicle'),
          url: router.link('/vehicle'),
          label: t('Vehicle'),
        },
        {
          active: () => router.ctx.path.startsWith('/driver'),
          url: router.link('/driver'),
          label: t('Driver'),
        },
      ],
    },

    {
      items: [
        {
          active: () => router.ctx.path.startsWith('/reports/daily'),
          url: router.link('/reports/daily'),
          label: t('Daily Report'),
        },
        {
          active: () => router.ctx.path.startsWith('/reports/monthly'),
          url: router.link('/reports/monthly'),
          label: t('Monthly Report'),
        },
      ],
    },
  ];

  if (config.dev) {
    groups.push({
      items: [
        {
          active: () => router.ctx.path.startsWith('/test'),
          label: 'Test',
          url: router.link('/test'),
        },
      ],
    });
  }

  groups.push({
    items: [
      {
        label: t('Logout'),
        onClick: async (evt) => {
          evt.preventDefault();

          await auth.logout();
          router.push('/login');

          Toast.open(t('Good bye'));
        },
      },
    ],
  });

  return groups;
}

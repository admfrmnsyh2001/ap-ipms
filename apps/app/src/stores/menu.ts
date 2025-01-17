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
      label: t('Settings'),
      icon: 'gear',
      items: [
        {
          active: () => router.ctx.path.startsWith('/user'),
          url: router.link('/user'),
          label: t('User'),
          icon: 'person',
        },
        // {
        //   active: () => router.ctx.path.startsWith('/role'),
        //   url: router.link('/role'),
        //   label: t('Role'),
        //   icon: 'people',
        // },
        // {
        //   active: () => router.ctx.path.startsWith('/location'),
        //   url: router.link('/location'),
        //   label: t('Location'),
        //   icon: 'geo',
        // },
        {
          active: () => router.ctx.path.startsWith('/checkpoint'),
          url: router.link('/checkpoint'),
          label: t('Checkpoint'),
          icon: 'clipboard-check',
        },
        {
          active: () => router.ctx.path.startsWith('/device'),
          url: router.link('/device'),
          label: t('Device'),
          icon: 'pc-display',
        },
        {
          active: () => router.ctx.path.startsWith('/config'),
          url: router.link('/config'),
          label: t('Configuration'),
          icon: 'gear',
        },
      ],
    },

    {
      label: t('Administration'),
      icon: 'person-lock',
      items: [
        {
          active: () => router.ctx.path.startsWith('/organization'),
          url: router.link('/organization'),
          label: t('Organization'),
          icon: 'diagram-3',
        },
        {
          active: () => router.ctx.path.startsWith('/vehicle'),
          url: router.link('/vehicle'),
          label: t('Vehicle'),
          icon: 'truck',
        },
        {
          active: () => router.ctx.path.startsWith('/driver'),
          url: router.link('/driver'),
          label: t('Driver'),
          icon: 'person-standing',
        },
      ],
    },

    {
      label: t('Reporting'),
      icon: 'file-earmark-bar-graph',
      items: [
        {
          active: () => router.ctx.path.startsWith('/reports/daily'),
          url: router.link('/reports/daily'),
          label: t('Daily Report'),
          icon: 'list-task',
        },
        {
          active: () => router.ctx.path.startsWith('/reports/monthly'),
          url: router.link('/reports/monthly'),
          label: t('Monthly Report'),
          icon: 'calendar',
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
        variant: 'danger',
        label: t('Logout'),
        icon: 'door-closed',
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

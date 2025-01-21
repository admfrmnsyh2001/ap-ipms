import type { MenuGroup } from '@lib/components/Menu.js';
import { i18n } from './i18n.js';
import { router } from './router.js';
import { Toast } from '@lib/components/Toast.js';
import { auth } from './auth.js';
import { ConfirmModal } from '@lib/components/ConfirmModal.js';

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
  ];

  groups.push(
    {
      label: t('Settings'),
      icon: 'gear',
      hidden: () => auth.claims()?.role.name !== 'Administrator',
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
        {
          active: () => router.ctx.path.startsWith('/local'),
          url: router.link('/local'),
          label: t('Local'),
          icon: 'geo',
        },
        {
          active: () => router.ctx.path.startsWith('/checkpoint'),
          url: router.link('/checkpoint'),
          label: t('Checkpoint'),
          icon: 'clipboard-check',
        },
        // {
        //   active: () => router.ctx.path.startsWith('/device'),
        //   url: router.link('/device'),
        //   label: t('Device'),
        //   icon: 'pc-display',
        // },
      ],
    },

    {
      label: t('Administration'),
      icon: 'person-lock',
      hidden: () => auth.claims()?.role.name !== 'Administrator',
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
        {
          active: () => router.ctx.path.startsWith('/temp'),
          url: router.link('/temp'),
          label: t('Temp'),
          icon: 'file-earmark-medical-fill',
        },
      ],
    },

    {
      label: t('Reporting'),
      icon: 'file-earmark-bar-graph',
      hidden: () => auth.claims()?.role.name !== 'Administrator',
      items: [
        {
          active: () => router.ctx.path.startsWith('/reports/daily'),
          url: router.link('/reports/daily'),
          label: t('Daily'),
          icon: 'list-task',
        },
        {
          active: () => router.ctx.path.startsWith('/reports/monthly'),
          url: router.link('/reports/monthly'),
          label: t('Monthly'),
          icon: 'calendar',
        },
      ],
    },

    {
      label: t('Supervisor'),
      icon: 'gear',
      hidden: () => auth.claims()?.role.name !== 'Supervisor',
      items: [
        {
          active: () => router.ctx.path.startsWith('/spv/approval'),
          label: t('Approval'),
          url: router.link('/spv/approval'),
        },
        {
          active: () => router.ctx.path.startsWith('/spv/bypass'),
          label: t('Pending Bypass'),
          url: router.link('/spv/bypass'),
        },
      ],
    },
  );

  // if (config.dev) {
  //   groups.push({
  //     items: [
  //       {
  //         active: () => router.ctx.path.startsWith('/test'),
  //         label: 'Test',
  //         url: router.link('/test'),
  //       },
  //     ],
  //   });
  // }

  groups.push({
    items: [
      {
        active: () => router.ctx.path.startsWith('/chgpwd'),
        label: t('Change Password'),
        url: router.link(`/chgpwd?username=${auth.claims()?.username}`),
      },
      {
        variant: 'danger',
        label: t('Logout'),
        icon: 'door-closed',
        onClick: async (evt) => {
          evt.preventDefault();

          const result = await ConfirmModal.show();
          if (!result) {
            return;
          }

          await auth.logout();
          router.push('/login');

          Toast.open(t('Good bye'));
        },
      },
    ],
  });

  return groups;
}

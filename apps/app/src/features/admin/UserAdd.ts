import { t } from '@stores/i18n.js';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import '@lib/fields/TextField.js';
import '@lib/fields/TextareaField.js';
import './DirectusLookupField.js';
import './DirectusRoleField.js';
import './CardField.js';
import { CrudForm } from './CrudForm.js';
import { directusClient } from '@stores/directusClient.js';
import { createUser, readUser, updateUser } from '@directus/sdk';
import { config } from '@stores/config.js';
import type { Rule } from '@lib/fields/Rule.js';

@customElement('a-user-add')
export class LocalAdd extends CrudForm {
  protected collection = 'user';

  protected renderLayout(): unknown {
    return html`
      <div class="row mb-3">
        <div class="col">
          <a-drole-field
            name="role"
            label=${t('Role')}
            required
          ></a-drole-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="first_name"
            label=${t('First Name')}
            required
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            name="last_name"
            label=${t('Last Name')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            name="username"
            label=${t('Username')}
            required
          ></f-text-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <a-card-field
            name="card_id"
            label=${t('Card ID')}
          ></a-card-field>
        </div>
      </div>

      <div class="row mb-3">
        <div class="col">
          <f-text-field
            type="password"
            name="password"
            label=${t('Password')}
          ></f-text-field>
        </div>

        <div class="col">
          <f-text-field
            type="password"
            name="confirm_password"
            label=${t('Confirm Password')}
            .rules=${[this.ruleConfirmPassword()]}
          ></f-text-field>
        </div>
      </div>
    `;
  }

  private ruleConfirmPassword<T>(): Rule<T> {
    return (value) => {
      if (value !== this.value?.password) {
        return t('password not match');
      }
    };
  }

  protected async load(): Promise<Record<string, unknown> | undefined> {
    if (this.kind === 'edit') {
      const key = this.router.ctx.params.key;
      const user = await directusClient.request(readUser(key));

      return {
        username: user.email.split('@')[0],
        role: user.role,
        first_name: user.first_name,
        last_name: user.last_name,
        card_id: user.description,
      };
    }
  }

  protected async submit(value: Record<string, unknown>): Promise<Record<string, string>> {
    if (this.kind === 'add') {
      const user = {
        email: `${value.username}@${config.authDomain}`,
        first_name: value.first_name as string,
        last_name: value.last_name as string,
        password: value.password as string,
        role: value.role as string,
        description: value.card_id as string,
      };
      await directusClient.request(createUser(user));
      return {};
    }

    if (this.kind === 'edit') {
      const user: Record<string, unknown> = {
        email: `${value.username}@${config.authDomain}`,
        first_name: value.first_name,
        last_name: value.last_name,
        role: value.role,
        description: value.card_id,
      };

      if (value.password) {
        user.password = value.password;
      }

      await directusClient.request(updateUser(this.router.ctx.params.key, user));
      return {};
    }

    throw new Error(`unsupported submit kind: ${this.kind}`);
  }
}

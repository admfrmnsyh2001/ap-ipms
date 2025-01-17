import { readRoles } from '@directus/sdk';
import { SelectField } from '@lib/fields/SelectField.js';
import { directusClient } from '@stores/directusClient.js';
import { customElement } from 'lit/decorators.js';

@customElement('a-drole-field')
export class DirectusRoleField extends SelectField {
  protected createOptions(): Promise<Record<string, string>> {
    return getOptions();
  }
}

let promisedOptions: Promise<Record<string, string>> | undefined = undefined;

async function getOptions() {
  if (!promisedOptions) {
    promisedOptions = (async () => {
      const roles = await directusClient.request(readRoles());
      const options: Record<string, string> = {
        '': '--',
      };

      for (const role of roles) {
        options[role.id] = role.name;
      }

      return options;
    })();
  }
  const options = await promisedOptions;
  return options;
}

import { customElement } from 'lit/decorators.js';
import { DirectusList } from './DirectusList.js';
import type { Schema } from './Schema.js';
import { html } from 'lit';
import { t } from '@stores/i18n.js';

@customElement('fw-directus-crud-list')
export class DirectusCrudList extends DirectusList {
  protected schema!: Schema;
  protected baseUrl!: string;

  protected renderTableColumns(): unknown {
    return this.schema.fields
      .filter((field) => !field.hidden)
      .map(
        (field) => html`
          <c-table-column
            name=${field.name}
            label=${t('$token', field.name)}
            align=${['integer', 'float'].includes(field.type) ? 'end' : 'start'}
          ></c-table-column>
        `,
      );
  }
}

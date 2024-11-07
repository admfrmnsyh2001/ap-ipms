import { html, LitElement } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

interface BaseItem {
  label: string;
  active?(): boolean;
  hidden?: boolean;
}

interface LinkItem extends BaseItem {
  url: string;
}

interface ButtonItem extends BaseItem {
  onClick(evt: Event): unknown;
}

export type MenuItem = LinkItem | ButtonItem;

export interface MenuGroup {
  label?: string;
  items: MenuItem[];
  hidden?: boolean;
}

function isButtonItem(item: MenuItem): item is ButtonItem {
  return 'onClick' in item;
}

function isLinkItem(item: MenuItem): item is LinkItem {
  return 'url' in item;
}

@customElement('c-menu')
export class Menu extends LitElement {
  @property({ attribute: false })
  private readonly groups: MenuGroup[] = [];

  @state()
  private selected?: MenuItem;

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  connectedCallback(): void {
    super.connectedCallback();

    document.addEventListener('router-dispatch', () => {
      this.selected = undefined;
      this.requestUpdate();
    });
  }

  protected render(): unknown {
    return html`
      <div class="p-3 pt-0" @click=${this.onClick}>
        ${this.groups.map((group) => this.renderLinkGroup(group))}
      </div>
    `;
  }

  private onClick(evt: Event) {
    this.selected = (evt.target as unknown as { item: MenuItem })?.item;
  }

  private renderLinkGroup(group: MenuGroup) {
    if (group.hidden) {
      return;
    }

    const renderTitle = () => {
      if (!group.label) {
        return;
      }

      return html`
        <div class="list-group-item list-group-item-secondary">
          ${group.label}
        </div>
      `;
    };

    return html`
      <div class="mt-3">
        <div class="list-group">
          ${renderTitle()}
          ${group.items.map((link) => this.renderLink(link))}
        </div>
      </div>
    `;
  }

  private renderLink(item: MenuItem) {
    if (item.hidden) {
      return;
    }

    const active = this.selected !== undefined ? this.selected === item : Boolean(item.active?.());

    if (isLinkItem(item)) {
      return html`
        <a href="${item.url}"
          class="list-group-item list-group-item-action ${active ? 'active' : ''}"
          .item=${item}
        >
          ${item.label}
        </a>
      `;
    }

    if (isButtonItem(item)) {
      return html`
        <button
          @click=${item.onClick} class="list-group-item list-group-item-action ${active ? 'active' : ''}"
          .item=${item}
        >
          ${item.label}
        </button>
      `;
    }
  }
}

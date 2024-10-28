import type { Router, RouteAwareElement } from '@lib/router/Router.js';
import { LitElement } from 'lit';

export abstract class BasePage extends LitElement implements RouteAwareElement {
  protected router!: Router;
  protected pageTitle?: string;
  protected pageLayout?: string;

  routeCallback(): unknown {
    return Promise.resolve();
  }

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }
}

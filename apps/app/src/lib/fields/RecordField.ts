import { customElement } from 'lit/decorators.js';
import { Field } from './Field.js';
import { html } from 'lit';

type RecordValue = Record<string, unknown>;
type RecordErrors = Record<string, string>;

@customElement('f-record-field')
export class RecordField<T extends object = RecordValue> extends Field<T> {
  static childOf(target: unknown): RecordField {
    if (!isFormElement(target)) {
      throw new Error('invalid form');
    }

    const record = target.firstElementChild;
    if (record instanceof RecordField === false) {
      throw new Error('invalid record field');
    }

    return record;
  }

  private initialValue: unknown;
  private fields: Field[] = [];

  set errors(errors: RecordErrors) {
    for (const field of this.fields) {
      field.error = errors[field.name] ?? '';
    }
  }

  get errors(): RecordErrors {
    const result: Record<string, string> = {};

    for (const field of this.fields) {
      if (field.error) {
        result[field.name] = field.error;
      }
    }

    return result;
  }

  set value(value: unknown) {
    if (this.fields.length === 0) {
      this.initialValue = value;
      return;
    }

    this.initialValue = undefined;
    const convertedValue = this.convert(value) as Record<string, unknown>;
    for (const field of this.fields) {
      field.value = convertedValue?.[field.name];
    }

    this.updateFormValue();
  }

  get value(): T | null {
    const recValue: Record<string, unknown> = {};
    for (const field of this.fields) {
      recValue[field.name] = field.value;
    }

    return recValue as T;
  }

  protected convert(value: unknown): T | null {
    return typeof value === 'object' ? (value as T) : null;
  }

  connectedCallback(): void {
    super.connectedCallback();

    this.fields = findFields(this);
    if (this.initialValue) {
      this.value = this.initialValue;
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.fields = [];
  }

  protected renderInput(): unknown {
    return html`
      <div @mutate=${this.onMutate}>
        <slot></slot>
      </div>
    `;
  }

  private onMutate(evt: Event) {
    evt.stopImmediatePropagation();

    this.validate();
    this.updateFormValue();

    this.dispatchEvent(
      new CustomEvent('mutate', {
        bubbles: true,
        composed: true,
      }),
    );
  }

  ok(): boolean {
    let ok = true;

    for (const field of this.fields) {
      const fieldOk = field.ok();
      ok = ok && fieldOk;
    }

    ok = ok && super.ok();

    return ok;
  }
}

function findFields(el: Element): Field[] {
  const result = [];

  for (const childEl of el.children) {
    if (childEl instanceof Field) result.push(childEl);
    else result.push(...findFields(childEl));
  }

  return result;
}

function isFormElement(target: unknown): target is HTMLFormElement {
  return target !== null && typeof target === 'object';
}

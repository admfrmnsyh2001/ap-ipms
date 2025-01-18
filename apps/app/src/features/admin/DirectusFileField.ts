import { uploadFiles } from '@directus/sdk';
import { Field } from '@lib/fields/Field.js';
import { config } from '@stores/config.js';
import { directusClient } from '@stores/directusClient.js';
import { html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

interface FileFieldOpts {
  accept: string;
  preview: boolean;
}

let defaultOpts: FileFieldOpts = {
  accept: '',
  preview: false,
};

@customElement('a-dfile-field')
export class DirectusFileField extends Field<string> {
  static setDefaultOptions(opts: Partial<FileFieldOpts>) {
    defaultOpts = {
      ...defaultOpts,
      ...opts,
    };
  }

  @property()
  protected accept = defaultOpts.accept;

  @property({ type: Boolean })
  protected preview = defaultOpts.preview;

  @property()
  protected headers: Record<string, string> = {};

  @state()
  private status = '';

  @state()
  private previewSrc = '';

  protected renderInput() {
    let previewSrc = this.value ? `${config.directusUrl}/assets/${this.value}` : '';
    if (this.previewSrc) {
      previewSrc = this.previewSrc;
    }

    return html`
      <div>
        <div class="border rounded overflow-hidden mb-3 text-center" ?hidden=${previewSrc === ''}>
          <img src=${previewSrc} class="w-100" style="max-width: 640px">
        </div>

        <div class="input-group ${this.error ? 'is-invalid' : ''}">
          <span class="form-control ${this.error ? 'is-invalid' : ''}"
          >
            ${this.status}
          </span>

          <button
            class="btn btn-primary"
            type="button"
            @click=${this.onBrowseClick}
          >
            Browse
          </button>
        </div>
      </div>
    `;
  }

  private onBrowseClick() {
    const fileEl = document.createElement('input');
    fileEl.type = 'file';
    fileEl.accept = this.accept;
    fileEl.click();
    fileEl.addEventListener('change', async () => {
      this.status = 'uploading...';
      const file = fileEl?.files?.[0];
      if (!file) {
        return;
      }

      try {
        const formData = new FormData();
        // formData.append('file_1_property', 'Value');
        formData.append('file', file);

        const uploadedFile = await directusClient.request(uploadFiles(formData));
        const fileId = uploadedFile?.id;

        if (!fileId) {
          throw new Error('invalid file');
        }

        if (this.preview) {
          const reader = new FileReader();
          reader.onloadend = () => {
            this.previewSrc = reader.result as string;
          };
          reader.readAsDataURL(file);
        }

        // console.log(uploadedFile);

        this.status = `${uploadedFile.filename_download} (${uploadedFile.type})`;

        this.updateValue(fileId);
      } catch (err) {
        console.error('upload err:', err);
        const errMessage = err instanceof Error ? err.message : `${err}`;
        this.error = `uploading error: ${errMessage}`;
        this.status = '';
      }
      // const formData = new FormData();
      // formData.set('bucket', this.bucket);
      // for (const file of files) {
      //   if (!file) {
      //     continue;
      //   }

      //   if (this.preview) {
      //     const reader = new FileReader();
      //     reader.onloadend = () => {
      //       this.previewSrc = reader.result as string;
      //     };
      //     reader.readAsDataURL(file);
      //   }

      //   formData.append('file', file);
      // }

      // try {
      //   const resp = await fetch(this.uploadurl, {
      //     method: 'POST',
      //     headers: {
      //       ...this.headers,
      //     },
      //     body: formData,
      //   });

      //   if (!resp.ok) {
      //     throw new Error(`${resp.status} ${resp.statusText}`);
      //   }

      //   const [file] = await resp.json();
      //   const value = `${file.bucket}/${file.id}/${file.name}`;
      //   this.updateValue(value);

      //   this.status = `${file.name} uploaded`;
      // } catch (err) {
      //   console.error('upload err:', err);
      //   const errMessage = err instanceof Error ? err.message : `${err}`;
      //   this.error = `uploading error: ${errMessage}`;
      //   this.status = '';
      // }
    });
  }

  protected onMutate(evt: Event) {
    evt.stopImmediatePropagation();
    const target = evt.target as HTMLInputElement;
    this.updateValue(target.value);
  }

  protected onKeyDown(evt: KeyboardEvent) {
    if (evt.key !== 'Enter') {
      return;
    }

    evt.stopImmediatePropagation();
    this.requestFormSubmit();
  }
}

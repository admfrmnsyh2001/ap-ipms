type ReadCallback = (v: string) => unknown;

export class CardReader {
  constructor(private cb: ReadCallback) {}

  open() {
    window.nfcTagCallback = (v) => this.cb(v);
  }

  close() {
    window.nfcTagCallback = () => undefined;
  }
}

declare global {
  interface Window {
    nfcTagCallback?: (tagData: string) => void;
  }
}

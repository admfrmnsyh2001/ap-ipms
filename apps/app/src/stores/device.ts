class Device {
  private _checkpoint?: string;

  get checkpoint(): string {
    if (this._checkpoint === undefined) {
      this._checkpoint = localStorage.getItem('checkpoint') ?? '';
    }

    return this._checkpoint;
  }

  async setCheckpoint(checkpoint: string) {
    if (!checkpoint) {
      throw new Error('invalid checkpoint');
    }

    this._checkpoint = checkpoint;
    localStorage.setItem('checkpoint', checkpoint);
  }
}

export const device = new Device();

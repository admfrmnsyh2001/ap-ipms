import type { EndpointExtensionContext } from '@directus/extensions';
import { DomainError } from '../lib/domain/DomainError.js';
import { lookupRepository } from '../lib/domain/lookupRepository.js';

export class CpEventSync {
  private running = false;

  constructor(
    private ctx: EndpointExtensionContext,
    private centralUrl: string,
    private centralToken: string,
    private localId: string,
  ) {}

  async sync() {
    if (this.running) {
      throw new DomainError('cpevent sync on progress');
    }

    try {
      this.running = true;

      const url = `${this.centralUrl}/ipms/central/cpevent?local=${this.localId}`;
      const resp = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.centralToken}`,
        },
      });

      if (!resp.ok) {
        throw new DomainError('invalid central adminevent result');
      }
      const { lastId } = await resp.json();

      const repo = await lookupRepository(this.ctx, 'cpevent');
      const rows = await repo.readByQuery({
        filter: {
          id: { _gt: lastId },
        },
        sort: ['id'],
        limit: -1,
      });

      if (rows.length === 0) {
        return;
      }

      {
        const url = `${this.centralUrl}/ipms/central/cpevent?local=${this.localId}`;
        const resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.centralToken}`,
          },
          body: JSON.stringify(rows),
        });

        if (!resp.ok) {
          throw new DomainError('invalid central cpevent result');
        }
      }
    } finally {
      this.running = false;
    }
  }
}

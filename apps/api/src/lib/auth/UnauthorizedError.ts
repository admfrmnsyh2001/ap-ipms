import { DomainError } from '@lib/fw/DomainError.js';

export class UnauthorizedError extends DomainError {
  constructor() {
    super('unauthorized');
  }
}

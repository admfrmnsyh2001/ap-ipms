import { DomainError } from './DomainError.js';

export class UnauthorizedError extends DomainError {
  constructor() {
    super('unauthorized');
  }
}

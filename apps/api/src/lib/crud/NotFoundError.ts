import { DomainError } from './DomainError.js';

export class NotFoundError extends DomainError {
  constructor(message = 'not found') {
    super(message);
  }
}

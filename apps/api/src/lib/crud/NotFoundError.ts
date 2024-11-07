import { DomainError } from '../fw/DomainError.js';

export class NotFoundError extends DomainError {
  constructor(message = 'not found') {
    super(message);
  }
}

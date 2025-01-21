import type { CheckSession } from '../CheckSession.js';

// const session = new CheckSession();
// session.organization = { id: 1, name: 'fufufafa' };
// session.vehicle = { id: 1, valid_to: '2023-01-01', type: 'car' };

class CheckRegistry {
  private session?: CheckSession;

  get(): CheckSession {
    // return session;
    if (!this.session) {
      throw new Error('undefined session');
    }

    return this.session;
  }

  set(session: CheckSession) {
    this.session = session;
  }
}

export const checkRegistry = new CheckRegistry();

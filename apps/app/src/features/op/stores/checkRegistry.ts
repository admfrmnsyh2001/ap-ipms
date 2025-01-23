import type { CheckSession } from '../CheckSession.js';

class CheckRegistry {
  private session?: CheckSession;

  get(): CheckSession {
    if (!this.session) {
      throw new Error('undefined check session');
    }

    return this.session;
  }

  set(session: CheckSession) {
    this.session = session;
  }
}

export const checkRegistry = new CheckRegistry();

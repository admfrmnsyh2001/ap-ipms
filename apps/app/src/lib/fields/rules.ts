import type { Rule } from './Rule.js';

export const phone = (message = 'invalid'): Rule<string> => {
  return (value) => {
    if (typeof value !== 'string') {
      return message;
    }

    const matches = /^[0|+]\d+$/.exec(value);
    if (!matches) {
      return message;
    }
  };
};

export const email = (message = 'invalid'): Rule<string> => {
  return (value) => {
    if (typeof value !== 'string') {
      return message;
    }

    const matches = /^[\w.]+@[\w.-]+$/.exec(value);
    if (!matches) {
      return message;
    }
  };
};

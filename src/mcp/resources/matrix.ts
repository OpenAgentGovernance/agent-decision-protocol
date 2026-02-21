import type { SessionStore } from '../store.js';

export function readMatrix(store: SessionStore) {
  return {
    contents: [{
      uri: 'adp://matrix',
      mimeType: 'application/json',
      text: JSON.stringify(store.matrix, null, 2),
    }],
  };
}

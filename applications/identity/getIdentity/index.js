import resolveCurrentIdentity from '../use-cases/resolveCurrentIdentity.js';

export default function getIdentity({ identityRepository }) {
  return {
    resolve: (session) => resolveCurrentIdentity({ identityRepository }, { session }),
  };
}

export function createTranslator(dictionary) {
  return function t(key) {
    return key.split('.').reduce((obj, k) => obj?.[k], dictionary) ?? key;
  };
}

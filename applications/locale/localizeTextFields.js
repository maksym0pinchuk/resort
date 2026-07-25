import { toLocalized } from './toLocalized.js';

const DEFAULT_TEXT_FIELDS = ['name', 'description', 'title', 'content', 'labels'];

export function localizeTextFields(input, fields = DEFAULT_TEXT_FIELDS) {
  if (Array.isArray(input)) return input.map((item) => localizeTextFields(item, fields));
  if (!isPlainObject(input)) return input;

  return Object.fromEntries(
    Object.entries(input).map(([key, value]) => {
      if (fields.includes(key)) return [key, localizeValue(value, fields)];
      return [key, localizeTextFields(value, fields)];
    }),
  );
}

function localizeValue(value, fields) {
  if (Array.isArray(value)) return value.map((item) => localizeValue(item, fields));
  if (isPlainObject(value)) return localizeTextFields(value, fields);
  return toLocalized(value);
}

function isPlainObject(value) {
  return value != null
    && typeof value === 'object'
    && !Array.isArray(value)
    && Object.getPrototypeOf(value) === Object.prototype;
}

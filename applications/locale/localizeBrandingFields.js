import { localizeTextFields } from './localizeTextFields.js';

export const BRANDING_LOCALIZED_FIELDS = ['name', 'statement', 'audience', 'label', 'description'];

export function localizeBrandingFields(input) {
  return localizeTextFields(input, BRANDING_LOCALIZED_FIELDS);
}

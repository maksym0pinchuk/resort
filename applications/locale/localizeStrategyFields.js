import { localizeTextFields } from './localizeTextFields.js';

export const STRATEGY_LOCALIZED_FIELDS = [
  'statement', 'horizon', 'areas', 'constraints', 'rationale',
  'tradeoffs', 'assumption', 'expectedLearning', 'metric', 'target',
];

export function localizeStrategyFields(input) {
  return localizeTextFields(input, STRATEGY_LOCALIZED_FIELDS);
}

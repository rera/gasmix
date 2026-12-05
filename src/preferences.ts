import {
  isRatioChoice,
  isUnitSystem,
  sanitizeDecimal,
  type RatioChoice,
  type UnitSystem,
} from './mix';

export type Preferences = {
  ratioChoice: RatioChoice;
  customRatio: string;
  unitSystem: UnitSystem;
  fuel: string;
};

export const defaultPreferences: Preferences = {
  ratioChoice: '50',
  customRatio: '',
  unitSystem: 'us',
  fuel: '',
};

export function normalizePreferences(value: unknown): Preferences {
  if (!value || typeof value !== 'object') {
    return defaultPreferences;
  }
  const record = value as Record<string, unknown>;
  return {
    ratioChoice: isRatioChoice(record.ratioChoice) ? record.ratioChoice : defaultPreferences.ratioChoice,
    customRatio: typeof record.customRatio === 'string' ? sanitizeDecimal(record.customRatio) : '',
    unitSystem: isUnitSystem(record.unitSystem) ? record.unitSystem : defaultPreferences.unitSystem,
    fuel: typeof record.fuel === 'string' ? sanitizeDecimal(record.fuel) : '',
  };
}

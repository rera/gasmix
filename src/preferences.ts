import {
  isRatioChoice,
  isUnitSystem,
  sanitizeDecimal,
  type RatioChoice,
  type UnitSystem,
} from './mix';
import { normalizeSavedSizes } from './sizes';

export type SavedSizes = {
  us: number[];
  metric: number[];
};

export type Preferences = {
  ratioChoice: RatioChoice;
  customRatio: string;
  unitSystem: UnitSystem;
  fuel: string;
  savedSizes: SavedSizes;
};

export const defaultPreferences: Preferences = {
  ratioChoice: '50',
  customRatio: '',
  unitSystem: 'us',
  fuel: '',
  savedSizes: { us: [], metric: [] },
};

export function normalizePreferences(value: unknown): Preferences {
  if (!value || typeof value !== 'object') {
    return defaultPreferences;
  }
  const record = value as Record<string, unknown>;
  const saved = record.savedSizes;
  const bag = saved && typeof saved === 'object' ? (saved as Record<string, unknown>) : {};
  return {
    ratioChoice: isRatioChoice(record.ratioChoice) ? record.ratioChoice : defaultPreferences.ratioChoice,
    customRatio: typeof record.customRatio === 'string' ? sanitizeDecimal(record.customRatio) : '',
    unitSystem: isUnitSystem(record.unitSystem) ? record.unitSystem : defaultPreferences.unitSystem,
    fuel: typeof record.fuel === 'string' ? sanitizeDecimal(record.fuel) : '',
    savedSizes: {
      us: normalizeSavedSizes('us', bag.us),
      metric: normalizeSavedSizes('metric', bag.metric),
    },
  };
}

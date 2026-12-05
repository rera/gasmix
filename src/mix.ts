/**
 * Two-stroke mix. A ratio of N:1 means N parts of fuel for 1 part of oil.
 * The fuel amount is the fuel being poured, not the finished volume.
 *
 * US: oil fluid ounces = gallons × 128 / ratio. One US gallon is 128 fl oz.
 * Metric: oil milliliters = liters × 1000 / ratio. One liter is 1000 ml.
 *
 * The result is rounded to the nearest hundredth, same as GasMix 3.
 */

export const FLUID_OUNCES_PER_GALLON = 128;
export const MILLILITERS_PER_LITER = 1000;
/** One US fluid ounce is exactly 29.5735295625 milliliters. */
export const MILLILITERS_PER_FLUID_OUNCE = 29.5735295625;

export const PRESET_RATIOS = [16, 24, 32, 40, 50] as const;
export type PresetRatio = (typeof PRESET_RATIOS)[number];
export type RatioChoice = `${PresetRatio}` | 'custom';
export type UnitSystem = 'us' | 'metric';

export type UnitCopy = {
  fuel: string;
  oil: string;
  fuelSingular: string;
  oilSymbol: string;
};

const RATIO_CHOICES = new Set<string>([...PRESET_RATIOS.map((ratio) => String(ratio)), 'custom']);

export function isRatioChoice(value: unknown): value is RatioChoice {
  return typeof value === 'string' && RATIO_CHOICES.has(value);
}

export function isUnitSystem(value: unknown): value is UnitSystem {
  return value === 'us' || value === 'metric';
}

/** Keep a numeric field as the user is typing it. */
export function sanitizeDecimal(text: string, maxWhole = 4, maxFraction = 2): string {
  const cleaned = text.replace(/,/g, '.').replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  if (dot === -1) {
    return cleaned.slice(0, maxWhole);
  }
  const whole = cleaned.slice(0, dot).slice(0, maxWhole);
  const fraction = cleaned
    .slice(dot + 1)
    .replace(/\./g, '')
    .slice(0, maxFraction);
  return `${whole}.${fraction}`;
}

/** Parse a fuel amount or a custom ratio. Empty and incomplete input is null. */
export function parseDecimal(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === '' || trimmed === '.') {
    return null;
  }
  if (!/^\d*\.?\d*$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

export function ratioFor(choice: RatioChoice, customRatio: string): number | null {
  if (choice !== 'custom') {
    const preset = Number(choice);
    return preset > 0 ? preset : null;
  }
  const parsed = parseDecimal(customRatio);
  if (parsed === null || parsed <= 0) {
    return null;
  }
  return parsed;
}

export function oilAmount(fuel: number, ratio: number, units: UnitSystem): number | null {
  if (!Number.isFinite(fuel) || fuel < 0) {
    return null;
  }
  if (!Number.isFinite(ratio) || ratio <= 0) {
    return null;
  }
  const perUnit = units === 'metric' ? MILLILITERS_PER_LITER : FLUID_OUNCES_PER_GALLON;
  const raw = (perUnit * fuel) / ratio;
  if (!Number.isFinite(raw)) {
    return null;
  }
  return Math.round(raw * 100) / 100;
}

export function oilToAdd(
  fuelText: string,
  choice: RatioChoice,
  customRatio: string,
  units: UnitSystem,
): number | null {
  const fuel = parseDecimal(fuelText);
  const ratio = ratioFor(choice, customRatio);
  if (fuel === null || ratio === null) {
    return null;
  }
  return oilAmount(fuel, ratio, units);
}

/** Step the fuel field by half a unit. Empty input starts from zero, and the result never goes below zero. */
export function stepFuelAmount(current: string, direction: 1 | -1, step = 0.5): string {
  const value = parseDecimal(current) ?? 0;
  const next = Math.round((value + direction * step) * 100) / 100;
  return formatAmount(Math.max(0, next));
}

export function formatAmount(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  if (!Number.isFinite(rounded)) {
    return '';
  }
  return String(rounded);
}

export function ratioLabel(choice: RatioChoice, customRatio: string): string {
  if (choice !== 'custom') {
    return `${choice}:1`;
  }
  const parsed = parseDecimal(customRatio);
  if (parsed === null || parsed <= 0) {
    return 'Custom';
  }
  return `${formatAmount(parsed)}:1`;
}

/**
 * Custom chip. Show the formatted ratio only while that choice is selected.
 * A preset, or a custom choice with no usable value, keeps the word.
 */
export function customChipLabel(choice: RatioChoice, customRatio: string): string {
  if (choice !== 'custom') {
    return 'Custom';
  }
  return ratioLabel('custom', customRatio);
}

/**
 * The other oil unit, shown beside the primary result.
 * US mode adds whole milliliters. Metric mode adds fluid ounces to the hundredth.
 */
export function alternateOilLabel(oil: number | null, units: UnitSystem): string | null {
  if (oil == null || !Number.isFinite(oil) || oil < 0) {
    return null;
  }
  if (units === 'us') {
    return `${Math.round(oil * MILLILITERS_PER_FLUID_OUNCE)} ml`;
  }
  const ounces = Math.round((oil / MILLILITERS_PER_FLUID_OUNCE) * 100) / 100;
  return `${formatAmount(ounces)} fl oz`;
}

export function unitCopy(units: UnitSystem): UnitCopy {
  if (units === 'metric') {
    return {
      fuel: 'liters',
      oil: 'ml',
      fuelSingular: 'liter',
      oilSymbol: 'ml',
    };
  }
  return {
    fuel: 'gallons',
    oil: 'fl oz',
    fuelSingular: 'gallon',
    oilSymbol: 'fl oz',
  };
}

import { formatAmount, parseDecimal, unitCopy, type UnitSystem } from './mix';

/** Amount segments, including the built-in can sizes. The add button hides at this cap. */
export const MAX_FUEL_SEGMENTS = 6;

export const DEFAULT_FUEL_SIZES: Record<UnitSystem, readonly number[]> = {
  us: [1, 2.5, 5],
  metric: [1, 4, 5],
};

export function canonicalAmount(value: number): number {
  return Math.round(value * 100) / 100;
}

export function sameAmount(a: number, b: number): boolean {
  return canonicalAmount(a) === canonicalAmount(b);
}

export function isDefaultFuelSize(units: UnitSystem, amount: number): boolean {
  return DEFAULT_FUEL_SIZES[units].some((size) => sameAmount(size, amount));
}

/** Saved sizes only. Defaults, duplicates, and non-positive values are dropped. */
export function normalizeSavedSizes(units: UnitSystem, value: unknown): number[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const room = MAX_FUEL_SEGMENTS - DEFAULT_FUEL_SIZES[units].length;
  const seen = new Set<number>();
  const saved: number[] = [];
  for (const item of value) {
    const parsed = typeof item === 'number' ? item : typeof item === 'string' ? parseDecimal(item) : null;
    if (parsed == null || !Number.isFinite(parsed) || parsed <= 0) {
      continue;
    }
    const amount = canonicalAmount(parsed);
    if (isDefaultFuelSize(units, amount) || seen.has(amount)) {
      continue;
    }
    seen.add(amount);
    saved.push(amount);
  }
  saved.sort((left, right) => left - right);
  return saved.slice(0, Math.max(0, room));
}

/** Defaults plus saved sizes, sorted ascending, never more than the cap. */
export function fuelSegments(units: UnitSystem, saved: readonly number[]): number[] {
  return [...DEFAULT_FUEL_SIZES[units], ...normalizeSavedSizes(units, saved)].sort((left, right) => left - right);
}

/** The segment equal to the current field, or null when nothing matches. */
export function matchingFuelSize(fuelText: string, segments: readonly number[]): number | null {
  const parsed = parseDecimal(fuelText);
  if (parsed == null) {
    return null;
  }
  return segments.find((size) => sameAmount(size, parsed)) ?? null;
}

export function canAddFuelSize(units: UnitSystem, saved: readonly number[], fuelText: string): boolean {
  const parsed = parseDecimal(fuelText);
  if (parsed == null || parsed <= 0) {
    return false;
  }
  const segments = fuelSegments(units, saved);
  if (segments.length >= MAX_FUEL_SEGMENTS) {
    return false;
  }
  return !segments.some((size) => sameAmount(size, parsed));
}

export function addSavedSize(units: UnitSystem, saved: readonly number[], fuelText: string): number[] {
  const current = normalizeSavedSizes(units, saved);
  if (!canAddFuelSize(units, current, fuelText)) {
    return current;
  }
  const parsed = parseDecimal(fuelText);
  if (parsed == null) {
    return current;
  }
  return normalizeSavedSizes(units, [...current, parsed]);
}

export function removeSavedSize(units: UnitSystem, saved: readonly number[], amount: number): number[] {
  const current = normalizeSavedSizes(units, saved);
  if (isDefaultFuelSize(units, amount)) {
    return current;
  }
  return current.filter((size) => !sameAmount(size, amount));
}

export function fuelSizeLabel(amount: number, units: UnitSystem): string {
  const copy = unitCopy(units);
  const name = sameAmount(amount, 1) ? copy.fuelSingular : copy.fuel;
  return `${formatAmount(amount)} ${name}`;
}

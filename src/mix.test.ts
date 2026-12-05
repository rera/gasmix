import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  FLUID_OUNCES_PER_GALLON,
  MILLILITERS_PER_LITER,
  PRESET_RATIOS,
  customChipLabel,
  alternateOilLabel,
  formatAmount,
  oilAmount,
  oilToAdd,
  parseDecimal,
  ratioLabel,
  sanitizeDecimal,
  stepFuelAmount,
  type RatioChoice,
} from './mix';
import { defaultPreferences, normalizePreferences } from './preferences';

describe('unit conversions', () => {
  it('uses 128 US fluid ounces per gallon', () => {
    assert.equal(FLUID_OUNCES_PER_GALLON, 128);
    assert.equal(oilAmount(1, 1, 'us'), 128);
  });

  it('uses 1000 milliliters per liter', () => {
    assert.equal(MILLILITERS_PER_LITER, 1000);
    assert.equal(oilAmount(1, 1, 'metric'), 1000);
  });
});

describe('preset ratios', () => {
  it('offers 16, 24, 32, 40, and 50 to 1', () => {
    assert.deepEqual(PRESET_RATIOS, [16, 24, 32, 40, 50]);
  });

  const oneUnit: { ratio: RatioChoice; ounces: number; milliliters: number }[] = [
    { ratio: '16', ounces: 8, milliliters: 62.5 },
    { ratio: '24', ounces: 5.33, milliliters: 41.67 },
    { ratio: '32', ounces: 4, milliliters: 31.25 },
    { ratio: '40', ounces: 3.2, milliliters: 25 },
    { ratio: '50', ounces: 2.56, milliliters: 20 },
  ];

  for (const row of oneUnit) {
    it(`1 gallon at ${row.ratio}:1 is ${row.ounces} oz`, () => {
      assert.equal(oilAmount(1, Number(row.ratio), 'us'), row.ounces);
      assert.equal(oilToAdd('1', row.ratio, '', 'us'), row.ounces);
    });

    it(`1 liter at ${row.ratio}:1 is ${row.milliliters} ml`, () => {
      assert.equal(oilAmount(1, Number(row.ratio), 'metric'), row.milliliters);
      assert.equal(oilToAdd('1', row.ratio, '', 'metric'), row.milliliters);
    });
  }
});

describe('custom ratios and larger mixes', () => {
  it('mixes a custom 25:1 in both unit systems', () => {
    assert.equal(oilAmount(1, 25, 'us'), 5.12);
    assert.equal(oilAmount(1, 25, 'metric'), 40);
    assert.equal(oilToAdd('1', 'custom', '25', 'us'), 5.12);
    assert.equal(oilToAdd('1', 'custom', '25', 'metric'), 40);
  });

  it('scales with the fuel amount', () => {
    assert.equal(oilAmount(2.5, 50, 'us'), 6.4);
    assert.equal(oilAmount(10, 40, 'us'), 32);
    assert.equal(oilAmount(5, 32, 'metric'), 156.25);
    assert.equal(oilAmount(0.5, 16, 'metric'), 31.25);
    assert.equal(oilAmount(3, 50, 'us'), 7.68);
    assert.equal(oilAmount(1.5, 32, 'us'), 6);
    assert.equal(oilAmount(4, 40, 'metric'), 100);
    assert.equal(oilAmount(7, 16, 'us'), 56);
  });

  it('rounds half-thousandths to the nearest hundredth', () => {
    assert.equal(oilAmount(1, 48, 'us'), 2.67);
    assert.equal(oilAmount(1, 3, 'us'), 42.67);
    assert.equal(oilAmount(0.1, 50, 'us'), 0.26);
    assert.equal(oilAmount(2, 45, 'metric'), 44.44);
    assert.equal(formatAmount(2.67), '2.67');
    assert.equal(formatAmount(4), '4');
    assert.equal(formatAmount(3.2), '3.2');
  });

  it('steps the fuel amount by half a unit and does not go below zero', () => {
    assert.equal(stepFuelAmount('', 1), '0.5');
    assert.equal(stepFuelAmount('2.5', 1), '3');
    assert.equal(stepFuelAmount('1', -1), '0.5');
    assert.equal(stepFuelAmount('0.2', -1), '0');
    assert.equal(stepFuelAmount('0', -1), '0');
  });

  it('treats zero fuel as zero oil', () => {
    assert.equal(oilAmount(0, 50, 'us'), 0);
    assert.equal(oilAmount(0, 50, 'metric'), 0);
    assert.equal(oilToAdd('0', '50', '', 'us'), 0);
  });
});

describe('invalid input', () => {
  it('returns null when the mix is not a finite non-negative amount', () => {
    assert.equal(oilAmount(-1, 50, 'us'), null);
    assert.equal(oilAmount(1, 0, 'us'), null);
    assert.equal(oilAmount(1, -5, 'metric'), null);
    assert.equal(oilAmount(Number.NaN, 50, 'us'), null);
    assert.equal(oilAmount(1, Number.POSITIVE_INFINITY, 'us'), null);
    assert.equal(oilAmount(Number.POSITIVE_INFINITY, 50, 'metric'), null);
    assert.equal(oilToAdd('', '50', '', 'us'), null);
    assert.equal(oilToAdd('.', '50', '', 'us'), null);
    assert.equal(oilToAdd('1', 'custom', '', 'us'), null);
    assert.equal(oilToAdd('1', 'custom', '0', 'metric'), null);
    assert.equal(oilToAdd('1', 'custom', '-2', 'us'), null);
  });
});

describe('alternate oil unit', () => {
  it('converts 2.5 gallons at 50:1 to 6.4 fl oz and 189 ml', () => {
    const oil = oilToAdd('2.5', '50', '', 'us');
    assert.equal(oil, 6.4);
    assert.equal(alternateOilLabel(oil, 'us'), '189 ml');
  });

  it('rounds milliliters to whole numbers and fluid ounces to the hundredth', () => {
    assert.equal(alternateOilLabel(6.4, 'us'), '189 ml');
    assert.equal(alternateOilLabel(0, 'us'), '0 ml');
    assert.equal(alternateOilLabel(20, 'metric'), '0.68 fl oz');
    assert.equal(alternateOilLabel(50, 'metric'), '1.69 fl oz');
    assert.equal(alternateOilLabel(null, 'us'), null);
    assert.equal(alternateOilLabel(-1, 'metric'), null);
  });
});

describe('custom chip label', () => {
  it('formats the selected custom ratio like a preset and hides it otherwise', () => {
    assert.equal(customChipLabel('custom', '25'), '25:1');
    assert.equal(customChipLabel('custom', '25.5'), '25.5:1');
    assert.equal(customChipLabel('custom', '25.50'), '25.5:1');
    assert.equal(customChipLabel('custom', '25.0'), '25:1');
    assert.equal(customChipLabel('custom', '025.500'), '25.5:1');
    assert.equal(customChipLabel('custom', '9999.99'), '9999.99:1');
    assert.equal(customChipLabel('custom', ''), 'Custom');
    assert.equal(customChipLabel('custom', '0'), 'Custom');
    assert.equal(customChipLabel('custom', '.'), 'Custom');
    assert.equal(customChipLabel('50', '25'), 'Custom');
    assert.equal(customChipLabel('16', '25.5'), 'Custom');
    assert.equal(customChipLabel('40', ''), 'Custom');
  });
});

describe('text entry', () => {
  it('keeps a single decimal and accepts a comma as a decimal point', () => {
    assert.equal(sanitizeDecimal('2,5'), '2.5');
    assert.equal(sanitizeDecimal('12a.3.9'), '12.39');
    assert.equal(sanitizeDecimal('abc'), '');
    assert.equal(sanitizeDecimal('123456.789'), '1234.78');
    assert.equal(parseDecimal('2.'), 2);
    assert.equal(parseDecimal(''), null);
    assert.equal(ratioLabel('40', ''), '40:1');
    assert.equal(ratioLabel('custom', '25.5'), '25.5:1');
    assert.equal(ratioLabel('custom', ''), 'Custom');
  });
});

describe('saved preferences', () => {
  it('falls back to 50:1 US when stored data is missing or nonsense', () => {
    assert.deepEqual(normalizePreferences(null), defaultPreferences);
    assert.deepEqual(normalizePreferences('nope'), defaultPreferences);
    assert.equal(normalizePreferences({ ratioChoice: 'nope', unitSystem: 'imperial' }).ratioChoice, '50');
    assert.equal(normalizePreferences({ unitSystem: 'imperial' }).unitSystem, 'us');
    assert.equal(normalizePreferences({ fuel: 4 }).fuel, '');
  });

  it('keeps a valid ratio, custom ratio, unit system, and fuel amount', () => {
    assert.deepEqual(
      normalizePreferences({
        ratioChoice: '16',
        customRatio: '12,5',
        unitSystem: 'metric',
        fuel: '2.50',
      }),
      {
        ratioChoice: '16',
        customRatio: '12.5',
        unitSystem: 'metric',
        fuel: '2.50',
        savedSizes: { us: [], metric: [] },
      },
    );
  });

  it('keeps saved can sizes per unit system and drops defaults, duplicates, and junk', () => {
    assert.deepEqual(
      normalizePreferences({
        savedSizes: { us: [3, '3.0', 2.5, 0, -1, 4, 1.5, 8, 9], metric: [2, 1, 'nope'] },
      }).savedSizes,
      { us: [1.5, 3, 4], metric: [2] },
    );
    assert.deepEqual(normalizePreferences({}).savedSizes, { us: [], metric: [] });
  });
});

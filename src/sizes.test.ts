import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DEFAULT_FUEL_SIZES,
  MAX_FUEL_SEGMENTS,
  addSavedSize,
  canAddFuelSize,
  fuelSegments,
  fuelSizeLabel,
  matchingFuelSize,
  removeSavedSize,
} from './sizes';

describe('fuel segments', () => {
  it('starts from the US and metric can sizes', () => {
    assert.deepEqual(DEFAULT_FUEL_SIZES.us, [1, 2.5, 5]);
    assert.deepEqual(DEFAULT_FUEL_SIZES.metric, [1, 4, 5]);
    assert.deepEqual(fuelSegments('us', []), [1, 2.5, 5]);
    assert.deepEqual(fuelSegments('metric', []), [1, 4, 5]);
  });

  it('highlights only an exact match', () => {
    const segments = fuelSegments('us', [3]);
    assert.equal(matchingFuelSize('2.5', segments), 2.5);
    assert.equal(matchingFuelSize('2.50', segments), 2.5);
    assert.equal(matchingFuelSize('3', segments), 3);
    assert.equal(matchingFuelSize('3.0', segments), 3);
    assert.equal(matchingFuelSize('2.51', segments), null);
    assert.equal(matchingFuelSize('', segments), null);
    assert.equal(matchingFuelSize('.', segments), null);
  });

  it('adds a new size once, sorted, and refuses defaults and duplicates', () => {
    assert.deepEqual(addSavedSize('us', [], '3'), [3]);
    assert.deepEqual(addSavedSize('us', [3], '3'), [3]);
    assert.deepEqual(addSavedSize('us', [3], '3.00'), [3]);
    assert.deepEqual(addSavedSize('us', [], '2.5'), []);
    assert.deepEqual(addSavedSize('us', [], '2.50'), []);
    assert.deepEqual(addSavedSize('us', [4], '0.5'), [0.5, 4]);
    assert.deepEqual(addSavedSize('metric', [], '2'), [2]);
    assert.deepEqual(addSavedSize('metric', [], '4'), []);
    assert.equal(canAddFuelSize('us', [], '3'), true);
    assert.equal(canAddFuelSize('us', [3], '3'), false);
    assert.equal(canAddFuelSize('us', [], ''), false);
    assert.equal(canAddFuelSize('us', [], '0'), false);
  });

  it('stops at six segments so the bar cannot grow without a bound', () => {
    let saved: number[] = [];
    for (const amount of ['0.5', '1.5', '3']) {
      saved = addSavedSize('us', saved, amount);
    }
    assert.deepEqual(fuelSegments('us', saved), [0.5, 1, 1.5, 2.5, 3, 5]);
    assert.equal(fuelSegments('us', saved).length, MAX_FUEL_SEGMENTS);
    assert.equal(canAddFuelSize('us', saved, '4'), false);
    assert.deepEqual(addSavedSize('us', saved, '4'), saved);
  });

  it('removes a saved size and leaves the defaults in place', () => {
    const saved = addSavedSize('us', [], '3');
    assert.deepEqual(removeSavedSize('us', saved, 3), []);
    assert.deepEqual(fuelSegments('us', removeSavedSize('us', saved, 3)), [1, 2.5, 5]);
    assert.deepEqual(removeSavedSize('us', saved, 2.5), [3]);
    assert.deepEqual(removeSavedSize('us', saved, 1), [3]);
    assert.deepEqual(removeSavedSize('metric', [2, 6], 1), [2, 6]);
    assert.deepEqual(removeSavedSize('metric', [2, 6], 6), [2]);
  });

  it('labels a segment with the unit name', () => {
    assert.equal(fuelSizeLabel(1, 'us'), '1 gallon');
    assert.equal(fuelSizeLabel(2.5, 'us'), '2.5 gallons');
    assert.equal(fuelSizeLabel(1, 'metric'), '1 liter');
    assert.equal(fuelSizeLabel(4, 'metric'), '4 liters');
  });
});

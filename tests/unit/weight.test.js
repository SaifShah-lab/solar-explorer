import { describe, expect, it } from 'vitest';
import { weightOn } from '../../client/src/weight.js';

describe('weightOn', () => {
  it.each([['Earth', 9.8, 60], ['Mars', 3.7, 22.7], ['Jupiter', 23.1, 141.4]])('60 kg on %s', (name, gravity, expected) => {
    expect(weightOn({ gravity }, 60)).toBe(expected);
  });
  it.each([0, -5, NaN])('gives no answer for the weight %s', (kg) => {
    expect(weightOn({ gravity: 9.8 }, kg)).toBeNull();
  });
});

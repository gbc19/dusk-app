import { expect, test } from 'vitest';
import { deals } from '../data';
import { venuePins } from './pins';
test('one stable venue pin represents multiple filtered offers', () => {
  const duplicate = { ...deals[0], id: 999, offer: 'Another fictional preview' };
  const pins = venuePins([deals[0], duplicate, deals[1]]);
  expect(pins).toHaveLength(2); expect(pins[0]).toMatchObject({ listing: deals[0], count: 2 });
  expect(venuePins([duplicate])[0].listing).toBe(duplicate);
});
test('conflicting coordinates for the same identity fail closed', () => {
  const conflicting = { ...deals[0], venue: { ...deals[0].venue, demoLocation: { lat: 0, lng: 0, kind: 'demo' as const } } };
  expect(venuePins([deals[0], conflicting])).toHaveLength(0);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  defaults,
  filterStays,
  sortStays,
  isFiltered,
  filtersToSearchParams,
  filtersFromSearchParams,
  available,
  estimate,
  nights,
} from '../lib/discovery';
import { stays, moods, regions } from '../lib/stays';
test('all listings have distinct routes and cover all regions and moods', () => {
  assert.ok(stays.length >= 24);
  assert.equal(filterStays(defaults).length, stays.length);
  assert.equal(new Set(stays.map((s) => s.slug)).size, stays.length);
  for (const region of regions) assert.ok(filterStays({ ...defaults, region }).length);
  for (const mood of moods) assert.ok(filterStays({ ...defaults, mood }).length);
});
test('filters combine, reset, and can produce an empty collection', () => {
  const f = {
    ...defaults,
    query: 'italy',
    type: 'Cabin',
    amenities: ['Fireplace'],
    minPrice: 150,
    maxPrice: 200,
    guests: 4,
  };
  assert.deepEqual(
    filterStays(f).map((s) => s.id),
    [1],
  );
  assert.equal(filterStays({ ...f, guests: 6 }).length, 0);
  assert.equal(filterStays({ ...f, query: 'bali' }).length, 0);
  assert.equal(filterStays({ ...f, maxPrice: 100 }).length, 0);
});
test('availability excludes overlap and allows departing on a maintenance date', () => {
  const y = new Date().getFullYear() + 1;
  const a = y + '-01-06',
    b = y + '-01-08';
  assert.ok(available(stays[0], a, b));
  assert.equal(estimate(stays[0], a, b), 370);
  assert.equal(available(stays[0], a, y + '-01-09'), false);
  assert.equal(estimate(stays[0], a, ''), 0);
  assert.equal(available(stays[0], a, a), false);
  assert.equal(available(stays[0], a, y + '-04-01'), false);
  assert.equal(nights(y + '-01-31', y + '-02-02'), 2);
});
test('isFiltered, sortStays, and URL search param round-trip work accurately', () => {
  assert.equal(isFiltered(defaults), false);
  assert.equal(isFiltered({ ...defaults, query: '   ' }), false);
  assert.equal(isFiltered({ ...defaults, mood: moods[0] }), true);

  const asc = sortStays(stays, 'price-asc');
  assert.ok(asc[0].price <= asc[asc.length - 1].price);
  const desc = sortStays(stays, 'price-desc');
  assert.ok(desc[0].price >= desc[desc.length - 1].price);
  const byRating = sortStays(stays, 'rating');
  assert.ok(byRating[0].rating >= byRating[byRating.length - 1].rating);

  const sample = {
    ...defaults,
    query: 'cabin',
    region: regions[0],
    guests: 3,
    mood: moods[0],
    sort: 'price-asc' as const,
  };
  const qs = filtersToSearchParams(sample);
  const parsed = filtersFromSearchParams(qs);
  assert.deepEqual({ ...defaults, ...parsed }, sample);
  assert.deepEqual(filtersFromSearchParams('region=Atlantis&guests=99&sort=invalid'), {});
});

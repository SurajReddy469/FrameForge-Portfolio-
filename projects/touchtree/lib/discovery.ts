import { stays, regions, moods, propertyTypes, amenities, type Stay } from './stays';
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'guests';
export type Filters = {
  query: string;
  region: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  minPrice: number;
  maxPrice: number;
  type: string;
  amenities: string[];
  mood: string;
  sort: SortOption;
};
export const defaults: Filters = {
  query: '',
  region: '',
  checkIn: '',
  checkOut: '',
  guests: 1,
  minPrice: 0,
  maxPrice: 400,
  type: '',
  amenities: [],
  mood: '',
  sort: 'featured',
};
export function isFiltered(filters: Filters) {
  return (
    filters.query.trim() !== '' ||
    filters.region !== defaults.region ||
    filters.checkIn !== defaults.checkIn ||
    filters.checkOut !== defaults.checkOut ||
    filters.guests !== defaults.guests ||
    filters.minPrice !== defaults.minPrice ||
    filters.maxPrice !== defaults.maxPrice ||
    filters.type !== defaults.type ||
    filters.mood !== defaults.mood ||
    filters.amenities.length > 0
  );
}
export function isoDate(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function tomorrow(date: string) {
  const next = new Date(date + 'T12:00:00');
  next.setDate(next.getDate() + 1);
  return isoDate(next);
}
export function nights(checkIn: string, checkOut: string) {
  return Math.round(
    (Date.parse(checkOut + 'T12:00:00Z') - Date.parse(checkIn + 'T12:00:00Z')) / 86400000,
  );
}
// Each fictional host has two recurring maintenance nights per month.
export function available(stay: Stay, checkIn: string, checkOut: string) {
  if (!checkIn && !checkOut) return true;
  const span = nights(checkIn, checkOut);
  if (!checkIn || !checkOut || checkIn < isoDate(new Date()) || !(span > 0) || span > 30) {
    return false;
  }
  const cursor = new Date(checkIn + 'T12:00:00Z');
  const blocked = 1 + ((stay.id * 7) % 26);
  for (let i = 0; i < span; i++) {
    const day = cursor.getUTCDate();
    if (day === blocked || day === blocked + 1) return false;
    cursor.setUTCDate(day + 1);
  }
  return true;
}
export function filterStays(filters: Filters) {
  const words = filters.query.toLowerCase().trim().split(/\s+/);
  return stays.filter(
    (stay) =>
      words.every((word) =>
        [stay.name, stay.location, stay.region, stay.type, stay.mood]
          .join(' ')
          .toLowerCase()
          .includes(word),
      ) &&
      (!filters.region || stay.region === filters.region) &&
      stay.guests >= filters.guests &&
      stay.price >= filters.minPrice &&
      stay.price <= filters.maxPrice &&
      (!filters.type || stay.type === filters.type) &&
      (!filters.mood || stay.mood === filters.mood) &&
      filters.amenities.every((amenity) => stay.amenities.includes(amenity)) &&
      available(stay, filters.checkIn, filters.checkOut),
  );
}
export function estimate(stay: Stay, checkIn: string, checkOut: string) {
  return available(stay, checkIn, checkOut) && checkIn && checkOut
    ? nights(checkIn, checkOut) * stay.price
    : 0;
}
export function sortStays(list: Stay[], sort: SortOption): Stay[] {
  if (sort === 'featured') return list;
  const copy = [...list];
  if (sort === 'price-asc') return copy.sort((x, y) => x.price - y.price);
  if (sort === 'price-desc') return copy.sort((x, y) => y.price - x.price);
  if (sort === 'rating') return copy.sort((x, y) => Number(y.rating) - Number(x.rating) || y.reviewCount - x.reviewCount);
  if (sort === 'guests') return copy.sort((x, y) => y.guests - x.guests || x.price - y.price);
  return copy;
}
const sortOptions: readonly SortOption[] = ['featured', 'price-asc', 'price-desc', 'rating', 'guests'];
export function filtersToSearchParams(f: Filters): string {
  const params = new URLSearchParams();
  if (f.query.trim()) params.set('q', f.query.trim());
  if (f.region) params.set('region', f.region);
  if (f.checkIn) params.set('in', f.checkIn);
  if (f.checkOut) params.set('out', f.checkOut);
  if (f.guests !== defaults.guests) params.set('guests', String(f.guests));
  if (f.minPrice !== defaults.minPrice) params.set('min', String(f.minPrice));
  if (f.maxPrice !== defaults.maxPrice) params.set('max', String(f.maxPrice));
  if (f.type) params.set('type', f.type);
  if (f.mood) params.set('mood', f.mood);
  if (f.amenities.length) params.set('amenities', f.amenities.join(','));
  if (f.sort !== defaults.sort) params.set('sort', f.sort);
  return params.toString();
}
export function filtersFromSearchParams(search: string): Partial<Filters> {
  const params = new URLSearchParams(search);
  const patch: Partial<Filters> = {};
  const q = params.get('q');
  if (q) patch.query = q;
  const region = params.get('region');
  if (region && (regions as readonly string[]).includes(region)) patch.region = region;
  const checkIn = params.get('in');
  const checkOut = params.get('out');
  if (checkIn) patch.checkIn = checkIn;
  if (checkOut) patch.checkOut = checkOut;
  const guests = Number(params.get('guests'));
  if (Number.isInteger(guests) && guests >= 1 && guests <= 6) patch.guests = guests;
  const min = params.get('min');
  if (min !== null && Number.isFinite(Number(min))) patch.minPrice = Math.max(0, Number(min));
  const max = params.get('max');
  if (max !== null && Number.isFinite(Number(max))) patch.maxPrice = Math.min(400, Number(max));
  const type = params.get('type');
  if (type && (propertyTypes as readonly string[]).includes(type)) patch.type = type;
  const mood = params.get('mood');
  if (mood && (moods as readonly string[]).includes(mood)) patch.mood = mood;
  const rawAmenities = params.get('amenities');
  if (rawAmenities) {
    const valid = rawAmenities
      .split(',')
      .filter((a) => (amenities as readonly string[]).includes(a));
    if (valid.length) patch.amenities = valid;
  }
  const sort = params.get('sort') as SortOption | null;
  if (sort && sortOptions.includes(sort)) patch.sort = sort;
  return patch;
}

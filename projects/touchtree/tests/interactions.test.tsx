import './dom';
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { render, fireEvent, screen, cleanup, act } from '@testing-library/react';
import Atlas from '../components/Atlas';
import SearchBar from '../components/SearchBar';
import Details from '../components/Details';
import { Favorite } from '../components/StayCard';
import { useDiscovery, useJournal } from '../lib/store';
import { stays } from '../lib/stays';
import { filterStays } from '../lib/discovery';
afterEach(() => {
  cleanup();
  useDiscovery.getState().reset();
  useJournal.setState({ saved: [] });
});
test('map selection filters a region, zooms and resets', () => {
  render(<Atlas />);
  fireEvent.click(screen.getByRole('button', { name: 'Explore Europe' }));
  assert.equal(useDiscovery.getState().filters.region, 'Europe');
  assert.ok(filterStays(useDiscovery.getState().filters).every((s) => s.region === 'Europe'));
  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
  fireEvent.click(screen.getByRole('button', { name: 'Reset map' }));
  assert.equal(useDiscovery.getState().filters.region, '');
  assert.equal(screen.getByRole('button', { name: 'Zoom out' }).hasAttribute('disabled'), true);
});
test('destination, guests, price and property type combine through search controls', () => {
  render(<SearchBar />);
  fireEvent.change(screen.getByLabelText('Search destinations'), { target: { value: 'Italy' } });
  fireEvent.click(screen.getByRole('button', { name: /Travelers/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Add one guest' }));
  fireEvent.click(screen.getByRole('button', { name: 'Done' }));
  fireEvent.click(screen.getByRole('button', { name: 'Filters' }));
  fireEvent.change(screen.getByLabelText('Property type'), { target: { value: 'Cabin' } });
  fireEvent.change(screen.getByLabelText('Maximum', { exact: true }), { target: { value: '200' } });
  fireEvent.click(screen.getByRole('button', { name: 'Fireplace' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show stays' }));
  assert.equal(useDiscovery.getState().filters.guests, 2);
  assert.deepEqual(
    filterStays(useDiscovery.getState().filters).map((s) => s.id),
    [1],
  );
});
test('wishlist survives storage rehydration', async () => {
  const s = stays[0];
  render(<Favorite s={s} />);
  fireEvent.click(screen.getByRole('button', { name: 'Save Pinefold Cabin to saved stays' }));
  assert.equal(
    screen.getByRole('button', { name: /Remove Pinefold/ }).getAttribute('aria-pressed'),
    'true',
  );
  const persisted = localStorage.getItem('touchtree-journal-v1');
  assert.ok(persisted?.includes(s.slug));
  await act(async () => {
    useJournal.setState({ saved: [] });
    localStorage.setItem('touchtree-journal-v1', persisted!);
    await useJournal.persist.rehydrate();
  });
  assert.deepEqual(useJournal.getState().saved, [s.slug]);
});
test('gallery navigation, invalid dates and a two-night stay preview', () => {
  render(<Details s={stays[0]} />);
  fireEvent.click(screen.getByRole('button', { name: 'Enlarge photograph 1 of Pinefold Cabin' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next photograph' }));
  assert.ok(screen.getByAltText('Gallery photograph 2 of Pinefold Cabin'));
  fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
  fireEvent.click(screen.getByRole('button', { name: 'Preview stay' }));
  assert.ok(screen.getByRole('alert'));
  const y = new Date().getFullYear() + 1;
  fireEvent.change(screen.getByLabelText('Check-in'), { target: { value: y + '-01-02' } });
  fireEvent.change(screen.getByLabelText('Check-out'), { target: { value: y + '-01-04' } });
  fireEvent.click(screen.getByRole('button', { name: 'Preview stay' }));
  assert.ok(screen.getByRole('heading', { name: 'Your stay estimate' }));
  assert.ok(screen.getByText('$370 USD'));
});

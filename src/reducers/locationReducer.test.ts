import { describe, expect, it } from 'vitest';
import { locationReducer } from './locationReducer';
import type { SavedLocation } from '../types';

const london: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.1,
  units: 'metric',
  status: 'idle',
};

describe('locationReducer', () => {
  it('ADD_LOCATION adds a location', () => {
    const state = locationReducer([], { type: 'ADD_LOCATION', payload: london });
    expect(state).toHaveLength(1);
    expect(state[0].name).toBe('London');
  });

  it('REMOVE_LOCATION removes by id', () => {
    const state = locationReducer([london], { type: 'REMOVE_LOCATION', payload: { id: '1' } });
    expect(state).toHaveLength(0);
  });

  it('FETCH_START sets loading and clears error', () => {
    const withError = { ...london, status: 'error' as const, error: 'fail' };
    const state = locationReducer([withError], { type: 'FETCH_START', payload: { id: '1' } });
    expect(state[0].status).toBe('loading');
    expect(state[0].error).toBeUndefined();
  });

  it('FETCH_SUCCESS sets success and weather', () => {
    const state = locationReducer([london], {
      type: 'FETCH_SUCCESS',
      payload: { id: '1', weather: { tempC: 12, code: 1, fetchedAt: 1000 } },
    });
    expect(state[0].status).toBe('success');
    expect(state[0].weather?.tempC).toBe(12);
  });

  it('FETCH_ERROR sets error', () => {
    const state = locationReducer([london], {
      type: 'FETCH_ERROR',
      payload: { id: '1', error: 'fail' },
    });
    expect(state[0].status).toBe('error');
    expect(state[0].error).toBe('fail');
  });

  it('default returns state', () => {
    // @ts-expect-error unknown action
    const state = locationReducer([london], { type: 'UNKNOWN' });
    expect(state).toEqual([london]);
  });
});

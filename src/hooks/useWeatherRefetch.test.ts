import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWeatherRefetch } from './useWeatherRefetch';
import type { SavedLocation } from '../types';

const london: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.1,
  units: 'metric',
  status: 'idle',
};

const mockWeather = { current: { temperature_2m: 15, weather_code: 2 } };

describe('useWeatherRefetch', () => {
  it('fetches weather and dispatches FETCH_SUCCESS', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('forecast')) {
          return Promise.resolve({ ok: true, json: () => Promise.resolve(mockWeather) });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }),
    );

    const dispatch = vi.fn();
    const setRefetchId = vi.fn();

    renderHook(() => useWeatherRefetch('1', [london], dispatch, setRefetchId));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_SUCCESS',
        payload: expect.objectContaining({ id: '1' }),
      });
    });
    expect(setRefetchId).toHaveBeenCalledWith(null);
  });

  it('dispatches FETCH_ERROR on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, statusText: 'Bad' }));
    const dispatch = vi.fn();
    const setRefetchId = vi.fn();

    renderHook(() => useWeatherRefetch('1', [london], dispatch, setRefetchId));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'FETCH_ERROR',
        payload: expect.objectContaining({ id: '1' }),
      });
    });
  });
});

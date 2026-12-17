import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWeatherSearch } from './useWeatherSearch';

const mockGeo = { results: [{ name: 'London', latitude: 51.5, longitude: -0.1 }] };
const mockWeather = { current: { temperature_2m: 12, weather_code: 1 } };

describe('useWeatherSearch', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('fetches weather for searchParams', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('geocoding')) {
          return Promise.resolve({ ok: true, json: () => Promise.resolve(mockGeo) });
        }
        return Promise.resolve({ ok: true, json: () => Promise.resolve(mockWeather) });
      }),
    );

    const { result } = renderHook(() => useWeatherSearch({ city: 'London', units: 'metric' }));

    await waitFor(() => expect(result.current.weather?.name).toBe('London'));
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce({ ok: false, statusText: 'Bad' }));
    const { result } = renderHook(() => useWeatherSearch({ city: 'London', units: 'metric' }));
    await waitFor(() => expect(result.current.error).toBeTruthy());
  });
});

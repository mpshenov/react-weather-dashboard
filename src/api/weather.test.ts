import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchGeoWeather, fetchWeatherByCoordinates } from './weather';

const mockGeo = {
  results: [{ name: 'London', latitude: 51.5, longitude: -0.1 }],
};
const mockWeather = {
  current: { temperature_2m: 12, weather_code: 1 },
};

describe('api/weather', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetchGeoWeather returns weather for a city', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockGeo) })
        .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockWeather) }),
    );

    const result = await fetchGeoWeather('London', 'metric', new AbortController().signal);
    expect(result.name).toBe('London');
    expect(result.temp).toBe(12);
  });

  it('fetchGeoWeather throws if city not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ results: [] }) }),
    );
    await expect(
      fetchGeoWeather('Unknown', 'metric', new AbortController().signal),
    ).rejects.toThrow('not found');
  });

  it('fetchWeatherByCoordinates returns temp and code', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockWeather) }),
    );
    const result = await fetchWeatherByCoordinates(
      51.5,
      -0.1,
      'metric',
      new AbortController().signal,
    );
    expect(result.temp).toBe(12);
    expect(result.code).toBe(1);
  });
});

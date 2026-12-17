import { useState, useEffect } from 'react';
import { fetchGeoWeather } from '../api/weather';
import type { Units, WeatherResult } from '../types';

export function useWeatherSearch(searchParams: { city: string; units: Units } | null) {
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!searchParams) return;
    const controller = new AbortController();
    const { city, units } = searchParams;

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchGeoWeather(city, units, controller.signal);
        setWeather(result);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, [searchParams]);

  return { weather, loading, error };
}

import { useEffect } from 'react';
import { fetchWeatherByCoordinates } from '../api/weather';
import type { SavedLocation, LocationsAction } from '../types';

export function useWeatherRefetch(
  refetchId: string | null,
  locations: SavedLocation[],
  dispatch: (action: LocationsAction) => void,
  setRefetchId: (id: string | null) => void
) {
  useEffect(() => {
    if (!refetchId) return;
    const location = locations.find(l => l.id === refetchId);
    if (!location) return;

    const controller = new AbortController();
    dispatch({ type: 'FETCH_START', payload: { id: location.id } });

    const run = async () => {
      try {
        const weather = await fetchWeatherByCoordinates(location.latitude, location.longitude, location.units, controller.signal);
        dispatch({ type: 'FETCH_SUCCESS', payload: { id: location.id, weather: { tempC: weather.temp, code: weather.code, fetchedAt: Date.now() } } });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        dispatch({ type: 'FETCH_ERROR', payload: { id: location.id, error: (err as Error).message } });
      } finally {
        setRefetchId(null);
      }
    };
    run();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetchId, setRefetchId]);
}
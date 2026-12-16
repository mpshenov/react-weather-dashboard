import { useEffect, useRef } from 'react';
import { fetchWeatherByCoordinates } from '../api/weather';
import type { SavedLocation, LocationsAction } from '../types';

export function useWeatherRefetch(
  refetchId: string | null,
  locations: SavedLocation[],
  dispatch: (action: LocationsAction) => void,
  setRefetchId: (id: string | null) => void,
) {
  const locationsRef = useRef(locations);
  const dispatchRef = useRef(dispatch);
  const setRefetchIdRef = useRef(setRefetchId);

  useEffect(() => {
    locationsRef.current = locations;
    dispatchRef.current = dispatch;
    setRefetchIdRef.current = setRefetchId;
  });

  useEffect(() => {
    if (!refetchId) return;
    const location = locationsRef.current.find((l) => l.id === refetchId);
    if (!location) return;

    const controller = new AbortController();
    dispatchRef.current({ type: 'FETCH_START', payload: { id: location.id } });

    const run = async () => {
      try {
        const weather = await fetchWeatherByCoordinates(
          location.latitude,
          location.longitude,
          location.units,
          controller.signal,
        );
        dispatchRef.current({
          type: 'FETCH_SUCCESS',
          payload: {
            id: location.id,
            weather: { tempC: weather.temp, code: weather.code, fetchedAt: Date.now() },
          },
        });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        dispatchRef.current({
          type: 'FETCH_ERROR',
          payload: { id: location.id, error: (err as Error).message },
        });
      } finally {
        setRefetchIdRef.current(null);
      }
    };
    run();
    return () => controller.abort();
  }, [refetchId]);
}

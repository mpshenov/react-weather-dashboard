import { fetchWeatherByCoordinates } from '../api/weather';
import type { SavedLocation, LocationsAction } from '../types';

export async function refetchLocation(
  location: SavedLocation,
  dispatch: (action: LocationsAction) => void,
  setRefetchId: (id: string | null) => void,
  signal: AbortSignal,
) {
  dispatch({ type: 'FETCH_START', payload: { id: location.id } });
  try {
    const weather = await fetchWeatherByCoordinates(location.latitude, location.longitude, location.units, signal);
    dispatch({
      type: 'FETCH_SUCCESS',
      payload: { id: location.id, weather: { tempC: weather.temp, code: weather.code, fetchedAt: Date.now() } },
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') return;
    dispatch({ type: 'FETCH_ERROR', payload: { id: location.id, error: (err as Error).message } });
  } finally {
    setRefetchId(null);
  }
}
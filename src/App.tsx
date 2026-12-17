import { useState } from 'react';
import SearchBar from './components/SearchBar';
import { SavedLocationsList } from './components/SavedLocationsList';
import { useLocationReducer } from './reducers/locationReducer';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { useWeatherRefetch } from './hooks/useWeatherRefetch.ts';
import type { Units, SavedLocation } from './types';
import { BuggyComponent } from './components/BuggyComponent';

export function App() {
  const [searchParams, setSearchParams] = useState<{ city: string; units: Units } | null>(null);
  const [refetchId, setRefetchId] = useState<string | null>(null);
  const { locations, dispatch } = useLocationReducer();
  const { weather, loading, error } = useWeatherSearch(searchParams);
  useWeatherRefetch(refetchId, locations, dispatch, setRefetchId);

  const handleSearch = (city: string, units: Units) => setSearchParams({ city, units });

  const handleAdd = () => {
    if (!weather || !searchParams) return;
    const newLocation: SavedLocation = {
      id: crypto.randomUUID(),
      name: weather.name,
      latitude: weather.latitude,
      longitude: weather.longitude,
      units: searchParams.units,
      weather: { tempC: weather.temp, code: weather.code, fetchedAt: Date.now() },
      status: 'success',
    };
    dispatch({ type: 'ADD_LOCATION', payload: newLocation });
  };

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <BuggyComponent />
      <SearchBar onSearch={handleSearch} />
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {weather && (
        <p>
          Temp: {weather.temp} {searchParams?.units === 'metric' ? '°C' : '°F'}
        </p>
      )}
      <button onClick={handleAdd}>Add</button>
      <SavedLocationsList locations={locations} dispatch={dispatch} setRefetchId={setRefetchId} />
    </main>
  );
}

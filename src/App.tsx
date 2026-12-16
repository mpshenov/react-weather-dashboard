import SearchBar from './components/SearchBar';
import { useState, useEffect } from 'react';
import { type Units, type SavedLocation } from './types';
import { useLocationReducer } from './reducers/locationReducer';

function BuggyComponent() {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) throw new Error('Test error');
  return <button onClick={() => setShouldThrow(true)}>Throw error</button>;
}

export function App() {
  const [searchParams, setSearchParams] = useState<{ city: string; units: Units } | null>(null);
  const [weather, setWeather] = useState<{
    name: string;
    latitude: number;
    longitude: number;
    temp: number;
    code: number;} | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchId, setRefetchId] = useState<string | null>(null);
  const { locations, dispatch } = useLocationReducer();


  useEffect(() => {
    if (!searchParams) {
      return;
    }
    const {city, units} = searchParams || {city: '', units: 'celsius' as Units};
    const temperatureUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
  
    const controller = new AbortController();

    const fetchGeoWeather = async () => {
      if (!searchParams) {
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`, { signal: controller.signal });
        if (!geoResponse.ok) {
          throw new Error(`Error fetching data: ${geoResponse.statusText}`);
        }
        const geoData = await geoResponse.json();
        if(!geoData.results || geoData.results.length === 0) {
          throw new Error(`City "${city}" not found`);
        }

        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${geoData.results[0].latitude}&longitude=${geoData.results[0].longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`, { signal: controller.signal });
        if (!weatherResponse.ok) {
          throw new Error(`Error fetching weather data: ${weatherResponse.statusText}`);
        }
        const weatherData = await weatherResponse.json();

        setWeather({
          name: geoData.results[0].name,
          latitude: geoData.results[0].latitude,
          longitude: geoData.results[0].longitude,
          temp: weatherData.current.temperature_2m,
          code: weatherData.current.weather_code,
        });
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return;
        }
        setError((error as Error).message);
      } finally {
        setLoading(false);
      }
    }

    fetchGeoWeather();
    return () => {
      controller.abort();
    }
  }, [searchParams])

  useEffect(() => {
    if(!refetchId) {
      return;
    }
    const controller = new AbortController();
    const location = locations.find(l => l.id === refetchId);
    if (!location) {
      return;
    }
    dispatch({ type: 'FETCH_START', payload: { id: location.id } });

    const tempUnit = location.units === 'metric' ? 'celsius' : 'fahrenheit';
    async function refetchWeather(location: SavedLocation) {
      try {
        const refetchWeatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code&temperature_unit=${tempUnit}`,
          { signal: controller.signal });
        if (!refetchWeatherResponse.ok) {
          throw new Error(`Error fetching weather data: ${refetchWeatherResponse.statusText}`);
        }
        const refetchWeatherData = await refetchWeatherResponse.json();
        dispatch({ type: 'FETCH_SUCCESS', payload: { id: location.id, weather: { tempC: refetchWeatherData.current.temperature_2m, code: refetchWeatherData.current.weather_code, fetchedAt: Date.now() } } });
      } catch (error) {
          if ((error as Error).name === 'AbortError') {
            return;
          }
        dispatch({ type: 'FETCH_ERROR', payload: { id: location.id, error: (error as Error).message } });
      } finally {
        setRefetchId(null);
      }
    }

    refetchWeather(location);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetchId]);

  const handleSearch = (city: string, units: Units) => {
    setSearchParams({ city, units });
  }


  const handleAdd = () => {
    if (!weather || !searchParams) {
      return;
    }

    const newLocation: SavedLocation = {
      id: crypto.randomUUID(),
      name: weather.name,
      latitude: weather.latitude,
      longitude: weather.longitude,
      units: searchParams.units,
      weather: {
        tempC: weather.temp,
        code: weather.code,
        fetchedAt: Date.now(),
      },
      status: 'success',
    };

    dispatch({ type: 'ADD_LOCATION', payload: newLocation });
  };

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <BuggyComponent />
      <SearchBar onSearch={handleSearch} />
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {weather && <p>Temp: {weather.temp} {searchParams?.units === 'metric' ? '°C' : '°F'}</p>}
      <button onClick={handleAdd}>Add</button>
      {locations && locations.map(location => (
        <div key={location.id}>
          <h2>{location.name}</h2>
          <p>Latitude: {location.latitude}</p>
          <p>Longitude: {location.longitude}</p>
          <p>Units: {location.units}</p>
          {location.weather && (
            <>
              <p>Temperature: {location.weather.tempC} °C</p>
              <p>Weather Code: {location.weather.code}</p>
              <p>Fetched At: {new Date(location.weather.fetchedAt).toLocaleString()}</p>
            </>
          )}
          <p>Status: {location.status}</p>
          {location.error && <p>Error: {location.error}</p>}
          <button onClick={() => setRefetchId(location.id)}>Fetch Weather</button>
          <button onClick={() => dispatch({ type: 'REMOVE_LOCATION', payload: { id: location.id } })}>Remove</button>
        </div>
      ))}
    </main>
  );
}


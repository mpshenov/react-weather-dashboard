import SearchBar from './components/SearchBar';
import { useState, useEffect } from 'react';
import { type Units } from './types';

export function App() {
  const [searchParams, setSearchParams] = useState<{ city: string; units: Units } | null>(null);
  const [weather, setWeather] = useState<{temp: number; code: number} | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleSearch = (city: string, units: Units) => {
    setSearchParams({ city, units });
  }

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {weather && <p>Temp: {weather.temp} {searchParams?.units === 'metric' ? '°C' : '°F'}</p>}
    </main>
  );
}

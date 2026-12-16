import {type WeatherResult} from '../types';

export async function fetchGeoWeather(
  city: string,
  units: 'metric' | 'imperial',
  signal: AbortSignal
): Promise<WeatherResult> {
  const temperatureUnit = units === 'metric' ? 'celsius' : 'fahrenheit';

  const geoResponse = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`,
    { signal }
  );
  if (!geoResponse.ok) {
    throw new Error(`Error fetching data: ${geoResponse.statusText}`);
  }
  const geoData = await geoResponse.json();
  if (!geoData.results || geoData.results.length === 0) {
    throw new Error(`City "${city}" not found`);
  }

  const weatherResponse = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${geoData.results[0].latitude}&longitude=${geoData.results[0].longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`,
    { signal }
  );
  if (!weatherResponse.ok) {
    throw new Error(`Error fetching weather data: ${weatherResponse.statusText}`);
  }
  const weatherData = await weatherResponse.json();

  return {
    name: geoData.results[0].name,
    latitude: geoData.results[0].latitude,
    longitude: geoData.results[0].longitude,
    temp: weatherData.current.temperature_2m,
    code: weatherData.current.weather_code,
  };
}

export async function fetchWeatherByCoordinates(
  latitude: number,
  longitude: number,
  units: 'metric' | 'imperial',
  signal: AbortSignal): Promise<{ temp: number; code: number }> {
  const temperatureUnit = units === 'metric' ? 'celsius' : 'fahrenheit';
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}`,
      { signal }
    );
    if (!weatherResponse.ok) {
      throw new Error(`Error fetching weather data: ${weatherResponse.statusText}`);
    }
    const weatherData = await weatherResponse.json();

    return {
      temp: weatherData.current.temperature_2m,
      code: weatherData.current.weather_code,
    };
}
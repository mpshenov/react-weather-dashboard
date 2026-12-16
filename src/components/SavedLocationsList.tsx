import type { SavedLocation, LocationsAction } from '../types';

interface Props {
  locations: SavedLocation[];
  dispatch: (action: LocationsAction) => void;
  setRefetchId: (id: string) => void;
}

export function SavedLocationsList({ locations, dispatch, setRefetchId }: Props) {
  return (
    <>
      {locations.map((location) => (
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
          <button
            onClick={() => dispatch({ type: 'REMOVE_LOCATION', payload: { id: location.id } })}
          >
            Remove
          </button>
        </div>
      ))}
    </>
  );
}

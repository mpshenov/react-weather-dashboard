export type Units = 'metric' | 'imperial';

export type OnSearchProps = {
    onSearch: (city: string, units: Units) => void;
}

export type Status = "idle" | "loading" | "success" | "error";

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number }; // cached result
  status: Status;
  error?: string;
}

export type LocationsAction =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: { id: string } }
  | { type: 'FETCH_START'; payload: { id: string } }
  | { type: 'FETCH_SUCCESS'; payload: {id: string; weather: { tempC: number; code: number; fetchedAt: number };};}
  | { type: 'FETCH_ERROR'; payload: { id: string; error: string } };
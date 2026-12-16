import { useLocalStorage } from "../hooks/useLocalStorage";
import { type SavedLocation, type LocationsAction } from "../types";

function locationReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
    switch (action.type) {
        case "ADD_LOCATION":
            return [...state, action.payload];
        case "REMOVE_LOCATION":
            return state.filter(location => location.id !== action.payload.id);
        case "FETCH_START":
            return state.map(location => {
                if (location.id === action.payload.id) {
                    return { ...location, status: "loading", error: undefined };
                }
                return location;
            });
        case "FETCH_SUCCESS":
            return state.map(location => {
                if (location.id === action.payload.id) {
                    return { ...location, status: "success", weather: action.payload.weather, error: undefined };
                }
                return location;
            });
        case "FETCH_ERROR":
            return state.map(location => {
                if (location.id === action.payload.id) {
                    return { ...location, status: "error", error: action.payload.error };
                }
                return location;
            });
        default:
            return state;
    }
}

export function useLocationReducer() {
    const [ locations, setLocations ] = useLocalStorage<SavedLocation[]>("locations", []);
    function dispatch(action: LocationsAction) {
        const newState = locationReducer(locations, action);
        setLocations(newState);
    }

    return { locations, dispatch };
}
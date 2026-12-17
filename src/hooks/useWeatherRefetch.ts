import { useEffect, useRef } from 'react';
import { refetchLocation } from './refetchLocation';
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
    const location = locationsRef.current.find(l => l.id === refetchId);
    if (!location) return;

    const controller = new AbortController();
    refetchLocation(location, dispatchRef.current, setRefetchIdRef.current, controller.signal);
    return () => controller.abort();
  }, [refetchId]);
}
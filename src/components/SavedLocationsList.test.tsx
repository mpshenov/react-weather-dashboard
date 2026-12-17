import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SavedLocationsList } from './SavedLocationsList';
import type { SavedLocation } from '../types';

const london: SavedLocation = {
  id: '1',
  name: 'London',
  latitude: 51.5,
  longitude: -0.1,
  units: 'metric',
  status: 'success',
  weather: { tempC: 12, code: 1, fetchedAt: 1000 },
};

describe('SavedLocationsList', () => {
  it('renders location name and temperature', () => {
    render(<SavedLocationsList locations={[london]} dispatch={vi.fn()} setRefetchId={vi.fn()} />);
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText(/12/u)).toBeInTheDocument();
  });

  it('calls setRefetchId on Refetch click', async () => {
    const setRefetchId = vi.fn();
    render(
      <SavedLocationsList locations={[london]} dispatch={vi.fn()} setRefetchId={setRefetchId} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /fetch weather/iu }));
    expect(setRefetchId).toHaveBeenCalledWith('1');
  });

  it('calls dispatch REMOVE_LOCATION on Remove click', async () => {
    const dispatch = vi.fn();
    render(<SavedLocationsList locations={[london]} dispatch={dispatch} setRefetchId={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /remove/iu }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_LOCATION', payload: { id: '1' } });
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const mockGeo = { results: [{ name: 'London', latitude: 51.5, longitude: -0.1 }] };
const mockWeather = { current: { temperature_2m: 12, weather_code: 1 } };

describe('App', () => {
  it('searches, adds, and displays a location', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) => {
        if (url.includes('geocoding'))
          return Promise.resolve({ ok: true, json: () => Promise.resolve(mockGeo) });
        return Promise.resolve({ ok: true, json: () => Promise.resolve(mockWeather) });
      }),
    );

    render(<App />);

    await userEvent.type(screen.getByPlaceholderText(/search/iu), 'London');
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));

    await waitFor(() => expect(screen.getByText(/12/iu)).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: /add/iu }));
    await waitFor(() => expect(screen.getByText('London')).toBeInTheDocument());
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with city and units', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByPlaceholderText(/search/iu), 'London');
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledWith('London', 'metric');
  });

  it('does not call onSearch for empty input', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('changes units', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    await userEvent.type(screen.getByPlaceholderText(/search/iu), 'London');
    await userEvent.selectOptions(screen.getByRole('combobox'), 'imperial');
    await userEvent.click(screen.getByRole('button', { name: /search/iu }));
    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });
});

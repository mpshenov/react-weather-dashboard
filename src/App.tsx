import SearchBar from './components/SearchBar';
import { type Units } from './types';

export function App() {
  const handleSearch = (city: string, units: Units) => {
    console.log(`Searching for ${city} with units ${units}`);
  }
  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={handleSearch} />
    </main>
  );
}

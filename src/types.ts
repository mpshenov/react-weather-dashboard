export type Units = 'metric' | 'imperial';

export type OnSearchProps = {
    onSearch: (city: string, units: Units) => void;
}
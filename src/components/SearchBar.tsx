import { useState } from "react";
import { type OnSearchProps, type Units } from "../types";

export default function SearchBar({ onSearch }: OnSearchProps) {
    const [searchCity, setSearchCity] = useState("");
    const [units, setUnits] = useState<Units>("metric");

    const handleUnitsChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setUnits(e.target.value as Units);
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if(!searchCity.trim()) {
            return;
        }
        onSearch(searchCity.trim(), units);
    }

    return (
        <form
            onSubmit={handleSubmit}
        >
            <input
            type="text"
            placeholder="Search for a city"
            value={searchCity}
            onChange={(e) => {
                setSearchCity(e.target.value)
            }}
            ></input>
            <label htmlFor="units-select">Units: </label>
            <select id="units-select" onChange={handleUnitsChange} value={units}>
                <option value="metric">Metric (°C)</option>
                <option value="imperial">Imperial (°F)</option>
            </select>
            <button type="submit">Search</button>
        </form>
    )
}
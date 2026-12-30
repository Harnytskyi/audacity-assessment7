
import { useState } from 'react'
import { trains } from './trains.js'
import { findTrainTrips } from './trainSearch.js'
import './App.css'

const stations = [...new Set(trains.flatMap(({ schedule }) => schedule.map(({ station }) => station)))].sort()

function getLocalDate() {
	const today = new Date()
	const year = today.getFullYear()
	const month = String(today.getMonth() + 1).padStart(2, '0')
	const day = String(today.getDate()).padStart(2, '0')

	return `${year}-${month}-${day}`
}

function StationSelect({ label, value, onChange }) {
	const [query, setQuery] = useState(value)
	const [isOpen, setIsOpen] = useState(false)
	const [activeIndex, setActiveIndex] = useState(-1)
	const filteredStations = stations.filter((station) =>
		station.toLowerCase().includes(query.toLowerCase()),
	)

	function updateQuery(nextQuery) {
		setQuery(nextQuery)
		onChange('')
		setActiveIndex(-1)
		setIsOpen(true)
	}

	function selectStation(station) {
		setQuery(station)
		onChange(station)
		setIsOpen(false)
	}

	function handleKeyDown(event) {
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault()
			setIsOpen(true)
			setActiveIndex((current) => {
				if (event.key === 'ArrowDown') return Math.min(current + 1, filteredStations.length - 1)
				return Math.max(current - 1, 0)
			})
		} else if (event.key === 'Enter' && isOpen && filteredStations.length) {
			event.preventDefault()
			selectStation(filteredStations[activeIndex < 0 ? 0 : activeIndex])
		} else if (event.key === 'Escape') {
			setQuery(value)
			setIsOpen(false)
		}
	}

	function handleBlur() {
		if (stations.includes(query)) onChange(query)
		else setQuery(value)
		setIsOpen(false)
	}

	return (
		<div className="field station-field">
			<label htmlFor={`station-${label.toLowerCase()}`}>{label}</label>
			<div className="combobox">
				<input
					id={`station-${label.toLowerCase()}`}
					type="search"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={isOpen}
					aria-controls={`station-options-${label.toLowerCase()}`}
					  aria-activedescendant={activeIndex >= 0 ? `station-option-${label.toLowerCase()}-${activeIndex}` : undefined}
					autoComplete="off"
					placeholder="Search stations"
					value={query}
					onChange={(event) => updateQuery(event.target.value)}
					  onKeyDown={handleKeyDown}
					onFocus={() => setIsOpen(true)}
					  onBlur={handleBlur}
				/>
				{isOpen && (
					<ul
						className="station-options"
						id={`station-options-${label.toLowerCase()}`}
						role="listbox"
					>
						{filteredStations.length ? filteredStations.map((station, index) => (
							<li
								key={station}
								id={`station-option-${label.toLowerCase()}-${index}`}
								className={activeIndex === index ? 'active-option' : undefined}
								role="option"
								aria-selected={value === station}
								onMouseDown={(event) => event.preventDefault()}
								onClick={() => selectStation(station)}
							>
								{station}
							</li>
						)) : (
							<li className="no-results" aria-disabled="true">No stations found</li>
						)}
					</ul>
				)}
			</div>
		</div>
	)
}

function App() {
	const [from, setFrom] = useState('')
	const [to, setTo] = useState('')
	const [date, setDate] = useState('')
	const [hasSearched, setHasSearched] = useState(false)
	const trips = hasSearched ? findTrainTrips(trains, from, to, date) : []

	function handleSubmit(event) {
		event.preventDefault()
		setHasSearched(true)
	}

	function updateSelection(setSelection, value) {
		setSelection(value)
		setHasSearched(false)
	}

	return (
		<form className="journey-form" aria-label="Journey search" onSubmit={handleSubmit}>
			<StationSelect label="From" value={from} onChange={(value) => updateSelection(setFrom, value)} />
			<StationSelect label="To" value={to} onChange={(value) => updateSelection(setTo, value)} />
			<div className="field date-field">
				<label htmlFor="journey-date">Date</label>
				<input
					id="journey-date"
					type="date"
					min={getLocalDate()}
					value={date}
					onChange={(event) => updateSelection(setDate, event.target.value)}
				/>
			</div>
			<button className="search-button" type="submit" disabled={!from || !to || !date}>
				Find trains
			</button>
			{hasSearched && from === to && (
				<p className="journey-message" role="alert">
					from and to stations must be different
				</p>
			)}
			{hasSearched && from !== to && trips.length === 0 && (
				<p className="journey-message" role="status">No trains found</p>
			)}
			{trips.length > 0 && (
				<ol className="trip-results" aria-label="Available trains">
					{trips.map(({ id, train, departure, arrival }) => (
						<li key={id}>
							<span className="trip-train">Train {train}</span>
							<span>Departure <time>{departure}</time></span>
							<span>Arrival <time>{arrival}</time></span>
						</li>
					))}
				</ol>
			)}
		</form>
	)
}

export default App

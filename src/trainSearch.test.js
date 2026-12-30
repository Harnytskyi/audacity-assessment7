import assert from 'node:assert/strict'
import test from 'node:test'
import { findTrainTrips } from './trainSearch.js'
import { trains } from './trains.js'

test('finds ordered stations and rolls departure and arrival through midnight', () => {
	const trains = [{
		train: 40,
		frequency: 'daily',
		schedule: [
			{ station: 'Origin', arrival: '', departure: '23:00' },
			{ station: 'Mid', arrival: '23:50', departure: '00:10' },
			{ station: 'End', arrival: '01:00', departure: '' },
		],
	}]

	assert.deepEqual(findTrainTrips(trains, 'Mid', 'End', '2026-12-30').map(({ train, departure, arrival }) => ({
		train,
		departure,
		arrival,
	})), [{ train: 40, departure: '00:10', arrival: '01:00' }])
	assert.deepEqual(findTrainTrips(trains, 'End', 'Mid', '2026-12-30'), [])
})


const partiryTrains = [trains.find(train => train.train === 17), trains.find(train => train.train === 15)]

test('checks odd and even service against the train start-station day', () => {
	

	assert.deepEqual(findTrainTrips(partiryTrains, 'Kha', 'Kyo', '2026-12-30').map(({ train }) => train), [17])
	assert.deepEqual(findTrainTrips(partiryTrains, 'Kha', 'Kyo', '2026-12-29').map(({ train }) => train), [15])
})

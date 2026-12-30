const MINUTES_PER_DAY = 24 * 60
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000

function parseTime(time) {
  if (!time) return null
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function formatTime(minutes) {
  const minutesOfDay = minutes % MINUTES_PER_DAY
  const hours = String(Math.floor(minutesOfDay / 60)).padStart(2, '0')
  const remainingMinutes = String(minutesOfDay % 60).padStart(2, '0')

  return `${hours}:${remainingMinutes}`
}

function getScheduleTimeline(schedule) {
  let dayOffset = 0
  let previousTime = null

  return schedule.map(({ station, arrival, departure }) => {
    const stop = { station, arrival: null, departure: null }

    for (const [event, time] of [['arrival', arrival], ['departure', departure]]) {
      const minutes = parseTime(time)
      if (minutes === null) continue
      if (previousTime !== null && minutes < previousTime) dayOffset += 1
      stop[event] = dayOffset * MINUTES_PER_DAY + minutes
      previousTime = minutes
    }

    return stop
  })
}

function getDateOrdinal(date) {
  const [year, month, day] = date.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / MILLISECONDS_PER_DAY)
}

function operatesOnDate(frequency, dateOrdinal) {
  if (frequency === 'daily') return true

  const dayOfMonth = new Date(dateOrdinal * MILLISECONDS_PER_DAY).getUTCDate()
  return frequency === 'odd' ? dayOfMonth % 2 === 1 : dayOfMonth % 2 === 0
}

export function findTrainTrips(trains, from, to, date) {
  if (!from || !to || !date || from === to) return []

  const requestedDate = getDateOrdinal(date)

  return trains.flatMap(({ train, frequency, schedule }, scheduleIndex) => {
    const timeline = getScheduleTimeline(schedule)
    const fromIndexes = timeline.flatMap((stop, index) => stop.station === from ? [index] : [])

    for (const fromIndex of fromIndexes) {
      const toIndex = timeline.findIndex((stop, index) => index > fromIndex && stop.station === to)
      if (toIndex < 0) continue

      const departure = timeline[fromIndex].departure ?? timeline[fromIndex].arrival
      const arrival = timeline[toIndex].arrival ?? timeline[toIndex].departure
      if (departure === null || arrival === null) continue

      const startStationDate = requestedDate - Math.floor(departure / MINUTES_PER_DAY)
      if (!operatesOnDate(frequency, startStationDate)) continue

      return [{
        id: `${train}-${scheduleIndex}-${fromIndex}`,
        train,
        departure: formatTime(departure),
        arrival: formatTime(arrival),
      }]
    }

    return []
  })
}
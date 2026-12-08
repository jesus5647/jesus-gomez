import { useState } from 'react'
import { ArrowRight, BusFront, ChevronDown, Clock3, ListFilter, Route as RouteIcon, Ticket } from 'lucide-react'

import { countPassengers, passengerLabel, type SearchValues } from '@/components/booking-search'
import { cityCountry, dayLabel, formatDuration, formatFare, getJourneys, journeyFare, localMinutes, scheduledTime, timeLabel, type Journey, type Mode } from '@/lib/trips'

type Filter = 'all' | 'fastest' | 'bed' | 'night'

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todos' }, { value: 'fastest', label: 'Menor duración' },
  { value: 'bed', label: 'Bus cama' }, { value: 'night', label: 'Salida nocturna' },
]

export function TripResults({ values, onPick, onChangeMode }: {
  values: SearchValues
  onPick: (journey: Journey) => void
  onChangeMode: (mode: Mode) => void
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const available = getJourneys(values.from, values.to, values.mode)
  const alternative = values.mode === 'direct' ? 'connected' : 'direct'
  const canSwitch = getJourneys(values.from, values.to, alternative).length > 0
  const total = countPassengers(values)

  const displayed = available.filter((journey) => {
    if (filter === 'bed') return journey.legs.some((leg) => leg.service === 'Bus cama')
    if (filter === 'night') return journey.legs[0].departure >= 1080
    return true
  }).sort((first, second) => filter === 'fastest' ? first.duration - second.duration : first.legs[0].departure - second.legs[0].departure)

  return <section className="content-section results-section" aria-labelledby="resultados">
    <p className="eyebrow">SALIDAS DE EJEMPLO</p>
    <h2 id="resultados" tabIndex={-1} className="section-heading result-title">{values.from} <ArrowRight size={26} /> {values.to}</h2>
    <p className="section-description capitalize-first">{dayLabel(values.date)} · {passengerLabel(total)} · {values.mode === 'connected' ? 'Con conexiones' : 'Ruta directa'}</p>
    {available.length > 0 && <div className="results-filters" role="group" aria-label="Filtrar itinerarios">
      <ListFilter size={17} aria-hidden="true" />
      {filters.map(({ value, label }) => <button type="button" key={value} className="filter-chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
    </div>}
    {displayed.length ? <div className="results-list">
      {displayed.map((journey) => <JourneyOption key={journey.id} journey={journey} date={values.date} total={total} onPick={onPick} />)}
    </div> : <div className="empty-state">
      <span className="empty-icon"><RouteIcon size={26} /></span>
      <h3>{available.length ? 'No hay salidas con este filtro' : values.mode === 'direct' ? 'No hay salidas directas en la maqueta' : 'No hay conexiones para este recorrido'}</h3>
      <p>{available.length ? 'Prueba otro filtro para ver las salidas disponibles.' : canSwitch ? 'Puedes explorar el mismo recorrido con otro tipo de ruta.' : 'Prueba otra combinación de ciudades.'}</p>
      {available.length > 0 ? <button type="button" className="button-outline" onClick={() => setFilter('all')}>Ver todas las salidas</button> : canSwitch ? <button type="button" className="button-outline" onClick={() => onChangeMode(alternative)}>{alternative === 'connected' ? 'Ver rutas con conexiones' : 'Ver rutas directas'} <ArrowRight size={16} /></button> : <a href="#buscar" className="button-outline">Editar búsqueda</a>}
    </div>}
    <p className="results-note"><Clock3 size={15} /> Horarios y duración estimados para la demostración, incluidos los tiempos de conexión. Se muestran en hora local.</p>
  </section>
}

function JourneyOption({ journey, date, total, onPick }: { journey: Journey; date: string; total: number; onPick: (journey: Journey) => void }) {
  const first = journey.legs[0]
  const last = journey.legs[journey.legs.length - 1]
  const crossing = journey.legs.find((leg) => cityCountry(leg.from) !== cityCountry(leg.to))
  const insufficientSeats = journey.legs.some((leg) => leg.seats - (leg.seats === 4 ? 0 : 3) < total)
  return <article className="result-card">
    <div className="result-card-main">
      <div className="result-service"><span className="service-icon"><BusFront size={20} /></span><span><strong>{journey.legs.length > 1 ? 'Viaje con conexiones' : first.operator}</strong><small>{journey.legs.length > 1 ? `${journey.legs.length} tramos · ${crossing?.service ?? first.service}` : first.service}</small></span></div>
      <div className="result-times">
        <div><strong>{timeLabel(first.departure)}</strong><small>{first.from}</small></div>
        <div className="result-duration"><span>{formatDuration(journey.duration)}</span><i /></div>
        <div><strong>{timeLabel(localMinutes(last.arrival, first.from, last.to))}</strong><small>{last.to}</small></div>
      </div>
      <div className="result-buy"><small>Total · {passengerLabel(total)}</small><strong>{journeyFare(journey, total)}</strong></div>
      <button type="button" className="button-primary" disabled={insufficientSeats} onClick={() => onPick(journey)}><Ticket size={17} /> {insufficientSeats ? 'Cupos insuficientes' : 'Elegir asientos'}</button>
    </div>
    <details className="itinerary-details">
      <summary>Ver itinerario <ChevronDown size={16} /></summary>
      <ol>
        {journey.legs.map((leg, index) => <li key={`${leg.from}-${leg.to}`}>
          <span className="leg-number">{index + 1}</span>
          <div><strong>{leg.from} → {leg.to}</strong><small>{leg.operator} · {leg.service}</small><span>{scheduledTime(date, leg.departure, first.from, leg.from)} → {scheduledTime(date, leg.arrival, first.from, leg.to)}</span></div>
          <span className="leg-fare">{formatFare(leg.price, leg.currency)}<small>por pasajero</small></span>
        </li>)}
      </ol>
    </details>
  </article>
}

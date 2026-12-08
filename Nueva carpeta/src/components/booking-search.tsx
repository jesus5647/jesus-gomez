import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDownUp, ArrowLeftRight, ArrowRight, BusFront, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, MapPin, Minus, Plus, Route as RouteIcon, Search, UsersRound } from 'lucide-react'

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { citiesByCountry, cityCountry, countries, dateKey, dayLabel, getJourneys, getStops, type City, type Country, type Mode } from '@/lib/trips'

export type SearchValues = {
  from: City
  to: City
  mode: Mode
  date: string
  adults: number
  children: number
}

export const countPassengers = (values: SearchValues) => values.adults + values.children
export const passengerLabel = (count: number) => `${count} ${count === 1 ? 'pasajero' : 'pasajeros'}`

export function Flag({ country }: { country: Country }) {
  return <span aria-hidden="true" className={`country-flag country-${country.toLowerCase()}`} />
}

function Field({ icon, label, value, detail }: { icon: ReactNode; label: string; value: string; detail?: ReactNode }) {
  return <>
    <span className="field-icon">{icon}</span>
    <span className="field-text">
      <span className="field-label">{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </span>
    <ChevronDown className="field-chevron" size={14} aria-hidden="true" />
  </>
}

function CityField({ label, value, onSelect }: { label: string; value: City; onSelect: (city: City) => void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchable = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
  const groups = (['CO', 'VE'] as const).map((country) => ({
    country, places: (citiesByCountry[country] as readonly City[]).filter((city) => searchable(`${city} ${countries[country]}`).includes(searchable(query))),
  })).filter(({ places }) => places.length)

  return <Popover open={open} onOpenChange={(next) => { setOpen(next); if (next) setQuery('') }}>
    <PopoverTrigger asChild>
      <button type="button" className="search-field city-field">
        <Field label={label} icon={<MapPin size={19} />} value={value} detail={countries[cityCountry(value)]} />
      </button>
    </PopoverTrigger>
    <PopoverContent className="booking-popover city-popover" align="start" sideOffset={10} aria-label={`Elegir ${label.toLowerCase()}`}>
      <label className="city-search">
        <Search size={17} /><input placeholder="Escribe una ciudad" aria-label="Buscar ciudad" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="city-options">
        {groups.map(({ country, places }) => <div key={country} className="city-group">
          <p><Flag country={country} />{countries[country]}</p>
          {places.map((city) => <button key={city} type="button" aria-pressed={city === value} onClick={() => { onSelect(city); setOpen(false) }}>
            {city}<ChevronRight size={15} />
          </button>)}
        </div>)}
        {!groups.length && <p className="city-empty">No encontramos esa ciudad.</p>}
      </div>
    </PopoverContent>
  </Popover>
}

function DateField({ value, minimum, onSelect }: { value: string; minimum: string; onSelect: (date: string) => void }) {
  const [open, setOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null)
  const reference = visibleMonth ?? new Date(`${value || minimum}T12:00:00`)
  const year = reference.getFullYear()
  const month = reference.getMonth()
  const prefix = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const monthName = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(reference)

  return <Popover open={open} onOpenChange={(next) => { setOpen(next); if (next) setVisibleMonth(new Date(`${value || minimum}T12:00:00`)) }}>
    <PopoverTrigger asChild>
      <button type="button" className="search-field compact-field">
        <Field label="Salida" icon={<CalendarDays size={18} />} value={value ? dayLabel(value) : 'Elige una fecha'} />
      </button>
    </PopoverTrigger>
    <PopoverContent className="booking-popover calendar-popover" sideOffset={10} aria-label="Calendario de salida">
      <div className="calendar-head">
        <button type="button" className="icon-button" aria-label="Mes anterior" disabled={dateKey(new Date(year, month, 0)) < minimum} onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}><ChevronLeft size={18} /></button>
        <strong aria-live="polite">{monthName}</strong>
        <button type="button" className="icon-button" aria-label="Mes siguiente" onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}><ChevronRight size={18} /></button>
      </div>
      <div className="calendar-grid">
        {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((day) => <span key={day}>{day}</span>)}
        {Array.from({ length: prefix }, (_, index) => <span key={`pad-${index}`} />)}
        {Array.from({ length: days }, (_, index) => {
          const key = dateKey(new Date(year, month, index + 1))
          return <button type="button" key={key} aria-label={dayLabel(key)} aria-pressed={value === key} disabled={key < minimum} onClick={() => { onSelect(key); setOpen(false) }}>{index + 1}</button>
        })}
      </div>
    </PopoverContent>
  </Popover>
}

function PassengersField({ values, update }: { values: SearchValues; update: (patch: Partial<SearchValues>) => void }) {
  return <Popover>
    <PopoverTrigger asChild>
      <button type="button" className="search-field compact-field">
        <Field label="Pasajeros" icon={<UsersRound size={18} />} value={passengerLabel(countPassengers(values))} />
      </button>
    </PopoverTrigger>
    <PopoverContent className="booking-popover passengers-popover" align="end" sideOffset={10} aria-label="Cantidad de pasajeros">
      {([{ name: 'Adultos', description: '12 años o más', key: 'adults', min: 1 }, { name: 'Niños', description: 'Menores de 12 años', key: 'children', min: 0 }] as const).map(({ name, description, key, min }) => <div className="passenger-row" key={key}>
        <span><strong>{name}</strong><small>{description}</small></span>
        <div className="counter">
          <button type="button" className="icon-button" aria-label={`Quitar: ${name}`} disabled={values[key] === min} onClick={() => update({ [key]: values[key] - 1 })}><Minus size={16} /></button>
          <output aria-label={name}>{values[key]}</output>
          <button type="button" className="icon-button" aria-label={`Agregar: ${name}`} disabled={countPassengers(values) >= 6} onClick={() => update({ [key]: values[key] + 1 })}><Plus size={16} /></button>
        </div>
      </div>)}
      <p className="small-note">Hasta 6 pasajeros por compra.</p>
    </PopoverContent>
  </Popover>
}

export function BookingSearch({ values, minimum, error, update, onSearch }: {
  values: SearchValues
  minimum: string
  error: string
  update: (patch: Partial<SearchValues>) => void
  onSearch: () => void
}) {
  const stops = getStops(values.from, values.to, values.mode)
  const totalLegs = stops.length - 1
  const hasJourneys = getJourneys(values.from, values.to, values.mode).length > 0

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch()
  }

  return <form id="buscar" className="booking-panel" tabIndex={-1} onSubmit={submit} aria-label="Buscar boletos de autobús">
    <div className="booking-inner">
      <div className="booking-tabs" role="group" aria-label="Tipo de ruta">
        <button type="button" aria-pressed={values.mode === 'direct'} onClick={() => update({ mode: 'direct' })}><ArrowRight size={16} /> Ruta directa</button>
        <button type="button" aria-pressed={values.mode === 'connected'} onClick={() => update({ mode: 'connected' })}><RouteIcon size={16} /> Con conexiones</button>
      </div>
      <div className="search-grid">
        <div className="city-fields">
          <CityField label="Origen" value={values.from} onSelect={(from) => update({ from })} />
          <button type="button" className="swap-button" aria-label="Intercambiar origen y destino" onClick={() => update({ from: values.to, to: values.from })}>
            <ArrowLeftRight size={16} className="swap-horizontal" /><ArrowDownUp size={16} className="swap-vertical" />
          </button>
          <CityField label="Destino" value={values.to} onSelect={(to) => update({ to })} />
        </div>
        <DateField value={values.date} minimum={minimum} onSelect={(date) => update({ date })} />
        <PassengersField values={values} update={update} />
        <button type="submit" className="button-primary search-submit"><Search size={19} /> Buscar boletos <ArrowRight size={17} className="search-arrow" /></button>
      </div>
      {error && <p className="search-error" role="alert"><CircleAlert size={15} /> {error}</p>}
    </div>
    {totalLegs > 0 && <div className="route-preview">
      <span className="preview-icon"><BusFront size={17} /></span>
      <span className="preview-title">Tu recorrido</span>
      <ol aria-label="Paradas del recorrido">
        {stops.map((city, index) => <li key={city}>{index > 0 && <ChevronRight size={13} />}{city}</li>)}
      </ol>
      <span className="preview-tag">{hasJourneys ? `${totalLegs} ${totalLegs === 1 ? 'tramo' : 'tramos'}` : 'Sin salidas'}</span>
    </div>}
  </form>
}

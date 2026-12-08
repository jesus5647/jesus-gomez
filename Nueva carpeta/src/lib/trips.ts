export type Country = 'CO' | 'VE'
export type Mode = 'direct' | 'connected'
export type Currency = 'COP' | 'USD'

const colombianCities = ['Bogotá', 'Cúcuta', 'Medellín', 'Bucaramanga', 'Cali', 'Barranquilla', 'Cartagena', 'Pereira', 'Santa Marta', 'Ibagué', 'Tunja', 'Valledupar'] as const
const venezuelanCities = ['Caracas', 'San Cristóbal', 'Valencia', 'Maracaibo', 'Barquisimeto', 'Mérida', 'Maracay', 'Acarigua', 'Barinas', 'San Antonio del Táchira', 'Puerto La Cruz', 'Ciudad Guayana', 'Maturín'] as const
export type City = (typeof colombianCities)[number] | (typeof venezuelanCities)[number]

export const countries = { CO: 'Colombia', VE: 'Venezuela' }
export const citiesByCountry = { CO: colombianCities, VE: venezuelanCities }
export const cityCountry = (city: City): Country => colombianCities.some((place) => place === city) ? 'CO' : 'VE'

export const operatorsByCountry = {
  CO: ['Copetran', 'Expreso Bolivariano', 'Berlinas del Fonce', 'Expreso Brasilia', 'Omega', 'Conflonorte', 'Cotrans'],
  VE: ['Expresos Occidente', 'Expresos San Cristóbal', 'Expresos Flamingo', 'Expresos Los Andes', 'Expresos Los Llanos'],
  border: ['Uberoi', 'Línea Venezuela', 'Línea 5.ª República'],
}

export type Leg = {
  from: City
  to: City
  operator: string
  service: string
  departure: number
  arrival: number
  price: number
  currency: Currency
  seats: number
}

export type Journey = { id: string; legs: Leg[]; duration: number }

export const popularRoutes: { from: City; to: City; mode: Mode; fare: string; image?: string }[] = [
  { from: 'Bogotá', to: 'Caracas', mode: 'connected', fare: '$165.000 COP + US$30', image: 'caracas.webp' },
  { from: 'Cúcuta', to: 'San Cristóbal', mode: 'direct', fare: '$40.000 COP', image: 'tachira.webp' },
  { from: 'Medellín', to: 'Valencia', mode: 'connected', fare: '$172.000 COP + US$25', image: 'valencia.webp' },
  { from: 'San Cristóbal', to: 'Valencia', mode: 'direct', fare: 'US$25' },
  { from: 'San Cristóbal', to: 'Maracaibo', mode: 'direct', fare: 'US$20' },
  { from: 'Bogotá', to: 'Medellín', mode: 'direct', fare: '$108.000 COP' },
]

const fromCucuta: Partial<Record<City, [minutes: number, price: number]>> = {
  Bogotá: [960, 125000], Medellín: [780, 132000], Bucaramanga: [360, 100000], Cali: [1140, 147000],
  Barranquilla: [840, 125000], Cartagena: [930, 135000], Pereira: [1065, 139000], 'Santa Marta': [820, 124000],
  Ibagué: [1075, 140000], Tunja: [690, 112000], Valledupar: [660, 110000],
}

const fromSanCristobal: Partial<Record<City, [minutes: number, price: number]>> = {
  Caracas: [750, 30], Valencia: [640, 25], Maracaibo: [480, 20], Barquisimeto: [420, 20],
  Mérida: [310, 15], Maracay: [685, 27], Acarigua: [440, 20], Barinas: [270, 15],
  'San Antonio del Táchira': [65, 8], 'Puerto La Cruz': [1060, 40], 'Ciudad Guayana': [1230, 45], Maturín: [1150, 43],
}

function domesticSpec(from: City, to: City): [minutes: number, price: number] {
  const country = cityCountry(from)
  const hub = country === 'CO' ? 'Cúcuta' : 'San Cristóbal'
  const catalog = country === 'CO' ? fromCucuta : fromSanCristobal
  if (from === hub || to === hub) return catalog[from === hub ? to : from] ?? [420, country === 'CO' ? 118000 : 22]
  if (country === 'CO' && [from, to].includes('Bogotá') && [from, to].includes('Medellín')) return [540, 108000]
  const origin = catalog[from] ?? [480, 0]
  const destination = catalog[to] ?? [480, 0]
  const minutes = Math.max(180, Math.round((origin[0] + destination[0]) * 0.31 / 15) * 15)
  return [minutes, country === 'CO' ? Math.min(150000, 100000 + Math.round(minutes / 10) * 500) : Math.round(minutes / 30) + 9]
}

const isBorderLeg = (from: City, to: City) => [from, to].includes('Cúcuta') && [from, to].includes('San Cristóbal')

export function getStops(from: City, to: City, mode: Mode): City[] {
  if (from === to) return [from]
  if (mode === 'direct') return [from, to]
  const originCountry = cityCountry(from)
  if (originCountry !== cityCountry(to)) {
    const hubs: City[] = originCountry === 'CO' ? ['Cúcuta', 'San Cristóbal'] : ['San Cristóbal', 'Cúcuta']
    return [from, ...hubs.filter((city) => city !== from && city !== to), to]
  }
  const hub: City = originCountry === 'CO' ? 'Cúcuta' : 'San Cristóbal'
  return from === hub || to === hub ? [from, to] : [from, hub, to]
}

export function getJourneys(from: City, to: City, mode: Mode): Journey[] {
  if (from === to) return []
  const international = cityCountry(from) !== cityCountry(to)
  const stops = getStops(from, to, mode)
  if ((mode === 'direct' && international && !isBorderLeg(from, to)) || (mode === 'connected' && stops.length < 3)) return []

  return [0, 1, 2].map((variant) => {
    let departure = [420, 810, 1170][variant]
    const legs = stops.slice(1).map((destination, index): Leg => {
      const origin = stops[index]
      const country = cityCountry(origin)
      const border = isBorderLeg(origin, destination)
      const vip = border && variant === 2
      const [minutes, fare] = domesticSpec(origin, destination)
      const duration = border ? (vip ? 105 : 140) : minutes - (variant === 1 ? 15 : 0)
      const leg: Leg = {
        from: origin, to: destination,
        operator: border ? operatorsByCountry.border[variant] : operatorsByCountry[country][(variant + Math.max(0, index - 1)) % operatorsByCountry[country].length],
        service: border ? (vip ? 'Traslado VIP' : 'Traslado fronterizo') : (variant === 1 ? 'Bus cama' : variant === 2 ? 'Bus semicama' : 'Bus expreso'),
        departure,
        arrival: departure + duration,
        price: border ? (vip ? 50 : 40000) : country === 'CO' ? Math.min(150000, fare + 3000 * variant) : fare + variant * 2,
        currency: border ? (vip ? 'USD' : 'COP') : (country === 'CO' ? 'COP' : 'USD'),
        seats: border ? (vip ? 4 : 12) : 36,
      }
      departure = leg.arrival + (border ? 90 : 60)
      return leg
    })
    return { id: `${from}-${to}-${mode}-${variant}`, legs, duration: legs[legs.length - 1].arrival - legs[0].departure }
  })
}

export function formatFare(amount: number, currency: Currency) {
  const digits = new Intl.NumberFormat('es-CO').format(amount)
  return currency === 'USD' ? `US$${digits}` : `$${digits} COP`
}

export function journeyFare(journey: Journey, passengers = 1) {
  return (['COP', 'USD'] as const).flatMap((currency) => {
    const total = journey.legs.reduce((sum, leg) => leg.currency === currency ? sum + leg.price * passengers : sum, 0)
    return total ? [formatFare(total, currency)] : []
  }).join(' + ')
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours ? `${hours} h` : '', rest ? `${rest} min` : ''].filter(Boolean).join(' ')
}

export function clock(minutes: number) {
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export function timeLabel(minutes: number) {
  const days = Math.floor(minutes / 1440)
  return `${clock(minutes)}${days ? ` (+${days} ${days === 1 ? 'día' : 'días'})` : ''}`
}

export function localMinutes(minutes: number, tripOrigin: City, stop: City) {
  const offset = { CO: 0, VE: 60 }
  return minutes + offset[cityCountry(stop)] - offset[cityCountry(tripOrigin)]
}

export function scheduledTime(date: string, minutes: number, tripOrigin: City, stop: City) {
  const local = localMinutes(minutes, tripOrigin, stop)
  return `${dayLabel(date, Math.floor(local / 1440))}, ${clock(local)}`
}

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function dayLabel(value: string, offset = 0) {
  const date = new Date(`${value}T12:00:00`)
  date.setDate(date.getDate() + offset)
  return new Intl.DateTimeFormat('es-CO', { weekday: 'short', month: 'short', day: 'numeric' }).format(date).replaceAll('.', '')
}

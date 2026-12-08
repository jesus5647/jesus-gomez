import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ArrowRight, BusFront, ChevronRight, CircleHelp, CreditCard, Download, MapPin, Route as RouteIcon, Ticket } from 'lucide-react'

import { BookingSearch, Flag, type SearchValues } from '@/components/booking-search'
import { Checkout, TicketsDialog, type Booking } from '@/components/ticket-flow'
import { TripResults } from '@/components/trip-results'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { dateKey, operatorsByCountry, popularRoutes, type Journey } from '@/lib/trips'

import '@/suexpress.css'

export const Route = createFileRoute('/')({
  loader: () => {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
    const tomorrow = new Date(`${today}T12:00:00`)
    tomorrow.setDate(tomorrow.getDate() + 1)
    return { today, tomorrow: dateKey(tomorrow) }
  },
  component: Home,
})

type OperatorsGroup = keyof typeof operatorsByCountry
type Modal = { type: 'checkout'; journey: Journey; search: SearchValues } | { type: 'tickets' } | { type: 'help' } | { type: 'operator'; name: string; group: OperatorsGroup }

const operatorGroups = { CO: 'Colombia', VE: 'Venezuela', border: 'Trayecto fronterizo' }

function Home() {
  const { today, tomorrow } = Route.useLoaderData()
  const [values, setValues] = useState<SearchValues>({ from: 'Bogotá', to: 'Caracas', mode: 'connected', date: tomorrow, adults: 1, children: 0 })
  const [submitted, setSubmitted] = useState<SearchValues | null>(null)
  const [searchError, setSearchError] = useState('')
  const [allRoutes, setAllRoutes] = useState(false)
  const [operatorGroup, setOperatorGroup] = useState<OperatorsGroup>('CO')
  const [modal, setModal] = useState<Modal | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])

  useEffect(() => {
    if (!submitted) return
    const heading = document.getElementById('resultados')
    heading?.focus({ preventScroll: true })
    heading?.scrollIntoView({ block: 'start' })
  }, [submitted])

  function update(patch: Partial<SearchValues>) {
    setValues((previous) => ({ ...previous, ...patch }))
    setSearchError('')
  }

  function search(patch: Partial<SearchValues> = {}) {
    const next = { ...values, ...patch }
    if (!next.date || next.date < today) {
      setSearchError('Selecciona una fecha de salida a partir de hoy.')
      return
    }
    if (next.from === next.to) {
      setSearchError('El origen y el destino deben ser ciudades distintas.')
      return
    }
    setSearchError('')
    setValues(next)
    setSubmitted(next)
  }

  function confirm(booking: Booking) {
    setBookings((previous) => [booking, ...previous])
    setModal({ type: 'tickets' })
  }

  const closeModal = () => setModal(null)

  return (
    <>
      <div className="site-shell" id="inicio">
        <a className="skip-link" href="#buscar">Ir al buscador</a>
        <header className="site-header">
          <div className="site-wrap header-inner">
            <Brand />
            <nav className="header-nav" aria-label="Navegación principal">
              <a className="nav-highlight" href="#buscar">Buscar boletos</a>
              <a href="#rutas">Rutas populares</a>
              <a href="#lineas">Líneas de expresos</a>
            </nav>
            <button type="button" className="header-tickets" onClick={() => setModal({ type: 'tickets' })}><Ticket size={17} /> Mis boletos{bookings.length > 0 && <span>{bookings.length}</span>}</button>
          </div>
        </header>

        <main>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-scene" aria-hidden="true">
              <img className="hero-photo" src={optimizedImage('corredor-andino.webp', 1376)} srcSet={`${optimizedImage('corredor-andino.webp', 768)} 768w, ${optimizedImage('corredor-andino.webp', 1376)} 1376w`} sizes="(max-width: 720px) 100vw, 76vw" alt="" fetchPriority="high" />
            </div>
            <div className="site-wrap hero-wrap">
              <div className="hero-intro">
                <div className="hero-badge"><Flag country="CO" /><Flag country="VE" /><span>COLOMBIA</span><i /> <span>VENEZUELA</span></div>
                <h1 id="hero-title">¿A dónde <span>viajas hoy?</span></h1>
                <p>Compara horarios y precios de las líneas de expresos y arma tu viaje entre Colombia y Venezuela.</p>
                <Link className="hero-install" to="/instalar"><Download size={17} aria-hidden="true" /> Instalar app de prueba</Link>
              </div>
              <div className="hero-caption"><MapPin size={16} /><span>EL CORREDOR DE LOS ANDES</span></div>
              <BookingSearch values={values} minimum={today} error={searchError} update={update} onSearch={() => search()} />
            </div>
          </section>

          <div className="site-wrap">
            {submitted && <TripResults key={`${submitted.from}-${submitted.to}-${submitted.mode}-${submitted.date}-${submitted.adults}-${submitted.children}`} values={submitted} onPick={(journey) => setModal({ type: 'checkout', journey, search: submitted })} onChangeMode={(mode) => search({ ...submitted, mode })} />}
            <section className="content-section popular-section" aria-labelledby="rutas">
              <div className="section-head">
                <div>
                  <p className="eyebrow">INSPIRACIÓN PARA TU VIAJE</p>
                  <h2 id="rutas" className="section-heading">Rutas más buscadas</h2>
                  <p className="section-description">Explora recorridos de ambos lados de la frontera y sus tarifas de ejemplo.</p>
                </div>
                <button className="button-outline routes-toggle" type="button" aria-expanded={allRoutes} aria-controls="popular-routes" onClick={() => setAllRoutes((value) => !value)}>{allRoutes ? 'Ver menos rutas' : 'Ver todas las rutas'} <ArrowRight size={16} /></button>
              </div>
              <div className="routes-grid" id="popular-routes">
                {popularRoutes.slice(0, allRoutes ? popularRoutes.length : 3).map((route, index) => <button type="button" key={`${route.from}-${route.to}`} className={`route-card route-card-${index + 1}`} onClick={() => search({ from: route.from, to: route.to, mode: route.mode })}>
                  <span className="route-card-visual">
                    {route.image ? <img src={optimizedImage(route.image, 528)} alt="" /> : <RouteIcon size={44} strokeWidth={1.25} />}
                    <span className="route-badge"><i />{index === 1 ? 'FRONTERIZA' : route.mode === 'connected' ? 'BINACIONAL' : 'NACIONAL'}</span>
                  </span>
                  <span className="route-card-body">
                    <span className="route-card-cities">{route.from} <ArrowRight size={15} /> {route.to}</span>
                    <span className="route-card-bottom"><span>Desde <strong>{route.fare}</strong></span><span className="route-go"><ChevronRight size={19} /></span></span>
                  </span>
                </button>)}
              </div>
            </section>

            <div className="perks" aria-label="Funciones de la maqueta">
              <div><span><RouteIcon size={20} /></span><div><strong>Itinerarios por tramo</strong><small>Consulta las paradas y las conexiones</small></div></div>
              <div><span><Ticket size={20} /></span><div><strong>Boletos digitales</strong><small>Un código QR por asiento y tramo</small></div></div>
              <div><span><CreditCard size={20} /></span><div><strong>Pago de demostración</strong><small>Explora los métodos sin cobros reales</small></div></div>
            </div>

            <section className="content-section operators-section" aria-labelledby="lineas">
              <div className="section-head"><div><p className="eyebrow">OPERADORES DE TRANSPORTE</p><h2 className="section-heading" id="lineas">Líneas de expresos</h2><p className="section-description">Conoce los operadores incluidos en la maqueta.</p></div></div>
              <div className="operator-tabs" role="group" aria-label="Operadores por región">
                {(Object.keys(operatorGroups) as OperatorsGroup[]).map((group) => <button key={group} type="button" className="filter-chip" aria-pressed={operatorGroup === group} onClick={() => setOperatorGroup(group)}>{group === 'border' ? <RouteIcon size={16} /> : <Flag country={group} />}{operatorGroups[group]}</button>)}
              </div>
              <div className="operator-grid">
                {operatorsByCountry[operatorGroup].map((name) => <button type="button" key={name} className="operator-card" onClick={() => setModal({ type: 'operator', name, group: operatorGroup })}>
                  <span className="service-icon"><BusFront size={20} /></span><span><strong>{name}</strong><small>Ver servicios</small></span><ChevronRight size={18} />
                </button>)}
              </div>
            </section>
          </div>
        </main>

        <footer className="site-footer">
          <div className="site-wrap footer-inner"><Brand /><p>Maqueta interactiva. Rutas, precios y boletos de ejemplo.</p><button type="button" onClick={() => setModal({ type: 'help' })}><CircleHelp size={18} /> Ayuda con tu viaje</button></div>
        </footer>
      </div>

      {modal?.type === 'checkout' && <Checkout journey={modal.journey} search={modal.search} onClose={closeModal} onConfirm={confirm} />}
      {modal?.type === 'tickets' && <TicketsDialog bookings={bookings} onClose={closeModal} />}
      {(modal?.type === 'help' || modal?.type === 'operator') && <Dialog open onOpenChange={(open) => { if (!open) closeModal() }}>
        <DialogContent className="flow-dialog info-dialog">
          <div className="dialog-heading">
            <p className="eyebrow">{modal.type === 'operator' ? operatorGroups[modal.group].toUpperCase() : 'SUEXPRESS · DEMOSTRACIÓN'}</p>
            <DialogTitle>{modal.type === 'operator' ? modal.name : 'Ayuda con tu viaje'}</DialogTitle>
            <DialogDescription>{modal.type === 'operator' ? 'Servicios ilustrativos. SUEXPRESS no confirma salidas, tarifas ni alianzas con el operador.' : 'Cómo recorrer la maqueta sin hacer una reserva real.'}</DialogDescription>
          </div>
          {modal.type === 'operator' ? <div className="info-lines">
            <p><BusFront size={18} /><span><strong>{modal.group === 'border' ? 'Traslado fronterizo' : 'Transporte interurbano'}</strong><small>{modal.group === 'border' ? 'Entre Cúcuta y San Cristóbal, en ambos sentidos.' : `Tramos terrestres dentro de ${operatorGroups[modal.group]}.`}</small></span></p>
            <p><RouteIcon size={18} /><span><strong>Viajes con conexiones</strong><small>El buscador muestra los operadores y servicios de cada tramo.</small></span></p>
          </div> : <div className="info-lines">
            <p><RouteIcon size={18} /><span><strong>¿Cómo se arma un viaje binacional?</strong><small>Elige «Con conexiones» para ver los tramos, incluido el traslado entre Cúcuta y San Cristóbal cuando corresponda.</small></span></p>
            <p><Ticket size={18} /><span><strong>¿Dónde aparecen mis boletos?</strong><small>Tras simular el pago, abre «Mis boletos». El recibo y los QR se conservan mientras mantengas abierta la página.</small></span></p>
          </div>}
          <div className="dialog-actions"><a className="button-primary" href="#buscar" onClick={closeModal}>Ir al buscador <ArrowRight size={17} /></a></div>
        </DialogContent>
      </Dialog>}
    </>
  )
}

function Brand() {
  return <a className="brand" href="#inicio" aria-label="SUEXPRESS, inicio">
    <img src="/img/suexpress.webp" width={42} height={42} alt="" /><span>SU<span>EXPRESS</span></span>
  </a>
}

function optimizedImage(file: string, width: number) {
  return `/.netlify/images?url=/img/${file}&w=${width}&fm=webp&q=85`
}

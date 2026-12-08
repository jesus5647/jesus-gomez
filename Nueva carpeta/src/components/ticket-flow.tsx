import { useState } from 'react'
import { Armchair, ArrowLeft, ArrowRight, Banknote, BusFront, Check, CircleCheck, CreditCard, Printer, ShieldCheck, Smartphone, Ticket, Wallet } from 'lucide-react'
import QRCode from 'qrcode'

import { countPassengers, passengerLabel, type SearchValues } from '@/components/booking-search'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { formatFare, journeyFare, scheduledTime, type Journey, type Leg } from '@/lib/trips'

const methods = [
  { name: 'PSE', detail: 'Transferencia bancaria en Colombia', icon: CreditCard },
  { name: 'Pago móvil', detail: 'Transferencia bancaria en Venezuela', icon: Smartphone },
  { name: 'USDT', detail: 'Moneda digital', icon: Wallet },
  { name: 'USDC', detail: 'Moneda digital', icon: Banknote },
]

export type Booking = { reference: string; date: string; journey: Journey; seats: number[][]; method: string }

export function Checkout({ journey, search, onClose, onConfirm }: { journey: Journey; search: SearchValues; onClose: () => void; onConfirm: (booking: Booking) => void }) {
  const [step, setStep] = useState(0)
  const [seats, setSeats] = useState<number[][]>(() => journey.legs.map(() => []))
  const [method, setMethod] = useState('')
  const total = countPassengers(search)
  const leg = journey.legs[step]
  const chosen = seats[step] ?? []
  const title = leg ? 'Elige tus asientos' : 'Pago de demostración'

  function toggleSeat(seat: number) {
    if (!leg) return
    setSeats((previous) => previous.map((selection, index) => index !== step ? selection
      : selection.includes(seat) ? selection.filter((number) => number !== seat)
      : selection.length < total ? [...selection, seat] : selection))
  }

  return <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent className="flow-dialog">
      <div className="dialog-heading">
        <p className="eyebrow">{leg ? `TRAMO ${step + 1} DE ${journey.legs.length}` : 'ÚLTIMO PASO'}</p>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{leg ? `${leg.from} → ${leg.to} · ${leg.operator} · ${leg.service}` : 'Elige cómo pagarías tu viaje. No se solicitan datos de pago ni se realiza ningún cobro.'}</DialogDescription>
      </div>
      {leg ? <div className="seat-content">
        <SeatMap leg={leg} selected={chosen} full={chosen.length >= total} onToggle={toggleSeat} />
        <div className="seat-summary">
          <h3>{chosen.length} de {total} asientos</h3>
          <p>Selecciona un asiento para cada pasajero en este tramo.</p>
          <div className="seat-chips">{chosen.map((seat) => <span key={seat}><Armchair size={14} /> {seat}</span>)}</div>
          <ul className="seat-legend"><li><i /> Disponible</li><li><i className="selected" /> Seleccionado</li><li><i className="occupied" /> Ocupado</li></ul>
        </div>
      </div> : <fieldset className="payment-options">
        <legend className="sr-only">Método de pago de demostración</legend>
        {methods.map(({ name, detail, icon: Icon }) => <label key={name}>
          <Icon size={21} /><span><strong>{name}</strong><small>{detail}</small></span>
          <input type="radio" name="payment" value={name} checked={method === name} onChange={() => setMethod(name)} />
        </label>)}
      </fieldset>}
      <div className="dialog-actions">
        {step > 0 && <button type="button" className="button-outline back-button" onClick={() => setStep(step - 1)}><ArrowLeft size={17} /> Atrás</button>}
        <span className="checkout-total"><small>Total · {passengerLabel(total)}</small><strong>{journeyFare(journey, total)}</strong></span>
        {leg ? <button type="button" className="button-primary" disabled={chosen.length !== total} onClick={() => setStep(step + 1)}>Continuar <ArrowRight size={17} /></button>
          : <button type="button" className="button-primary" disabled={!method} onClick={() => onConfirm({ reference: `SX-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, date: search.date, journey, seats, method })}><Check size={17} /> Simular compra</button>}
      </div>
    </DialogContent>
  </Dialog>
}

function SeatMap({ leg, selected, full, onToggle }: { leg: Leg; selected: number[]; full: boolean; onToggle: (seat: number) => void }) {
  return <div className="seat-map" aria-label="Mapa de asientos">
    <div className="seat-map-front"><BusFront size={18} /> Frente</div>
    <div className="seat-grid">
      {Array.from({ length: leg.seats }, (_, index) => {
        const seat = index + 1
        const occupied = leg.seats > 4 && [3, 6, 11].includes(seat)
        const picked = selected.includes(seat)
        return <button key={seat} type="button" aria-label={`Asiento ${seat}${occupied ? ', ocupado' : ''}`} aria-pressed={picked} className={occupied ? 'occupied' : ''} disabled={occupied || (full && !picked)} onClick={() => onToggle(seat)}><Armchair size={15} />{seat}</button>
      })}
    </div>
  </div>
}

export function TicketsDialog({ bookings, onClose }: { bookings: Booking[]; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
    <DialogContent className={`flow-dialog ${bookings.length ? 'ticket-dialog' : ''}`}>
      <div className="dialog-heading">
        <p className="eyebrow">SUEXPRESS · DEMOSTRACIÓN</p>
        <DialogTitle>Mis boletos</DialogTitle>
        <DialogDescription>{bookings.length ? 'Recibos de prueba. Los códigos QR no son válidos para viajar y solo se conservan mientras esta página siga abierta.' : 'Aquí se muestran los boletos generados al completar una compra de prueba.'}</DialogDescription>
      </div>
      {bookings.length ? <div className="receipt-list">{bookings.map((booking) => <Receipt key={booking.reference} booking={booking} />)}</div>
        : <div className="empty-state"><span className="empty-icon"><Ticket size={25} /></span><h3>Todavía no tienes boletos</h3><p>Busca un viaje, elige tus asientos y simula el pago.</p><button type="button" className="button-outline" onClick={onClose}>Volver al buscador <ArrowRight size={16} /></button></div>}
      {!!bookings.length && <div className="dialog-actions print-button"><button type="button" className="button-primary" onClick={() => window.print()}><Printer size={17} /> Imprimir / guardar PDF</button></div>}
    </DialogContent>
  </Dialog>
}

function Receipt({ booking }: { booking: Booking }) {
  return <article className="receipt">
    <div className="receipt-head"><span><CircleCheck size={18} /><strong>{booking.reference}</strong><small>Pago simulado · {booking.method}</small></span><strong>{journeyFare(booking.journey, booking.seats[0]?.length ?? 0)}</strong></div>
    {booking.journey.legs.map((leg, index) => <div key={index} className="receipt-leg">
      <h3>Tramo {index + 1} · {leg.from} → {leg.to}</h3>
      <p>{leg.operator} · {scheduledTime(booking.date, leg.departure, booking.journey.legs[0].from, leg.from)}</p>
      {booking.seats[index].map((seat, passenger) => {
        const code = `${booking.reference}-${index + 1}-${seat}`
        return <div key={code} className="boarding-pass">
          <span><strong>Pasajero {passenger + 1} · Asiento {seat}</strong><small>{formatFare(leg.price, leg.currency)} · {code}</small><small><ShieldCheck size={13} /> No válido para viajar</small></span>
          <TicketCode code={code} />
        </div>
      })}
    </div>)}
  </article>
}

function TicketCode({ code }: { code: string }) {
  const { modules } = QRCode.create(`SUEXPRESS DEMO ${code}`, { errorCorrectionLevel: 'M' })
  const path = Array.from(modules.data).map((pixel, index) => pixel ? `M${index % modules.size},${Math.floor(index / modules.size)}h1v1h-1z` : '').join('')
  return <svg className="ticket-code" viewBox={`-4 -4 ${modules.size + 8} ${modules.size + 8}`} role="img" aria-label={`QR de prueba ${code}`} shapeRendering="crispEdges"><path d={path} fill="#15253c" /></svg>
}

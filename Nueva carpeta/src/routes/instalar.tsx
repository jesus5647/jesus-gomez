import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Globe, Smartphone } from 'lucide-react'

import { InstallAppButton, InstallAppStatus } from '@/components/app-install'

import '@/suexpress.css'

export const Route = createFileRoute('/instalar')({
  head: () => ({
    meta: [
      { title: 'Instalar la app de prueba | SUEXPRESS' },
      { name: 'description', content: 'Instala la versión de prueba de SUEXPRESS directamente desde tu navegador.' },
    ],
  }),
  component: InstallPage,
})

function InstallPage() {
  return (
    <main className="site-shell install-shell">
      <div className="site-wrap install-wrap">
        <Link className="install-back" to="/"><ArrowLeft size={17} aria-hidden="true" /> Volver a SUEXPRESS</Link>
        <section className="install-card" aria-labelledby="install-title">
          <div className="install-intro">
            <img className="install-mark" src="/img/suexpress-180.png" width={72} height={72} alt="" />
            <p className="eyebrow">SUEXPRESS · DEMOSTRACIÓN</p>
            <h1 id="install-title">Instala la app de prueba</h1>
            <p>Agrega SUEXPRESS a tu pantalla de inicio desde el navegador, sin pasar por una tienda. La demo requiere conexión y no realiza compras ni reservas reales.</p>
            <div className="install-actions">
              <InstallAppButton />
              <Link className="button-outline" to="/">Abrir sin instalar <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
            <InstallAppStatus />
          </div>
          <div className="install-instructions">
            <section aria-labelledby="install-android">
              <h2 id="install-android"><Smartphone size={20} aria-hidden="true" /> Android · Chrome</h2>
              <ol>
                <li>Abre este enlace en Chrome y toca el menú de tres puntos.</li>
                <li>Toca <strong>Agregar a la pantalla principal</strong> y luego <strong>Instalar</strong>.</li>
              </ol>
            </section>
            <section aria-labelledby="install-iphone">
              <h2 id="install-iphone"><Smartphone size={20} aria-hidden="true" /> iPhone · Safari</h2>
              <ol>
                <li>Abre este enlace en Safari y toca <strong>Compartir</strong>.</li>
                <li>Elige <strong>Agregar a Inicio</strong>, activa <strong>Abrir como app web</strong> si aparece, y toca <strong>Agregar</strong>.</li>
              </ol>
            </section>
            <p className="install-browser-note"><Globe size={17} aria-hidden="true" /> Si abriste el enlace dentro de otra app, ábrelo en Chrome o Safari para instalar.</p>
          </div>
        </section>
      </div>
    </main>
  )
}

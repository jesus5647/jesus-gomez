import { Download } from 'lucide-react'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

interface BrowserInstallPrompt extends Event {
  prompt: () => Promise<unknown>
}

type InstallState =
  | { status: 'manual' | 'failed' | 'installed' }
  | { status: 'available'; event: BrowserInstallPrompt }

const InstallPromptContext = createContext<{ state: InstallState; install: () => Promise<void> } | null>(null)

export function InstallPromptProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<InstallState>({ status: 'manual' })

  useEffect(() => {
    function onPrompt(event: Event) {
      if (!('prompt' in event) || typeof event.prompt !== 'function') return
      event.preventDefault()
      setState({ status: 'available', event: event as BrowserInstallPrompt })
    }

    function onInstalled() {
      setState({ status: 'installed' })
    }

    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  async function install() {
    if (state.status !== 'available') return
    setState({ status: 'manual' })
    try {
      await state.event.prompt()
    } catch {
      setState((current) => current.status === 'manual' ? { status: 'failed' } : current)
    }
  }

  return <InstallPromptContext.Provider value={{ state, install }}>{children}</InstallPromptContext.Provider>
}

export function InstallAppButton() {
  const context = useContext(InstallPromptContext)
  if (context?.state.status !== 'available') return null

  return <button className="button-primary" type="button" onClick={context.install}><Download size={17} aria-hidden="true" /> Instalar ahora</button>
}

export function InstallAppStatus() {
  const context = useContext(InstallPromptContext)
  const status = context?.state.status

  return <p className="install-status" role="status">
    {status === 'installed' && 'SUEXPRESS se instaló en este dispositivo.'}
    {status === 'failed' && 'No se abrió el aviso de instalación. Usa los pasos de tu navegador.'}
  </p>
}

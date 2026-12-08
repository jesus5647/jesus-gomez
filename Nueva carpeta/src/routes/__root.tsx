import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import { InstallPromptProvider } from '@/components/app-install'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { NotFoundPage } from '@/components/error-pages'

import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import '../styles.css'

const siteName = 'SUEXPRESS | Pasajes de bus entre Colombia y Venezuela'
const siteDescription = 'Explora rutas de expresos entre Colombia y Venezuela, compara itinerarios y elige tus asientos por tramo.'

export const Route = createRootRoute({
  head: () => ({
    links: [
      { rel: 'icon', href: '/img/suexpress.webp', type: 'image/webp' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'apple-touch-icon', href: '/img/suexpress-180.png', sizes: '180x180' },
    ],
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'theme-color',
        content: '#0b192a',
      },
      {
        title: siteName,
      },
      {
        name: 'description',
        content: siteDescription,
      },
      {
        property: 'og:title',
        content: siteName,
      },
      {
        property: 'og:description',
        content: siteDescription,
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        <TooltipProvider><InstallPromptProvider>{children}</InstallPromptProvider></TooltipProvider>
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}

import type { Metadata, Viewport } from 'next'
import { Assistant, Rubik } from 'next/font/google'
import { Providers } from '@/components/providers'
import './globals.css'

const assistant = Assistant({ subsets: ['latin'], variable: '--font-assistant', weight: ['400', '600', '700', '800'] })
const rubik = Rubik({ subsets: ['latin'], variable: '--font-rubik', weight: ['700', '800', '900'], style: ['italic'] })

export const metadata: Metadata = {
  title: 'Mackart',
  description: 'Mario Kart-toernooien bij Macaw: pools, last chance en knock-out.',
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#fbd200',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl" className={`${assistant.variable} ${rubik.variable}`}>
      <body className="min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AwaazAI - Grievance Redressal System',
  description: 'AI-Powered Citizen Grievance Classification and Decision Support',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

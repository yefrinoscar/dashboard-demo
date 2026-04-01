import type { Metadata } from "next"
import { IBM_Plex_Mono, Manrope } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { DemoDataProvider } from "@/components/demo-data-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: {
    default: "Trylabs",
    template: "%s | Trylabs",
  },
  description: "Dashboard demo para clientes, inventario y préstamos.",
}

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontMono = IBM_Plex_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        manrope.variable,
        "font-sans"
      )}
    >
      <body className="min-h-svh bg-background text-foreground">
        <ThemeProvider defaultTheme="dark" enableSystem={false}>
          <TooltipProvider>
            <DemoDataProvider>
              {children}
              <Toaster richColors />
            </DemoDataProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

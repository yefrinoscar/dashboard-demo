"use client"

import * as React from "react"
import { CalendarDaysIcon } from "lucide-react"
import { usePathname } from "next/navigation"

import { useDemoData } from "@/components/demo-data-provider"
import { SearchCommand } from "@/components/dashboard/search-command"
import { ThemeToggle } from "@/components/dashboard/theme-toggle"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { formatShortDate } from "@/lib/demo-data"

const pageMap = {
  "/dashboard": {
    title: "Resumen ejecutivo",
    description: "Controla la cartera, los vencimientos y el inventario sensible.",
  },
  "/dashboard/clientes": {
    title: "Clientes",
    description: "Administra fichas, score, contacto y relación con la cartera.",
  },
  "/dashboard/inventario": {
    title: "Inventario",
    description: "Monitorea stock, reposición y activos clave del negocio.",
  },
  "/dashboard/prestamos": {
    title: "Préstamos",
    description: "Da seguimiento a pagos, mora, próximas cuotas y detalle por cliente.",
  },
} as const

export function SiteHeader() {
  const pathname = usePathname()
  const { getInstallmentsForDate, proximosPagos } = useDemoData()
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    new Date()
  )

  const meta = pageMap[pathname as keyof typeof pageMap] ?? pageMap["/dashboard"]
  const dayItems = getInstallmentsForDate(selectedDate ?? new Date())

  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="flex min-h-(--header-height) flex-col gap-4 px-4 py-3 lg:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <SidebarTrigger className="-ml-1 mt-1 shrink-0" />
            <Separator
              orientation="vertical"
              className="mt-1 hidden data-[orientation=vertical]:h-12 md:block"
            />
            <div className="min-w-0 flex-1">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>Trylabs</BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>{meta.title}</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <h1 className="min-w-0 text-2xl font-semibold tracking-tight sm:text-3xl">
                  {meta.title}
                </h1>
                <Badge variant="outline" className="hidden shrink-0 md:inline-flex">
                  {proximosPagos.length} pagos próximos
                </Badge>
              </div>
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground md:text-base">
                {meta.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:pt-1">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="hidden md:inline-flex">
                  <CalendarDaysIcon data-icon="inline-start" />
                  Agenda
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[360px] p-0" align="end">
                <div className="border-b border-border/60 px-4 py-3">
                  <p className="font-medium">Agenda de pagos</p>
                  <p className="text-sm text-muted-foreground">
                    Revisa vencimientos por día y prioriza el seguimiento.
                  </p>
                </div>
                <div className="grid gap-3 p-4">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className="rounded-4xl border border-border/60"
                  />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">
                        {formatShortDate(selectedDate ?? new Date())}
                      </p>
                      {dayItems.length > 0 ? (
                        <StatusBadge
                          status={dayItems.some((item) => item.installment.estado === "Vencida")
                            ? "En mora"
                            : "Pendiente"}
                        />
                      ) : (
                        <Badge variant="outline">Sin pagos</Badge>
                      )}
                    </div>
                    <div className="space-y-2">
                      {dayItems.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No hay cuotas registradas para esta fecha.
                        </p>
                      ) : (
                        dayItems.map((item) => (
                          <div
                            key={item.installment.id}
                            className="rounded-3xl border border-border/60 bg-muted/30 px-3 py-2"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="font-medium">{item.loanCode}</p>
                                <p className="text-sm text-muted-foreground">
                                  Cuota #{item.installment.numero}
                                </p>
                              </div>
                              <StatusBadge
                                status={
                                  item.installment.estado === "Pagada"
                                    ? "Pagado"
                                    : item.installment.estado === "Vencida"
                                      ? "Vencido"
                                      : "Pendiente"
                                }
                              />
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
            <SearchCommand />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  )
}

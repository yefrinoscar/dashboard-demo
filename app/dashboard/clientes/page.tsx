"use client"

import * as React from "react"
import {
  ChevronRightIcon,
  CirclePlusIcon,
  MailIcon,
  PhoneIcon,
  SearchIcon,
  UsersIcon,
} from "lucide-react"

import { useDemoData } from "@/components/demo-data-provider"
import { ClientFormDialog } from "@/components/dashboard/client-form-dialog"
import { MetricCard } from "@/components/dashboard/metric-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatLongDate } from "@/lib/demo-data"

const PAGE_SIZE = 5

export default function ClientsPage() {
  const { clients, loans } = useDemoData()
  const [search, setSearch] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("Todos")
  const [currentPage, setCurrentPage] = React.useState(1)
  const [selectedClientId, setSelectedClientId] = React.useState<string | null>(null)
  const deferredSearch = React.useDeferredValue(search)

  const filteredClients = clients.filter((client) => {
    const matchesSearch = [client.nombre, client.documento, client.email, client.ciudad]
      .join(" ")
      .toLowerCase()
      .includes(deferredSearch.toLowerCase())

    const matchesStatus =
      statusFilter === "Todos" ? true : client.estado === statusFilter

    return matchesSearch && matchesStatus
  })

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedClients = filteredClients.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )
  const selectedClient =
    clients.find((client) => client.id === selectedClientId) ?? null
  const selectedClientLoans = loans.filter(
    (loan) => loan.clientId === selectedClientId
  )
  const averageScore =
    clients.length > 0
      ? Math.round(
          clients.reduce((sum, client) => sum + client.score, 0) / clients.length
        )
      : 0

  React.useEffect(() => {
    setCurrentPage(1)
  }, [deferredSearch, statusFilter])

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard
          title="Clientes activos"
          value={String(clients.filter((client) => client.estado === "Activo").length)}
          description="Base con relación sana y seguimiento al día."
          icon={UsersIcon}
        />
        <MetricCard
          title="En seguimiento"
          value={String(
            clients.filter((client) => client.estado === "En seguimiento").length
          )}
          description="Casos que requieren cercanía comercial y recordatorios."
          icon={ChevronRightIcon}
        />
        <MetricCard
          title="Score promedio"
          value={`${averageScore}/100`}
          description="Referencia rápida de calidad para originación y cobranza."
          icon={MailIcon}
        />
      </section>

      <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
        <CardHeader className="gap-4 md:flex md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle>Base de clientes</CardTitle>
            <CardDescription>
              Busca por nombre, documento, correo o ciudad y abre la ficha en
              un drawer lateral.
            </CardDescription>
          </div>
          <ClientFormDialog
            trigger={
              <Button>
                <CirclePlusIcon data-icon="inline-start" />
                Nuevo cliente
              </Button>
            }
          />
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Busca por nombre, DNI, correo o ciudad"
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos</SelectItem>
                <SelectItem value="Activo">Activo</SelectItem>
                <SelectItem value="En seguimiento">En seguimiento</SelectItem>
                <SelectItem value="En riesgo">En riesgo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-4xl border border-border/60">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Última actividad</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="rounded-3xl">
                          <AvatarFallback className="rounded-3xl bg-muted/60">
                            {client.nombre
                              .split(" ")
                              .slice(0, 2)
                              .map((word) => word[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{client.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            {client.documento} · {client.ciudad}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={client.estado} />
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span>{client.score}</span>
                          <Badge variant="outline">/100</Badge>
                        </div>
                        <Progress value={client.score} />
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatLongDate(client.ultimaActividad)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedClientId(client.id)}
                        >
                          Ver ficha
                        </Button>
                        <ClientFormDialog
                          client={client}
                          trigger={
                            <Button size="sm" variant="ghost">
                              Editar
                            </Button>
                          }
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination className="justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    isActive={page === safePage}
                    onClick={(event) => {
                      event.preventDefault()
                      setCurrentPage(page)
                    }}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  text="Siguiente"
                  onClick={(event) => {
                    event.preventDefault()
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </CardContent>
      </Card>

      <Drawer
        direction="right"
        open={Boolean(selectedClient)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedClientId(null)
          }
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:w-full sm:data-[vaul-drawer-direction=right]:max-w-lg">
          <DrawerHeader>
            <DrawerTitle>{selectedClient?.nombre ?? "Ficha de cliente"}</DrawerTitle>
            <DrawerDescription>
              Contexto operativo, contacto y préstamos vinculados.
            </DrawerDescription>
          </DrawerHeader>

          {selectedClient ? (
            <div className="space-y-4 px-4 pb-4">
              <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{selectedClient.documento}</p>
                    <p className="text-sm text-muted-foreground">
                      Última actividad {formatLongDate(selectedClient.ultimaActividad)}
                    </p>
                  </div>
                  <StatusBadge status={selectedClient.estado} />
                </div>
                <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-3xl border border-border/60 bg-background/70 p-3">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <PhoneIcon className="size-4" />
                      Teléfono
                    </div>
                    <p className="font-medium">{selectedClient.telefono}</p>
                  </div>
                  <div className="rounded-3xl border border-border/60 bg-background/70 p-3">
                    <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                      <MailIcon className="size-4" />
                      Correo
                    </div>
                    <p className="font-medium">{selectedClient.email}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">Préstamos asociados</p>
                  <Badge variant="outline">{selectedClientLoans.length}</Badge>
                </div>
                <div className="mt-4 space-y-3">
                  {selectedClientLoans.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Este cliente aún no tiene préstamos registrados en la demo.
                    </p>
                  ) : (
                    selectedClientLoans.map((loan) => (
                      <div
                        key={loan.id}
                        className="rounded-3xl border border-border/60 bg-background/70 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium">{loan.codigo}</p>
                            <p className="text-sm text-muted-foreground">
                              Próximo pago {formatLongDate(loan.proximaFechaPago)}
                            </p>
                          </div>
                          <StatusBadge status={loan.estado} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
                <p className="font-medium">Notas</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {selectedClient.notas || "Sin notas adicionales."}
                </p>
              </div>
            </div>
          ) : null}

          <DrawerFooter>
            {selectedClient ? (
              <ClientFormDialog
                client={selectedClient}
                trigger={<Button>Editar cliente</Button>}
              />
            ) : null}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

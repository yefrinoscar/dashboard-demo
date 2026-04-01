"use client"

import * as React from "react"
import {
  CirclePlusIcon,
  FilterIcon,
  MoreHorizontalIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { useDemoData } from "@/components/demo-data-provider"
import { LoanDetail } from "@/components/dashboard/loan-detail"
import { LoanFormDialog } from "@/components/dashboard/loan-form-dialog"
import { MetricCard } from "@/components/dashboard/metric-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  formatCurrency,
  formatLongDate,
  getLoanCompletion,
  type LoanStatus,
} from "@/lib/demo-data"
import { cn } from "@/lib/utils"

type StatusTab = "Todos" | LoanStatus
type SortMode = "saldo" | "proxima" | "riesgo"

export default function LoansPage() {
  const {
    carteraActiva,
    clients,
    deleteLoan,
    loans,
    cuotasVencidas,
    setInstallmentStatus,
    totalPrestamosActivos,
  } = useDemoData()
  const [search, setSearch] = React.useState("")
  const [statusTab, setStatusTab] = React.useState<StatusTab>("Todos")
  const [frequencyFilter, setFrequencyFilter] = React.useState("Todas")
  const [onlyReminders, setOnlyReminders] = React.useState(false)
  const [sortMode, setSortMode] = React.useState<SortMode>("riesgo")
  const [selectedLoanId, setSelectedLoanId] = React.useState<string | null>(null)
  const deferredSearch = React.useDeferredValue(search)

  const filteredLoans = [...loans]
    .filter((loan) => {
      const client = clients.find((entry) => entry.id === loan.clientId)
      const matchesSearch = [loan.codigo, client?.nombre, client?.documento]
        .join(" ")
        .toLowerCase()
        .includes(deferredSearch.toLowerCase())

      const matchesStatus = statusTab === "Todos" ? true : loan.estado === statusTab
      const matchesFrequency =
        frequencyFilter === "Todas" ? true : loan.frecuencia === frequencyFilter
      const matchesReminders = onlyReminders ? loan.recordatorios : true

      return matchesSearch && matchesStatus && matchesFrequency && matchesReminders
    })
    .sort((left, right) => {
      if (sortMode === "saldo") {
        return right.saldoPendiente - left.saldoPendiente
      }

      if (sortMode === "proxima") {
        return (
          new Date(left.proximaFechaPago).getTime() -
          new Date(right.proximaFechaPago).getTime()
        )
      }

      return right.cuotasVencidas - left.cuotasVencidas
    })

  const selectedLoan =
    filteredLoans.find((loan) => loan.id === selectedLoanId) ?? filteredLoans[0] ?? null
  const selectedClient = clients.find((client) => client.id === selectedLoan?.clientId)
  const overdueLoans = loans.filter(
    (loan) => loan.estado === "Vencido" || loan.estado === "En mora"
  ).length
  const onTimeLoans = loans.filter((loan) => loan.estado === "Al día").length

  React.useEffect(() => {
    if (!selectedLoanId && filteredLoans[0]) {
      setSelectedLoanId(filteredLoans[0].id)
      return
    }

    if (
      selectedLoanId &&
      !filteredLoans.some((loan) => loan.id === selectedLoanId)
    ) {
      setSelectedLoanId(filteredLoans[0]?.id ?? null)
    }
  }, [filteredLoans, selectedLoanId])

  function renderFilters() {
    return (
      <div className="grid gap-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Busca por código, cliente o documento"
            className="pl-9"
          />
        </div>
        <Select value={frequencyFilter} onValueChange={setFrequencyFilter}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Frecuencia" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todas">Todas</SelectItem>
            <SelectItem value="Mensual">Mensual</SelectItem>
            <SelectItem value="Quincenal">Quincenal</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex h-9 items-center gap-3 rounded-4xl border border-border/60 bg-muted/20 px-4">
          <Switch checked={onlyReminders} onCheckedChange={setOnlyReminders} />
          <span className="text-sm font-medium">Solo con recordatorios</span>
        </div>
      </div>
    )
  }

  function renderLoanTable() {
    return (
      <Card className="h-full border-0 bg-transparent shadow-none">
        <CardHeader className="border-b border-border/60">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Lista de préstamos</CardTitle>
              <CardDescription>
                Selecciona un préstamo para revisar el cronograma y registrar pagos.
              </CardDescription>
            </div>
            <Badge variant="outline">{filteredLoans.length} resultados</Badge>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <div className="max-h-[680px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Préstamo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Próximo pago</TableHead>
                  <TableHead>Saldo</TableHead>
                  <TableHead>Avance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLoans.map((loan) => {
                  const client = clients.find((entry) => entry.id === loan.clientId)
                  const isSelected = loan.id === selectedLoan?.id
                  const completion = getLoanCompletion(loan)

                  return (
                    <TableRow
                      key={loan.id}
                      className={cn("cursor-pointer", isSelected && "bg-muted/60")}
                      onClick={() => setSelectedLoanId(loan.id)}
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">{loan.codigo}</p>
                          <p className="text-sm text-muted-foreground">
                            {client?.nombre ?? "Cliente"} · {loan.frecuencia}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={loan.estado} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatLongDate(loan.proximaFechaPago)}
                      </TableCell>
                      <TableCell className="font-mono">
                        {formatCurrency(loan.saldoPendiente)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{completion}%</span>
                          <Badge variant="outline">
                            {loan.cuotasPagadas}/{loan.cuotas}
                          </Badge>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard
          title="Préstamos activos"
          value={String(totalPrestamosActivos)}
          description="Casos que siguen moviendo la cartera viva."
          icon={CirclePlusIcon}
        />
        <MetricCard
          title="Al día"
          value={String(onTimeLoans)}
          description="Préstamos que vienen cumpliendo su cronograma."
          icon={FilterIcon}
        />
        <MetricCard
          title="En mora o vencidos"
          value={String(overdueLoans)}
          description="Casos donde conviene priorizar contacto inmediato."
          icon={Trash2Icon}
          badge={`${cuotasVencidas} cuotas`}
        />
        <MetricCard
          title="Saldo total"
          value={formatCurrency(carteraActiva)}
          description="Monto aún pendiente dentro de la cartera activa."
          icon={MoreHorizontalIcon}
        />
      </section>

      <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Gestión de cartera</CardTitle>
              <CardDescription>
                Filtra la lista, revisa detalle y marca pagos dentro de la misma
                sesión.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <MoreHorizontalIcon data-icon="inline-start" />
                    Ordenar
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Orden de la lista</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => setSortMode("riesgo")}>
                    Priorizar mora
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setSortMode("saldo")}>
                    Mayor saldo primero
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setSortMode("proxima")}>
                    Próxima fecha más cercana
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      setStatusTab("Todos")
                      setFrequencyFilter("Todas")
                      setOnlyReminders(false)
                      setSearch("")
                    }}
                  >
                    Limpiar filtros
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <FilterIcon data-icon="inline-start" />
                    Filtros
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader>
                    <SheetTitle>Filtros de cartera</SheetTitle>
                    <SheetDescription>
                      Ajusta búsqueda, frecuencia y recordatorios para reducir la lista.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="px-6 pb-6">{renderFilters()}</div>
                </SheetContent>
              </Sheet>

              <LoanFormDialog
                trigger={
                  <Button>
                    <CirclePlusIcon data-icon="inline-start" />
                    Nuevo préstamo
                  </Button>
                }
              />
            </div>
          </div>

          <Tabs
            value={statusTab}
            onValueChange={(value) => setStatusTab(value as StatusTab)}
          >
            <TabsList className="flex-wrap">
              <TabsTrigger value="Todos">Todos</TabsTrigger>
              <TabsTrigger value="Al día">Al día</TabsTrigger>
              <TabsTrigger value="Pendiente">Pendiente</TabsTrigger>
              <TabsTrigger value="Vencido">Vencido</TabsTrigger>
              <TabsTrigger value="En mora">En mora</TabsTrigger>
              <TabsTrigger value="Pagado">Pagado</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="hidden lg:block lg:max-w-3xl">
            {renderFilters()}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid gap-6 xl:hidden">
            <div className="rounded-4xl border border-border/60">
              {renderLoanTable()}
            </div>

            {selectedLoan ? (
              <LoanDetail
                loan={selectedLoan}
                client={selectedClient}
                actions={
                  <div className="flex flex-wrap gap-2">
                    <LoanFormDialog
                      loan={selectedLoan}
                      trigger={
                        <Button variant="outline" size="sm">
                          Editar
                        </Button>
                      }
                    />
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          Eliminar
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogMedia>
                            <Trash2Icon />
                          </AlertDialogMedia>
                          <AlertDialogTitle>Eliminar préstamo</AlertDialogTitle>
                          <AlertDialogDescription>
                            {selectedLoan.codigo} saldrá de la cartera de esta
                            sesión demo. El cambio no se conserva al recargar.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            variant="destructive"
                            onClick={() => {
                              deleteLoan(selectedLoan.id)
                              toast.success("Préstamo eliminado", {
                                description: "La cartera fue actualizada.",
                              })
                            }}
                          >
                            Confirmar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                }
                onSetInstallmentStatus={(installmentId, status) => {
                  setInstallmentStatus(selectedLoan.id, installmentId, status)
                  toast.success(
                    status === "Pagada"
                      ? "Pago registrado"
                      : "Cuota marcada como pendiente",
                    {
                      description:
                        status === "Pagada"
                          ? "Los indicadores de cartera ya fueron recalculados."
                          : "El préstamo volvió a seguimiento activo.",
                    }
                  )
                }}
              />
            ) : null}
          </div>

          <div className="hidden xl:block">
            <ResizablePanelGroup
              orientation="horizontal"
              className="min-h-[760px] overflow-hidden rounded-4xl border border-border/60"
            >
              <ResizablePanel defaultSize={46} minSize={32}>
                {renderLoanTable()}
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={54} minSize={32}>
                {selectedLoan ? (
                  <LoanDetail
                    loan={selectedLoan}
                    client={selectedClient}
                    actions={
                      <div className="flex flex-wrap gap-2">
                        <LoanFormDialog
                          loan={selectedLoan}
                          trigger={
                            <Button variant="outline" size="sm">
                              Editar
                            </Button>
                          }
                        />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              Eliminar
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogMedia>
                                <Trash2Icon />
                              </AlertDialogMedia>
                              <AlertDialogTitle>Eliminar préstamo</AlertDialogTitle>
                              <AlertDialogDescription>
                                {selectedLoan.codigo} saldrá de la cartera de esta
                                sesión demo. El cambio no se conserva al recargar.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                variant="destructive"
                                onClick={() => {
                                  deleteLoan(selectedLoan.id)
                                  toast.success("Préstamo eliminado", {
                                    description: "La cartera fue actualizada.",
                                  })
                                }}
                              >
                                Confirmar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    }
                    onSetInstallmentStatus={(installmentId, status) => {
                      setInstallmentStatus(selectedLoan.id, installmentId, status)
                      toast.success(
                        status === "Pagada"
                          ? "Pago registrado"
                          : "Cuota marcada como pendiente",
                        {
                          description:
                            status === "Pagada"
                              ? "Los indicadores de cartera ya fueron recalculados."
                              : "El préstamo volvió a seguimiento activo.",
                        }
                      )
                    }}
                  />
                ) : (
                  <Card className="h-full border-0 bg-transparent shadow-none">
                    <CardContent className="flex h-full items-center justify-center text-sm text-muted-foreground">
                      No hay préstamos que coincidan con los filtros actuales.
                    </CardContent>
                  </Card>
                )}
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

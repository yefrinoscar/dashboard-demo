"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  BoxesIcon,
  CirclePlusIcon,
  MoreHorizontalIcon,
  SearchIcon,
  Trash2Icon,
} from "lucide-react"
import { toast } from "sonner"

import { useDemoData } from "@/components/demo-data-provider"
import { InventoryFormDialog } from "@/components/dashboard/inventory-form-dialog"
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
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency } from "@/lib/demo-data"

const PAGE_SIZE = 5

export default function InventoryPage() {
  const { deleteInventoryItem, inventory, totalInventoryValue } = useDemoData()
  const [search, setSearch] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState("Todas")
  const [onlyAlerts, setOnlyAlerts] = React.useState(false)
  const [currentPage, setCurrentPage] = React.useState(1)
  const deferredSearch = React.useDeferredValue(search)

  const filteredItems = inventory.filter((item) => {
    const matchesSearch = [item.nombre, item.sku, item.ubicacion, item.categoria]
      .join(" ")
      .toLowerCase()
      .includes(deferredSearch.toLowerCase())

    const matchesCategory =
      categoryFilter === "Todas" ? true : item.categoria === categoryFilter

    const matchesAlert =
      onlyAlerts
        ? item.estado === "Stock bajo" || item.estado === "Sin stock"
        : true

    return matchesSearch && matchesCategory && matchesAlert
  })

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  React.useEffect(() => {
    setCurrentPage(1)
  }, [categoryFilter, deferredSearch, onlyAlerts])

  const stockAlerts = inventory.filter(
    (item) => item.estado === "Stock bajo" || item.estado === "Sin stock"
  ).length
  const outOfStock = inventory.filter((item) => item.estado === "Sin stock").length

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard
          title="Activos registrados"
          value={String(inventory.length)}
          description="Base completa de insumos, equipos y soporte de sucursal."
          icon={BoxesIcon}
        />
        <MetricCard
          title="Alertas de stock"
          value={String(stockAlerts)}
          description="Items por debajo del mínimo o ya agotados."
          icon={AlertTriangleIcon}
        />
        <MetricCard
          title="Sin stock"
          value={String(outOfStock)}
          description="Activos que conviene reponer de inmediato."
          icon={Trash2Icon}
        />
        <MetricCard
          title="Valor inventariado"
          value={formatCurrency(totalInventoryValue)}
          description="Estimación simple según stock y valor unitario."
          icon={CirclePlusIcon}
        />
      </section>

      <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
        <CardHeader className="gap-4 md:flex md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle>Inventario operativo</CardTitle>
            <CardDescription>
              Controla stock, ubicación y acciones básicas para la demo.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <MoreHorizontalIcon data-icon="inline-start" />
                  Vista rápida
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones rápidas</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => setOnlyAlerts(true)}>
                  Mostrar solo alertas
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setCategoryFilter("Tecnología")}>
                  Filtrar tecnología
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    setOnlyAlerts(false)
                    setCategoryFilter("Todas")
                    setSearch("")
                  }}
                >
                  Limpiar filtros
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <InventoryFormDialog
              trigger={
                <Button>
                  <CirclePlusIcon data-icon="inline-start" />
                  Nuevo activo
                </Button>
              }
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px_auto]">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Busca por nombre, SKU o ubicación"
                className="pl-9"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todas">Todas</SelectItem>
                <SelectItem value="Tecnología">Tecnología</SelectItem>
                <SelectItem value="Papelería">Papelería</SelectItem>
                <SelectItem value="Cobranza">Cobranza</SelectItem>
                <SelectItem value="Sucursal">Sucursal</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex h-9 items-center gap-3 rounded-4xl border border-border/60 bg-muted/20 px-4">
              <Switch checked={onlyAlerts} onCheckedChange={setOnlyAlerts} />
              <span className="text-sm font-medium">Solo alertas</span>
            </div>
          </div>

          <div className="rounded-4xl border border-border/60">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activo</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Valor unitario</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.nombre}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.categoria} · {item.ubicacion} · {item.sku}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.estado} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.stock}</span>
                        <Badge variant="outline">mín {item.stockMinimo}</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">
                      {formatCurrency(item.valorUnitario)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <InventoryFormDialog
                          item={item}
                          trigger={
                            <Button variant="ghost" size="sm">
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
                              <AlertDialogTitle>Eliminar activo</AlertDialogTitle>
                              <AlertDialogDescription>
                                {item.nombre} saldrá del inventario demo de esta
                                sesión. Esta acción no se puede deshacer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                variant="destructive"
                                onClick={() => {
                                  deleteInventoryItem(item.id)
                                  toast.success("Activo eliminado", {
                                    description: "El inventario ya fue actualizado.",
                                  })
                                }}
                              >
                                Confirmar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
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
    </div>
  )
}

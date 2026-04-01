"use client"

import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
  BoxesIcon,
  ReceiptTextIcon,
  WalletCardsIcon,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { useDemoData } from "@/components/demo-data-provider"
import { MetricCard } from "@/components/dashboard/metric-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  formatCurrency,
  formatLongDate,
  getLoanCompletion,
} from "@/lib/demo-data"

const chartConfig = {
  pagado: {
    label: "Cobrado",
    color: "var(--chart-2)",
  },
  proyectado: {
    label: "Proyectado",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export default function DashboardOverviewPage() {
  const {
    carteraActiva,
    clients,
    clientesEnRiesgo,
    cobradoEsteMes,
    cobranzaChart,
    inventory,
    loans,
    proximosPagos,
    cuotasVencidas,
    totalInventoryValue,
    totalPrestamosActivos,
  } = useDemoData()

  const projectedMonth = cobranzaChart.at(-1)?.proyectado ?? 0
  const collectionRate =
    projectedMonth > 0 ? Math.min(100, Math.round((cobradoEsteMes / projectedMonth) * 100)) : 0
  const inventoryAlerts = inventory.filter(
    (item) => item.estado === "Stock bajo" || item.estado === "Sin stock"
  )
  const clientById = Object.fromEntries(
    clients.map((client) => [client.id, client])
  )
  const highlightedLoans = [...loans]
    .sort((left, right) => right.saldoPendiente - left.saldoPendiente)
    .slice(0, 4)

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Cartera activa"
          value={formatCurrency(carteraActiva)}
          description={`${totalPrestamosActivos} préstamos siguen abiertos en esta sesión demo.`}
          icon={WalletCardsIcon}
          badge={`${collectionRate}%`}
          tooltip="Se calcula con los saldos pendientes de toda la cartera no liquidada."
        />
        <MetricCard
          title="Cobrado este mes"
          value={formatCurrency(cobradoEsteMes)}
          description="Pagos ya registrados dentro del mes actual."
          icon={ArrowUpRightIcon}
          badge={`${cuotasVencidas} vencidas`}
        />
        <MetricCard
          title="Inventario valorizado"
          value={formatCurrency(totalInventoryValue)}
          description={`${inventoryAlerts.length} alertas de stock requieren atención.`}
          icon={BoxesIcon}
          badge={`${inventory.length} activos`}
        />
        <MetricCard
          title="Clientes en riesgo"
          value={String(clientesEnRiesgo.length)}
          description="Clientes con mora o vencimiento reciente en la cartera."
          icon={AlertTriangleIcon}
          badge={`${clients.length} clientes`}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
        <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Cobranza vs proyectado</CardTitle>
            <CardDescription>
              Evolución de seis meses para tener contexto rápido de la cartera.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={chartConfig}
              className="h-[320px] w-full aspect-auto"
            >
              <BarChart data={cobranzaChart} barGap={10}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="mes"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `S/${Math.round(value / 1000)}k`}
                  width={56}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <div className="flex min-w-32 items-center justify-between gap-3">
                          <span>{name}</span>
                          <span className="font-mono">
                            {formatCurrency(Number(value))}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="proyectado"
                  fill="var(--color-proyectado)"
                  radius={[16, 16, 6, 6]}
                />
                <Bar
                  dataKey="pagado"
                  fill="var(--color-pagado)"
                  radius={[16, 16, 6, 6]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Próximos pagos</CardTitle>
            <CardDescription>
              Agenda corta para priorizar llamadas, recordatorios y visitas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {proximosPagos.slice(0, 6).map((payment) => {
              const client = clientById[payment.clientId]

              return (
                <div
                  key={payment.installment.id}
                  className="rounded-4xl border border-border/60 bg-muted/20 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{client?.nombre ?? payment.loanCode}</p>
                      <p className="text-sm text-muted-foreground">
                        {payment.loanCode} · Cuota #{payment.installment.numero}
                      </p>
                    </div>
                    <StatusBadge
                      status={
                        payment.installment.estado === "Vencida"
                          ? "Vencido"
                          : "Pendiente"
                      }
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-muted-foreground">
                      {formatLongDate(payment.installment.fechaVencimiento)}
                    </span>
                    <span className="font-mono font-medium">
                      {formatCurrency(payment.installment.monto)}
                    </span>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
        <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Radar operativo</CardTitle>
            <CardDescription>
              Alterna entre cartera, clientes e inventario sin salir del resumen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="prestamos" className="gap-5">
              <TabsList>
                <TabsTrigger value="prestamos">Préstamos</TabsTrigger>
                <TabsTrigger value="clientes">Clientes</TabsTrigger>
                <TabsTrigger value="inventario">Inventario</TabsTrigger>
              </TabsList>

              <TabsContent value="prestamos" className="space-y-3">
                {highlightedLoans.map((loan) => {
                  const client = clientById[loan.clientId]
                  const completion = getLoanCompletion(loan)

                  return (
                    <div
                      key={loan.id}
                      className="rounded-4xl border border-border/60 bg-muted/20 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{loan.codigo}</p>
                            <StatusBadge status={loan.estado} />
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {client?.nombre ?? "Cliente"} · {formatCurrency(loan.saldoPendiente)}
                          </p>
                        </div>
                        <Badge variant="outline">
                          {loan.cuotasPagadas}/{loan.cuotas}
                        </Badge>
                      </div>
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Avance</span>
                          <span>{completion}%</span>
                        </div>
                        <Progress value={completion} />
                      </div>
                    </div>
                  )
                })}
              </TabsContent>

              <TabsContent value="clientes" className="space-y-3">
                {clientesEnRiesgo.length === 0 ? (
                  <div className="rounded-4xl border border-dashed border-border/60 bg-muted/10 p-6 text-sm text-muted-foreground">
                    No hay clientes en riesgo por ahora.
                  </div>
                ) : (
                  clientesEnRiesgo.map((client) => (
                    <div
                      key={client.id}
                      className="rounded-4xl border border-border/60 bg-muted/20 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">{client.nombre}</p>
                          <p className="text-sm text-muted-foreground">
                            {client.ciudad} · Score {client.score}
                          </p>
                        </div>
                        <StatusBadge status={client.estado} />
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        {client.notas || "Sin comentarios."}
                      </p>
                    </div>
                  ))
                )}
              </TabsContent>

              <TabsContent value="inventario" className="space-y-3">
                {inventoryAlerts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-4xl border border-border/60 bg-muted/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{item.nombre}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.ubicacion} · SKU {item.sku}
                        </p>
                      </div>
                      <StatusBadge status={item.estado} />
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Stock actual {item.stock} / mínimo {item.stockMinimo}
                    </p>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="border border-border/60 bg-card/90 shadow-lg shadow-black/5">
          <CardHeader>
            <CardTitle>Indicadores rápidos</CardTitle>
            <CardDescription>
              Lectura breve del pulso operativo de la demo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">Ritmo de cobranza del mes</p>
                <Badge variant="outline">{collectionRate}%</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                El porcentaje compara lo cobrado contra el total proyectado del
                mes actual.
              </p>
              <div className="mt-3">
                <Progress value={collectionRate} />
              </div>
            </div>

            <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">Cuotas vencidas</p>
                <Badge variant="outline">{cuotasVencidas}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Son las que más mueven el estado de riesgo del sidebar y la
                agenda.
              </p>
            </div>

            <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">Préstamos monitoreados</p>
                <ReceiptTextIcon className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-2 text-2xl font-semibold">{totalPrestamosActivos}</p>
              <p className="text-sm text-muted-foreground">
                Casos con seguimiento operativo activo.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

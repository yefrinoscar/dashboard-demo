"use client"

import { Clock3Icon, ShieldIcon, WalletCardsIcon } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  formatCurrency,
  formatLongDate,
  getLoanCompletion,
  type Client,
  type Loan,
} from "@/lib/demo-data"

export function LoanDetail({
  loan,
  client,
  actions,
  onSetInstallmentStatus,
}: {
  loan: Loan
  client?: Client
  actions?: React.ReactNode
  onSetInstallmentStatus: (
    installmentId: string,
    status: "Pagada" | "Pendiente"
  ) => void
}) {
  const completion = getLoanCompletion(loan)

  return (
    <Card className="h-full border border-border/60 bg-card/90 shadow-lg shadow-black/5">
      <CardHeader className="border-b border-border/60">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg">{loan.codigo}</CardTitle>
              <StatusBadge status={loan.estado} />
            </div>
            <CardDescription className="mt-1">
              {client?.nombre ?? "Cliente no encontrado"} · {loan.frecuencia}
            </CardDescription>
          </div>
          <CardAction className="static">{actions}</CardAction>
        </div>
      </CardHeader>

      <CardContent className="flex h-full flex-col gap-5 pt-0">
        <div className="grid gap-3 pt-6 sm:grid-cols-3">
          <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <WalletCardsIcon className="size-4" />
              Saldo pendiente
            </div>
            <p className="font-mono text-2xl font-semibold">
              {formatCurrency(loan.saldoPendiente)}
            </p>
          </div>
          <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Clock3Icon className="size-4" />
              Próximo pago
            </div>
            <p className="text-base font-medium">{formatLongDate(loan.proximaFechaPago)}</p>
          </div>
          <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldIcon className="size-4" />
              Garantía
            </div>
            <p className="text-base font-medium">{loan.garantia || "Sin garantía"}</p>
          </div>
        </div>

        <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">Avance del préstamo</p>
              <p className="text-sm text-muted-foreground">
                {loan.cuotasPagadas} de {loan.cuotas} cuotas pagadas
              </p>
            </div>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline">{completion}% completado</Badge>
              </TooltipTrigger>
              <TooltipContent>
                El progreso se calcula según las cuotas marcadas como pagadas.
              </TooltipContent>
            </Tooltip>
          </div>
          <Progress value={completion} />
        </div>

        <Tabs defaultValue="cronograma" className="min-h-0 flex-1">
          <TabsList variant="line">
            <TabsTrigger value="cronograma">Cronograma</TabsTrigger>
            <TabsTrigger value="cliente">Cliente</TabsTrigger>
          </TabsList>

          <TabsContent value="cronograma" className="min-h-0 flex-1">
            <ScrollArea className="h-[420px] rounded-4xl border border-border/60">
              <div className="space-y-3 p-4">
                {loan.installments.map((installment) => {
                  const isPaid = installment.estado === "Pagada"

                  return (
                    <div
                      key={installment.id}
                      className="rounded-4xl border border-border/60 bg-background/70 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">
                              Cuota #{installment.numero}
                            </p>
                            <StatusBadge
                              status={
                                installment.estado === "Pagada"
                                  ? "Pagado"
                                  : installment.estado === "Vencida"
                                    ? "Vencido"
                                    : "Pendiente"
                              }
                            />
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Vence el {formatLongDate(installment.fechaVencimiento)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-base font-semibold">
                            {formatCurrency(installment.monto)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {installment.fechaPago
                              ? `Pagada el ${formatLongDate(installment.fechaPago)}`
                              : "Aún sin registrar pago"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant={isPaid ? "outline" : "default"}
                          onClick={() =>
                            onSetInstallmentStatus(
                              installment.id,
                              isPaid ? "Pendiente" : "Pagada"
                            )
                          }
                        >
                          {isPaid ? "Reabrir cuota" : "Registrar pago"}
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="cliente" className="space-y-4">
            <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{client?.nombre ?? "Sin cliente"}</p>
                  <p className="text-sm text-muted-foreground">
                    {client?.documento ?? "Sin documento"}
                  </p>
                </div>
                {client ? <StatusBadge status={client.estado} /> : null}
              </div>
              <Separator className="my-4" />
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground">Teléfono</p>
                  <p className="font-medium">{client?.telefono ?? "No disponible"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Correo</p>
                  <p className="font-medium">{client?.email ?? "No disponible"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Ciudad</p>
                  <p className="font-medium">{client?.ciudad ?? "No disponible"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Score</p>
                  <p className="font-medium">{client?.score ?? "-"} / 100</p>
                </div>
              </div>
            </div>

            <div className="rounded-4xl border border-border/60 bg-muted/20 p-4">
              <p className="font-medium">Notas operativas</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {loan.notas || client?.notas || "Sin observaciones adicionales."}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

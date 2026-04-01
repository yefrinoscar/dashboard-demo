"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format, parseISO } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useDemoData } from "@/components/demo-data-provider"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Client, Loan, PaymentFrequency } from "@/lib/demo-data"

const paymentFrequencies = ["Mensual", "Quincenal"] as const

const loanSchema = z.object({
  clientId: z.string().min(1, "Selecciona un cliente."),
  monto: z.coerce.number().positive("Ingresa un monto válido."),
  tasa: z.coerce
    .number()
    .min(0, "La tasa no puede ser negativa.")
    .max(60, "La tasa es demasiado alta para esta demo."),
  cuotas: z.coerce
    .number()
    .int("Ingresa un número entero.")
    .min(1, "Debe existir al menos una cuota.")
    .max(24, "Mantén el plan debajo de 24 cuotas."),
  fechaInicio: z.string().min(1, "Selecciona una fecha de inicio."),
  frecuencia: z.enum(paymentFrequencies),
  recordatorios: z.boolean(),
  garantia: z.string().max(120, "Usa una garantía más corta.").optional(),
  notas: z.string().max(280, "Mantén la nota debajo de 280 caracteres.").optional(),
  primeraCuotaPagada: z.boolean(),
})

type LoanFormInput = z.input<typeof loanSchema>
type LoanFormValues = z.output<typeof loanSchema>

function getDefaultValues(loan?: Loan): LoanFormInput {
  return {
    clientId: loan?.clientId ?? "",
    monto: loan?.monto ?? 2500,
    tasa: loan?.tasa ?? 12,
    cuotas: loan?.cuotas ?? 6,
    fechaInicio: loan?.fechaInicio ?? format(new Date(), "yyyy-MM-dd"),
    frecuencia: loan?.frecuencia ?? "Mensual",
    recordatorios: loan?.recordatorios ?? true,
    garantia: loan?.garantia ?? "",
    notas: loan?.notas ?? "",
    primeraCuotaPagada: loan?.installments[0]?.estado === "Pagada",
  }
}

export function LoanFormDialog({
  loan,
  trigger,
}: {
  loan?: Loan
  trigger: React.ReactNode
}) {
  const { clients, addLoan, updateLoan } = useDemoData()
  const [open, setOpen] = React.useState(false)
  const [isPending, startTransition] = React.useTransition()
  const form = useForm<LoanFormInput, undefined, LoanFormValues>({
    resolver: zodResolver(loanSchema),
    defaultValues: getDefaultValues(loan),
  })

  const selectedClientId = useWatch({
    control: form.control,
    name: "clientId",
  })
  const selectedClient =
    clients.find((client) => client.id === selectedClientId) ?? null

  React.useEffect(() => {
    if (open) {
      form.reset(getDefaultValues(loan))
    }
  }, [form, loan, open])

  function handleSubmit(values: LoanFormValues) {
    startTransition(() => {
      if (loan) {
        updateLoan(loan.id, values)
        toast.success("Préstamo actualizado", {
          description: "El cronograma se recalculó con los nuevos parámetros.",
        })
      } else {
        addLoan(values)
        toast.success("Préstamo creado", {
          description: "Ya puedes registrar pagos y revisar sus cuotas.",
        })
      }

      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{loan ? "Editar préstamo" : "Nuevo préstamo"}</DialogTitle>
          <DialogDescription>
            Define cliente, monto, frecuencia y la condición inicial de la
            primera cuota.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <Field data-invalid={Boolean(form.formState.errors.clientId)}>
            <FieldLabel>Cliente</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="clientId"
                render={({ field }) => (
                  <Combobox
                    items={clients}
                    value={selectedClient}
                    onValueChange={(value) =>
                      field.onChange((value as Client | null)?.id ?? "")
                    }
                    itemToStringLabel={(item) => (item as Client).nombre}
                    itemToStringValue={(item) => (item as Client).id}
                  >
                    <ComboboxInput
                      placeholder="Busca un cliente por nombre o documento"
                      showClear
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>Sin coincidencias</ComboboxEmpty>
                      <ComboboxList>
                        {(item: Client) => (
                          <ComboboxItem key={item.id} value={item}>
                            <div className="flex flex-col">
                              <span>{item.nombre}</span>
                              <span className="text-xs text-muted-foreground">
                                {item.documento} · {item.ciudad}
                              </span>
                            </div>
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                )}
              />
              <FieldError errors={[form.formState.errors.clientId]} />
            </FieldContent>
          </Field>

          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.monto)}>
              <FieldLabel htmlFor="prestamo-monto">Monto</FieldLabel>
              <FieldContent>
                <Input
                  id="prestamo-monto"
                  type="number"
                  min={0}
                  step="0.01"
                  aria-invalid={Boolean(form.formState.errors.monto)}
                  {...form.register("monto")}
                />
                <FieldError errors={[form.formState.errors.monto]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.tasa)}>
              <FieldLabel htmlFor="prestamo-tasa">Tasa (%)</FieldLabel>
              <FieldContent>
                <Input
                  id="prestamo-tasa"
                  type="number"
                  min={0}
                  step="0.1"
                  aria-invalid={Boolean(form.formState.errors.tasa)}
                  {...form.register("tasa")}
                />
                <FieldError errors={[form.formState.errors.tasa]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.cuotas)}>
              <FieldLabel htmlFor="prestamo-cuotas">Cuotas</FieldLabel>
              <FieldContent>
                <Input
                  id="prestamo-cuotas"
                  type="number"
                  min={1}
                  max={24}
                  aria-invalid={Boolean(form.formState.errors.cuotas)}
                  {...form.register("cuotas")}
                />
                <FieldError errors={[form.formState.errors.cuotas]} />
              </FieldContent>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.frecuencia)}>
              <FieldLabel>Frecuencia</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="frecuencia"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) =>
                        field.onChange(value as PaymentFrequency)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona una frecuencia" />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentFrequencies.map((frequency) => (
                          <SelectItem key={frequency} value={frequency}>
                            {frequency}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[form.formState.errors.frecuencia]} />
              </FieldContent>
            </Field>

            <Field
              className="md:col-span-2"
              data-invalid={Boolean(form.formState.errors.fechaInicio)}
            >
              <FieldLabel>Fecha de inicio</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="fechaInicio"
                  render={({ field }) => (
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                          <span>
                            {field.value
                              ? format(parseISO(field.value), "d 'de' MMMM, yyyy", {
                                  locale: es,
                                })
                              : "Selecciona una fecha"}
                          </span>
                          <CalendarIcon className="size-4 text-muted-foreground" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          locale={es}
                          selected={field.value ? parseISO(field.value) : undefined}
                          onSelect={(date) => {
                            if (date) {
                              field.onChange(format(date, "yyyy-MM-dd"))
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                />
                <FieldError errors={[form.formState.errors.fechaInicio]} />
              </FieldContent>
            </Field>
          </FieldGroup>

          <Field data-invalid={Boolean(form.formState.errors.primeraCuotaPagada)}>
            <FieldLabel>Estado inicial de la primera cuota</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="primeraCuotaPagada"
                render={({ field }) => (
                  <RadioGroup
                    value={field.value ? "si" : "no"}
                    onValueChange={(value) => field.onChange(value === "si")}
                    className="grid gap-2 md:grid-cols-2"
                  >
                    <label className="flex items-center gap-3 rounded-3xl border border-border/60 bg-muted/20 px-4 py-3 text-sm font-medium">
                      <RadioGroupItem value="no" />
                      <span>Arranca pendiente</span>
                    </label>
                    <label className="flex items-center gap-3 rounded-3xl border border-border/60 bg-muted/20 px-4 py-3 text-sm font-medium">
                      <RadioGroupItem value="si" />
                      <span>Ya pagó la primera</span>
                    </label>
                  </RadioGroup>
                )}
              />
              <FieldDescription>
                Útil para simular refinanciamientos o ajustes de cartera.
              </FieldDescription>
            </FieldContent>
          </Field>

          <Controller
            control={form.control}
            name="recordatorios"
            render={({ field }) => (
              <Field orientation="horizontal" className="items-center rounded-4xl border border-border/60 bg-muted/20 px-4 py-3">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                <FieldContent>
                  <FieldLabel>Enviar recordatorios automáticos</FieldLabel>
                  <FieldDescription>
                    {selectedClient
                      ? `Se aplicará al seguimiento de ${selectedClient.nombre}.`
                      : "Activa avisos previos al vencimiento."}
                  </FieldDescription>
                </FieldContent>
              </Field>
            )}
          />

          <FieldGroup className="grid gap-4 md:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.garantia)}>
              <FieldLabel htmlFor="prestamo-garantia">Garantía</FieldLabel>
              <FieldContent>
                <Input
                  id="prestamo-garantia"
                  placeholder="Laptop HP EliteBook"
                  aria-invalid={Boolean(form.formState.errors.garantia)}
                  {...form.register("garantia")}
                />
                <FieldError errors={[form.formState.errors.garantia]} />
              </FieldContent>
            </Field>

            <Field className="md:col-span-2" data-invalid={Boolean(form.formState.errors.notas)}>
              <FieldLabel htmlFor="prestamo-notas">Notas</FieldLabel>
              <FieldContent>
                <Textarea
                  id="prestamo-notas"
                  placeholder="Condiciones comerciales o alertas de cobranza."
                  aria-invalid={Boolean(form.formState.errors.notas)}
                  {...form.register("notas")}
                />
                <FieldError errors={[form.formState.errors.notas]} />
              </FieldContent>
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? "Guardando..."
                : loan
                  ? "Actualizar préstamo"
                  : "Crear préstamo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
